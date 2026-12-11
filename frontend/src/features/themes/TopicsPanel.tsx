import { ThemesTabbar } from "./ThemesTabbar";
import { TopicCreateForm } from "./TopicCreateForm";
import { TopicList } from "./TopicList";
import { useTopicsPanel } from "./useTopicsPanel";

type Props = {
  initData: string;
};

export function TopicsPanel({ initData }: Props) {
  const panel = useTopicsPanel(initData);

  return (
    <div className={panel.showTabbar ? "app-with-tabbar" : undefined}>
      <div key={panel.tab} className="screen-enter">
        {panel.tab === "list" ? (
          <TopicList
            loading={panel.loading}
            topics={panel.topics}
            nowMs={panel.nowMs}
            runningId={panel.runningId}
            sendingId={panel.sendingId}
            onToggleActive={(topic) => void panel.toggleActive(topic)}
            onToggleConclusions={(topic) => void panel.toggleConclusions(topic)}
            onToggleSources={(topic) => void panel.toggleSources(topic)}
            onRunNow={(topic) => void panel.onRunNow(topic)}
            onSendSnapshot={(topic) => void panel.onSendSnapshot(topic)}
            onRemove={(topic) => void panel.removeTopic(topic)}
          />
        ) : (
          <TopicCreateForm
            prompt={panel.prompt}
            unit={panel.unit}
            unitValue={panel.unitValue}
            withConclusions={panel.withConclusions}
            withSources={panel.withSources}
            busy={panel.busy}
            saving={panel.saving}
            onPromptChange={panel.onPromptChange}
            onSwitchUnit={panel.switchUnit}
            onUnitValueChange={panel.onUnitValueChange}
            onWithConclusionsChange={panel.onWithConclusionsChange}
            onWithSourcesChange={panel.onWithSourcesChange}
            onSubmit={(event) => void panel.onSubmit(event)}
          />
        )}
      </div>

      <ThemesTabbar
        tab={panel.tab}
        loading={panel.loading}
        topicsCount={panel.topics.length}
        onChange={panel.onTabChange}
      />
    </div>
  );
}
