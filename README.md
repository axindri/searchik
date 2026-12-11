# searchik

All-in-one Telegram Mini App: **nginx** (rate limit + TLS) → **React (Telegram UI)** + **FastAPI** + **Postgres**.

MVP: вход по Telegram `initData`, сохранение пользователя в Postgres, показ профиля.

## Стек

| Сервис    | Роль                                      |
|-----------|-------------------------------------------|
| nginx     | точка входа, rate limit `/api`, TLS       |
| frontend  | Vite + React + `@telegram-apps/telegram-ui` |
| backend   | FastAPI, проверка initData, `/api/*`      |
| postgres  | пользователи                              |

Логи контейнеров ограничены: `max-size=10m`, `max-file=3`.

## Быстрый старт (сервер / локально)

```bash
cp .env.example .env
# заполните BOT_TOKEN из @BotFather
docker compose up --build -d
```

Приложение: `http://localhost` (и `https://localhost` с self-signed сертификатом).

### Локально без Telegram / туннеля (`DEBUG=true`)

В `.env` поставьте `DEBUG=true`, поднимите стек и откройте в браузере:

```bash
docker compose up --build
open http://localhost
```

Фронт увидит, что Telegram нет, спросит `/api/debug` и залогинит тестового пользователя `@debug_user` (id `1`) через `POST /api/auth/debug`. На экране будет жёлтый баннер DEBUG.

```bash
curl http://localhost/api/debug
curl -X POST http://localhost/api/auth/debug
```

На проде держите `DEBUG=false` (или уберите переменную).

Проверка API:

```bash
curl http://localhost/api/health
```

### BotFather

1. Создайте бота в `@BotFather`.
2. Скопируйте токен в `.env` → `BOT_TOKEN`.
3. **Bot Settings → Configure Mini App / Menu Button** → URL:
   - локально через туннель: `https://xxxx.trycloudflare.com`
   - на сервере: `https://your-app.duckdns.org`

Mini App нужно открывать **из Telegram**, иначе не будет `initData`.

## Локальная разработка с HTTPS-туннелем

Telegram WebApp требует публичный HTTPS.

```bash
docker compose up --build
cloudflared tunnel --url http://127.0.0.1:80
# или: ngrok http 80
```

Полученный HTTPS-URL укажите в BotFather и откройте Mini App из бота.

Для фронта без Docker:

```bash
cd frontend && npm install && npm run dev
# backend отдельно: PYTHONPATH=src + POSTGRES_* на локальный Postgres
```

## HTTPS на сервере: DuckDNS + Certbot

### 1. DuckDNS

1. Зарегистрируйтесь на [duckdns.org](https://www.duckdns.org).
2. Создайте subdomain, например `searchik` → `searchik.duckdns.org`.
3. Укажите IP вашего VPS.
4. В `.env` задайте:

```env
DOMAIN=searchik.duckdns.org
BOT_TOKEN=...
POSTGRES_PASSWORD=надежный-пароль
```

### 2. Порты и первый запуск

На VPS откройте **80** и **443**. Клонируйте репозиторий, заполните `.env`:

```bash
docker compose up --build -d
```

Пока нет Let's Encrypt-сертификатов, nginx поднимет self-signed на 443, а HTTP на 80 останется доступным (удобно для ACME).

### 3. Certbot (webroot)

Установите certbot на хост:

```bash
sudo apt update
sudo apt install -y certbot
```

Каталоги `./certbot/www` и `./certbot/conf` уже смонтированы в nginx.

Выпустите сертификат (подставьте свой домен и email):

```bash
sudo certbot certonly --webroot \
  -w "$(pwd)/certbot/www" \
  -d searchik.duckdns.org \
  --email you@example.com \
  --agree-tos \
  --non-interactive \
  --config-dir "$(pwd)/certbot/conf" \
  --work-dir "$(pwd)/certbot/work" \
  --logs-dir "$(pwd)/certbot/logs"
```

Перезапустите nginx, чтобы подхватить сертификаты и включить HTTP→HTTPS redirect:

```bash
docker compose up -d --force-recreate nginx
```

В BotFather укажите: `https://searchik.duckdns.org`.

### 4. Автопродление

Cron на хосте (раз в день):

```cron
0 3 * * * cd /path/to/searchik && certbot renew --webroot -w "$(pwd)/certbot/www" --config-dir "$(pwd)/certbot/conf" --work-dir "$(pwd)/certbot/work" --logs-dir "$(pwd)/certbot/logs" && docker compose exec nginx nginx -s reload
```

## API

- `GET /api/health` — healthcheck
- `GET /api/debug` — `{ enabled, telegram_id, username }`
- `POST /api/auth/telegram` — `{ "initData": "..." }` → профиль
- `POST /api/auth/debug` — тестовый пользователь (только при `DEBUG=true`)
- `GET /api/me` — профиль по `X-Telegram-Init-Data` (в DEBUG можно без заголовка)

Подпись `initData` проверяется по [документации Telegram](https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app).

## Структура

```
docker-compose.yml
.env.example
nginx/           # reverse proxy + rate limit + TLS entrypoint
backend/         # FastAPI
frontend/        # React Mini App
certbot/         # webroot + сертификаты Let's Encrypt
```
