import { Badge, Tabbar } from "@telegram-apps/telegram-ui";
import { IconAddFilled, IconChatFilled, tgIconColors } from "../../components/icons";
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
        text={copy.themesTab}
        selected={tab === "list"}
        onClick={() => onChange("list")}
      >
        <span
          className={tab === "list" ? "tab-icon tab-icon-on" : "tab-icon"}
          style={{ color: tab === "list" ? tgIconColors.blue : "#8E8E93" }}
        >
          <IconChatFilled size={28} />
          {!loading && topicsCount > 0 ? (
            <Badge type="number" mode="primary" className="tab-badge">
              {topicsCount > 99 ? "99+" : topicsCount}
            </Badge>
          ) : null}
        </span>
      </Tabbar.Item>
      <Tabbar.Item
        text={copy.newTab}
        selected={tab === "create"}
        onClick={() => onChange("create")}
      >
        <span
          className={tab === "create" ? "tab-icon tab-icon-on" : "tab-icon"}
          style={{ color: tab === "create" ? tgIconColors.green : "#8E8E93" }}
        >
          <IconAddFilled size={28} />
        </span>
      </Tabbar.Item>
    </Tabbar>
  );
}
