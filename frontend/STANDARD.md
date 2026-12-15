# Frontend standard (searchik)

Mobile-first Telegram Mini App UI. Agents and humans should follow this before changing `frontend/`.

Full reference: [shadcn/ui docs](https://ui.shadcn.com). Project uses **radix-nova** preset (`components.json`).

## Stack

- **Vite** + **React 18** + **TypeScript**
- **react-router-dom** for routes
- **Tailwind CSS v4** — `src/app/globals.css` (`@import "tailwindcss"`, theme tokens). Brand colors live in `:root` / `.dark` CSS variables (`--primary`, `--accent`, …); tune in OKLCH to match logo — do not hardcode colors in components.
- **shadcn/ui** components in `src/shared/ui/` (add via CLI only)
- **lucide-react** icons (`iconLibrary` in `components.json`)
- **sonner** toasts (`shared/lib/toast.ts`)
- **next-themes** — system light/dark; **no** Telegram `themeParams` for app chrome

## Architecture (`src/`)

```
app/           App.tsx, providers.tsx, globals.css
features/      topics, feedback, layout, session, onboarding (hooks + screens)
shared/
  api/         http.ts, client.ts
  config/      constants.ts, copy.ts (RU user strings)
  model/       types.ts
  lib/         utilities, telegram bootstrap, initData parse
  hooks/
  ui/          shadcn components (do not hand-roll duplicates)
```

Import alias: `@/` → `src/` (see `tsconfig.json`, `vite.config.ts`).

**User-visible text** lives in `shared/config/copy.ts` (Russian). **Code comments** in English.

## shadcn workflow

```bash
cd frontend
npx shadcn@latest add <component> -y
```

- Inspect `components.json` aliases before importing (`@/shared/ui`, `@/shared/lib/utils`).
- Prefer **existing** components; compose Card + Tabs + Field + Sheet, etc.
- Run `npx shadcn@latest docs <component>` before unfamiliar APIs.

## UI rules (required)

### Layout & spacing

- Use `flex` + `gap-*`, not `space-x-*` / `space-y-*`.
- Equal dimensions: `size-*`, not `w-*` + `h-*`.
- Page width: `PageLayout` (`max-w-lg mx-auto`), safe-area padding on headers/footers.

### Forms

- **FieldGroup** + **Field** + **FieldLabel** / **FieldDescription** — not raw `div` grids for forms.
- 2–7 mutually exclusive options: **ToggleGroup**.
- Advanced sections: **Accordion** or **Collapsible**, not custom toggles.
- Accordion bodies that change size (topic **latest answer**): **`AccordionContent dynamic`** — CSS grid `0fr`/`1fr` so height follows content; remount inner block when snapshot text changes (`key`).
- Accordion triggers that need an icon: reuse **`AccordionSectionLabel`** (`features/topics/components/AccordionSectionLabel.tsx`) — `text-base font-medium leading-snug` (same **block title** step as `CardTitle`); set `AccordionTrigger className="text-base leading-snug font-medium"`.
- **Profile** theme switch: `ToggleGroup size="sm"` + `text-sm font-normal` on items (compact; not full touch-height).

### Components

- **Empty** for empty states; **Skeleton** for loading; **Alert** for callouts.
- **Separator** instead of manual borders; **Badge** for counts.
- Overlays need accessible titles (`SheetTitle`, `DialogTitle`, …).
- **Button** loading: `Spinner` + `data-icon` + `disabled` (no `isLoading` prop).
- Icons in **Button**: `data-icon="inline-start|inline-end"`; avoid `size-4` on icons inside shadcn components.
- **Color icons** only on **onboarding** step cards (`AppIcon` + tones in `shared/ui/app-icon.tsx`). Everywhere else: inherit / `text-muted-foreground` / `iconMonoClass` — never `iconToneClass` on **primary** buttons (chart stroke blends into `bg-primary` and looks missing).
- **Monochrome** (`iconMonoClass`): bottom tab bar, hours/days interval, theme light/dark/system, nav chrome.
- **Topic list** (`TopicCard`): short prompt inline; longer than `TOPIC_PROMPT_PREVIEW_MAX_CHARS` — truncated preview (no `…`) + nested **«Полная тема»** accordion. Pause/active — **`Switch` `size="md"`** in header.
- **Topic prompt length:** max **400** chars (`TOPIC_PROMPT_MAX_LENGTH` / backend `MAX_TOPIC_PROMPT_LENGTH`).

### Typography (size scale)

Use **only** Tailwind steps from the project scale — no `text-[13px]`, arbitrary `leading-[1.37]`, or mixed sizes for the same UI role. shadcn components already encode defaults; feature code should **match** them, not invent parallel sizes.

| Role | Classes | Use for |
|------|---------|---------|
| **Caption** | `text-xs` + `text-muted-foreground` | Dates, badges meta, tight list footnotes |
| **Body / UI default** | `text-sm` + `leading-normal` | Descriptions, list text, controls labels, helper copy beside fields |
| **Emphasis in body** | `text-sm` + `font-medium` | Item titles, accordion triggers, inline emphasis |
| **Block title** | `text-base` + `font-medium` (+ `leading-snug` if multi-line) | Card titles, dialog/sheet titles |
| **Page hero** | `text-lg` + `font-medium` | Rare — onboarding headline, large avatar initials only |
| **Form labels** | use **FieldLabel** / **Label** (`text-sm font-medium`) | Never duplicate with custom `text-xs` labels |
| **Form hints** | use **FieldDescription** (`text-sm text-muted-foreground`) | Same size as adjacent body; min/max hints on sliders, toggles, etc. |
| **User input** | follow **Input** / **Textarea** (mobile `text-base`, `md:text-sm`) | Do not shrink field text with `text-xs` |

**Line height:** `leading-none` — single-line controls aligned with icons; `leading-snug` — titles; `leading-normal` — paragraphs and descriptions; `leading-relaxed` — long readable blocks (e.g. answer text).

**Weight:** `font-normal` secondary copy, `font-medium` labels and titles — avoid `font-semibold` in feature screens unless matching an existing shadcn primitive.

When two texts sit on the **same row** (e.g. slider bounds and field hint), they must share the **same text step** (`text-sm` with `FieldDescription`, not `text-xs`).

**App-wide bump:** `html { font-size: 106.25%; }` and `body { @apply text-base leading-normal }` in `globals.css` — slightly larger than default browser 16px. Prefer changing these tokens over per-screen `text-[…]`.

### Mobile touch targets & controls

Tune in **`src/app/globals.css`** (`:root`), consumed by shadcn **`Button`** and **`Toggle`** in `shared/ui/`:

| CSS variable | Default | Used for |
|--------------|---------|----------|
| `--touch-target` | `2.75rem` (~44px) | Minimum comfortable tap height |
| `--button-height` | `var(--touch-target)` | `Button` `size="default"` |
| `--button-height-lg` | `3rem` (~48px) | `Button` `size="lg"` |
| `--toggle-height` | `var(--touch-target)` | `Toggle` / `ToggleGroupItem` default |
| `--toggle-height-lg` | `var(--button-height-lg)` | `ToggleGroup` `size="lg"` (e.g. часы / дни) |

**Buttons:** `text-base` on narrow viewports, `md:text-sm` from `md` up (see `button.tsx`). Do not add arbitrary `min-h-*` on feature screens — adjust tokens or use `size="lg"`.

**When to use `size="lg"`** on full-width actions: «Отслеживать» (create topic, onboarding), «Проверить сейчас», «Что-то не так с темой?», «Удалить тему», feedback submit.

**Interval unit pickers (часы / дни):** `ToggleGroup` `size="sm"` + `variant="outline"` + `className="w-full"` + `text-sm` on items (compact; not full CTA height).

Compact chrome (header ghost, icon-only) may keep `size="default"` or `size="icon-sm"`.

### Corner radius (scale)

Corners come from **one** baseline: `--radius` in `src/app/globals.css` (derived tokens `--radius-sm` … `--radius-4xl` in `@theme`). Tune the whole app by editing `--radius`, not random per-screen overrides.

| Step | Tailwind class | Typical use |
|------|----------------|-------------|
| SM | `rounded-md` | Tab triggers, compact inner controls |
| MD | `rounded-lg` | Buttons, inputs, textarea, `TabsList`, toggles |
| LG | `rounded-xl` | Sheet corners, medium surfaces |
| XL | `rounded-2xl` | **Card**, dialog, empty state, large panels |
| Pill | `rounded-4xl` | **Badge**, fully rounded chips |

**Rules:** no arbitrary `rounded-[…]` in `features/` (shadcn `shared/ui` may use `rounded-[min(var(--radius-md),…)]` for size variants). Reuse primitives (**Card**, **Button**, **Badge**) so radius stays consistent. On muted backgrounds (e.g. inactive tabs), badges/counts use **`Badge variant="outline"`** with `bg-background` / visible border — not `secondary`, which blends into the track.

Baseline: `--radius: 1rem` — mobile-friendly, clearly rounded.

### Styling

- Semantic tokens: `bg-background`, `text-muted-foreground`, `border-border` — avoid raw color utilities and manual `dark:` overrides on components.
- Brand palette lives in `globals.css` (`:root` / `.dark`): **primary** = logo teal, **accent** = warm orange. Tune there only; components use `primary`, `muted`, etc.
- `--switch-thumb-on`: light knob on **primary** switch track (not `primary-foreground`, which stays for button label contrast on filled buttons).
- **ToggleGroup** `variant="outline"` selected: `primary` tint (`bg-primary/15` light, `/25` dark), not flat black/muted fill.
- `className` for **layout** (flex, gap, w-full), not overriding component typography/colors. If you need a new text style, map it to the table above instead of adding one-off utilities.

### Telegram

- `initTelegram()` only in session/bootstrap (`shared/lib/telegram.ts`).
- Auth via `initData` header to API; **ProfileSheet** shows profile fields from API, theme switch, app version, **feedback** entry — not raw initData.

### Feedback

- **`FeedbackProvider`** wraps the app shell (`App.tsx`); sheet opened via `useFeedback().openFeedback(optionalTopicId)`.
- **`FeedbackForm`**: shadcn **Select** (topics), **ToggleGroup** (presets from API), **Switch** + **Textarea** (freeform). If the user has **no topics**, only freeform is shown (`topic_id` omitted on submit).
- User messages: **`appToast.error` / `errorFrom`** only (`shared/lib/toast.ts`) — no success/info toasts; **`Toaster`** at `bottom-center` in `providers.tsx`.
- Entry points: profile sheet, topic card footer actions, route `/feedback?topic_id=`.

### Topic cards

- Keep run / feedback / delete actions in **`CardContent`** under the accordion — avoid **`CardFooter`** + extra **`Separator`** above it (double border with accordion items).

### Snapshot text

- Answer rendering uses **`shared/lib/snapshot.ts`** — keep parsing rules aligned with backend **`topics/snapshot.py`** (bullets, dates, sources).

## Routes

- `/` — onboarding (new users redirected here once)
- `/topics` — main app (`?tab=create` for new topic)
- `/feedback` — standalone feedback page (optional `topic_id` query)
- Auth gate in `app/App.tsx` (loading / error / app shell)

## Commands

```bash
cd frontend
npm ci
npm run dev      # proxies /api → 127.0.0.1:8000
npm run build    # tsc + vite build
```

Local API: backend with `DEBUG=true` on port 8000 for debug auth.

## Do not

- Add Mantine, Telegram UI kit, or parallel component libraries.
- Put API calls inside presentational components — use feature hooks (`useTopics`, `useSession`, …). Exception: **`FeedbackForm`** loads its own data when the sheet opens.
- Recreate removed legacy folders (`features/themes/`, duplicate topic forms).
- Commit secrets; `VITE_*` only for public build-time vars.