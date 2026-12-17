import { ListPlus, Rows3 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { TopicListPager } from "@/features/topics/components/TopicListPager";
import { TOPICS_LIST_PAGE_SIZE } from "@/shared/config/constants";
import { clampPage, slicePage, totalPages } from "@/shared/lib/paginate";
import { TopicCategorySelect } from "@/features/topics/components/TopicCategorySelect";
import { Field, FieldLabel } from "@/shared/ui/field";
import { TopicCreateForm } from "@/features/topics/components/TopicCreateForm";
import { TopicEditSheet } from "@/features/topics/components/TopicEditSheet";
import { TopicList } from "@/features/topics/components/TopicList";
import { useTopics } from "@/features/topics/hooks/useTopics";
import { DEBUG_INIT_DATA } from "@/shared/config/constants";
import { copy } from "@/shared/config/copy";
import type { TopicCategoryTag } from "@/shared/config/topicCategories";
import { cn } from "@/shared/lib/utils";
import { iconMonoClass } from "@/shared/ui/app-icon";
import { Badge } from "@/shared/ui/badge";
import { PageLayout } from "@/shared/ui/page-layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";

type Props = {
  initData: string;
  isAdmin?: boolean;
  isDebugUser?: boolean;
};

export function TopicsPage({
  initData,
  isAdmin = false,
  isDebugUser = false,
}: Props) {
  const topics = useTopics(initData);
  const canRunNow = isAdmin || isDebugUser || initData === DEBUG_INIT_DATA;
  const [categoryFilter, setCategoryFilter] = useState<TopicCategoryTag | null>(null);
  const [listPage, setListPage] = useState(1);

  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<TopicCategoryTag, number>> = {};
    for (const topic of topics.topics) {
      if (!topic.category_tag) {
        continue;
      }
      const tag = topic.category_tag as TopicCategoryTag;
      counts[tag] = (counts[tag] ?? 0) + 1;
    }
    return counts;
  }, [topics.topics]);

  const showCategoryFilter = useMemo(
    () => Object.values(categoryCounts).some((count) => (count ?? 0) > 0),
    [categoryCounts],
  );

  useEffect(() => {
    if (categoryFilter && !(categoryCounts[categoryFilter] ?? 0)) {
      setCategoryFilter(null);
    }
  }, [categoryFilter, categoryCounts]);

  const visibleTopics = useMemo(() => {
    if (!categoryFilter) {
      return topics.topics;
    }
    return topics.topics.filter((topic) => topic.category_tag === categoryFilter);
  }, [topics.topics, categoryFilter]);

  const listPageCount = totalPages(visibleTopics.length, TOPICS_LIST_PAGE_SIZE);
  const listPageSafe = clampPage(listPage, listPageCount);
  const pagedTopics = slicePage(visibleTopics, listPageSafe, TOPICS_LIST_PAGE_SIZE);

  useEffect(() => {
    setListPage(1);
  }, [categoryFilter]);

  useEffect(() => {
    setListPage((prev) => clampPage(prev, listPageCount));
  }, [listPageCount]);

  const bottomNav = topics.showTabbar;

  return (
    <PageLayout
      className={cn(
        "gap-6 py-6",
        bottomNav &&
          "pb-[calc(5rem+max(1rem,env(safe-area-inset-bottom)))]",
      )}
    >
      <Tabs
        value={topics.tab}
        onValueChange={(value) => topics.onTabChange(value as "list" | "create")}
        className="flex flex-col gap-6"
      >
        <TabsContent value="list" className="mt-0 flex flex-col gap-4">
          {!topics.loading && showCategoryFilter ? (
            <Field className="gap-1.5">
              <FieldLabel htmlFor="topics-category-filter">{copy.topicCategoryLabel}</FieldLabel>
              <TopicCategorySelect
                id="topics-category-filter"
                value={categoryFilter}
                onChange={setCategoryFilter}
                placeholder={copy.topicCategoryFilterAll}
                emptyOptionLabel={copy.topicCategoryFilterAll}
                categoryCounts={categoryCounts}
              />
            </Field>
          ) : null}
          <TopicList
            loading={topics.loading}
            topics={pagedTopics}
            categoryFilterActive={categoryFilter !== null}
            onClearCategoryFilter={() => setCategoryFilter(null)}
            nowMs={topics.nowMs}
            runningId={topics.runningId}
            sendingId={topics.sendingId}
            onTabChange={topics.onTabChange}
            onToggleActive={(t) => void topics.toggleActive(t)}
            onRunNow={(t) => void topics.onRunNow(t)}
            onSendSnapshot={(t) => void topics.onSendSnapshot(t)}
            onRemove={(t) => void topics.removeTopic(t)}
            onEdit={topics.openTopicEdit}
            canRunNow={canRunNow}
            initData={topics.authInitData}
            onTopicPatch={topics.patchTopic}
          />
          {!topics.loading && visibleTopics.length > 0 ? (
            <TopicListPager
              page={listPageSafe}
              totalItems={visibleTopics.length}
              onPageChange={setListPage}
            />
          ) : null}
          <TopicEditSheet
            topic={topics.editingTopic}
            open={topics.editOpen}
            saving={topics.editSaving}
            onOpenChange={topics.setEditOpen}
            onSave={(id, draft) => void topics.saveTopicEdit(id, draft)}
          />
        </TabsContent>

        <TabsContent value="create" className="mt-0">
          <TopicCreateForm
            prompt={topics.prompt}
            unit={topics.unit}
            unitValue={topics.unitValue}
            withConclusions={topics.withConclusions}
            withSources={topics.withSources}
            withEmojis={topics.withEmojis}
            categoryTag={topics.categoryTag}
            busy={topics.saving}
            saving={topics.saving}
            onPromptChange={topics.onPromptChange}
            onClearPrompt={topics.clearCreatePrompt}
            onCategoryChange={topics.onCategoryChange}
            onSwitchUnit={topics.switchUnit}
            onUnitValueChange={topics.onUnitValueChange}
            onWithConclusionsChange={topics.onWithConclusionsChange}
            onWithSourcesChange={topics.onWithSourcesChange}
            onWithEmojisChange={topics.onWithEmojisChange}
            onSubmit={(e) => void topics.onSubmit(e)}
          />
        </TabsContent>

        {bottomNav ? (
          <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20">
            <div className="pointer-events-auto mx-auto w-full max-w-lg px-4">
              <TabsList
                variant="default"
                className="grid !h-14 w-full grid-cols-2 gap-1.5 rounded-2xl p-1.5 shadow-lg ring-1 ring-border/60"
              >
                <TabsTrigger
                  value="list"
                  className="!h-full min-h-9 w-full gap-2 rounded-xl border border-transparent px-2 py-0 data-active:border-border/60 data-active:shadow-none dark:data-active:border-border/60"
                >
                  <Rows3 data-icon="inline-start" className={iconMonoClass} />
                  {copy.themesTab}
                  <Badge
                    variant="outline"
                    className="border-foreground/35 bg-background text-foreground dark:border-foreground/40 dark:bg-card"
                  >
                    {topics.topics.length > 99 ? "99+" : topics.topics.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="create"
                  className="!h-full min-h-9 w-full gap-2 rounded-xl border border-transparent px-2 py-0 data-active:border-border/60 data-active:shadow-none dark:data-active:border-border/60"
                >
                  <ListPlus data-icon="inline-start" className={iconMonoClass} />
                  {copy.newTab}
                </TabsTrigger>
              </TabsList>
            </div>
          </div>
        ) : null}
      </Tabs>
    </PageLayout>
  );
}