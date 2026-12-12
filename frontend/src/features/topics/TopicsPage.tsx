import { ListPlus, Rows3 } from "lucide-react";
import { TopicCreateForm } from "@/features/topics/components/TopicCreateForm";
import { TopicList } from "@/features/topics/components/TopicList";
import { useTopics } from "@/features/topics/hooks/useTopics";
import { copy } from "@/shared/config/copy";
import { Badge } from "@/shared/ui/badge";
import { PageLayout } from "@/shared/ui/page-layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";

type Props = {
  initData: string;
};

export function TopicsPage({ initData }: Props) {
  const topics = useTopics(initData);

  return (
    <PageLayout className="gap-6 py-6">
      <Tabs
        value={topics.tab}
        onValueChange={(value) => topics.onTabChange(value as "list" | "create")}
        className="flex flex-col gap-6"
      >
        {topics.showTabbar ? (
          <TabsList variant="line" className="w-full">
            <TabsTrigger value="list" className="flex-1">
              <Rows3 data-icon="inline-start" />
              {copy.themesTab}
              <Badge variant="secondary">{topics.topics.length > 99 ? "99+" : topics.topics.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="create" className="flex-1">
              <ListPlus data-icon="inline-start" />
              {copy.newTab}
            </TabsTrigger>
          </TabsList>
        ) : null}

        <TabsContent value="list" className="mt-0 flex flex-col gap-4">
          <TopicList
            loading={topics.loading}
            topics={topics.topics}
            nowMs={topics.nowMs}
            runningId={topics.runningId}
            sendingId={topics.sendingId}
            onTabChange={topics.onTabChange}
            onToggleActive={(t) => void topics.toggleActive(t)}
            onToggleConclusions={(t) => void topics.toggleConclusions(t)}
            onToggleSources={(t) => void topics.toggleSources(t)}
            onRunNow={(t) => void topics.onRunNow(t)}
            onSendSnapshot={(t) => void topics.onSendSnapshot(t)}
            onRemove={(t) => void topics.removeTopic(t)}
          />
        </TabsContent>

        <TabsContent value="create" className="mt-0">
          <TopicCreateForm
            prompt={topics.prompt}
            unit={topics.unit}
            unitValue={topics.unitValue}
            withConclusions={topics.withConclusions}
            withSources={topics.withSources}
            busy={topics.saving}
            saving={topics.saving}
            onPromptChange={topics.onPromptChange}
            onSwitchUnit={topics.switchUnit}
            onUnitValueChange={topics.onUnitValueChange}
            onWithConclusionsChange={topics.onWithConclusionsChange}
            onWithSourcesChange={topics.onWithSourcesChange}
            onSubmit={(e) => void topics.onSubmit(e)}
          />
        </TabsContent>
      </Tabs>
    </PageLayout>
  );
}