import { Tabbar } from "@telegram-apps/telegram-ui";
import { Icon28AddCircle } from "@telegram-apps/telegram-ui/dist/icons/28/add_circle";
import { Icon28Chat } from "@telegram-apps/telegram-ui/dist/icons/28/chat";
import { copy } from "../../copy";

export type ThemesTab = "create" | "list";

type Props = {
  tab: ThemesTab;
  loading: boolean;
  topicsCount: number;
  onChange: (tab: ThemesTab) => void;
};

export function ThemesTabbar({ tab, loading, topicsCount, onChange }: Props) {
  if (topicsCount === 0) {
    return null;
  }

  return (
    <Tabbar className="app-tabbar">
      <Tabbar.Item
        text={loading ? copy.themesTab : copy.themesTabCount(topicsCount)}
        selected={tab === "list"}
        onClick={() => onChange("list")}
      >
        <span className={tab === "list" ? "tab-icon tab-icon-on" : "tab-icon"}>
          <Icon28Chat />
        </span>
      </Tabbar.Item>
      <Tabbar.Item
        text={copy.newTab}
        selected={tab === "create"}
        onClick={() => onChange("create")}
      >
        <span className={tab === "create" ? "tab-icon tab-icon-on" : "tab-icon"}>
          <Icon28AddCircle />
        </span>
      </Tabbar.Item>
    </Tabbar>
  );
}
