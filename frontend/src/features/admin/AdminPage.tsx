import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { ChevronLeft, Play, Trash2 } from "lucide-react";
import {
  adminDeleteUser,
  adminListTopics,
  adminListUsers,
  adminRunTopicNow,
  adminUpdateTopic,
} from "@/shared/api/client";
import { copy } from "@/shared/config/copy";
import { TOPIC_PROMPT_PREVIEW_MAX_CHARS } from "@/shared/config/constants";
import { displayNameFromParts } from "@/shared/lib/userDisplay";
import { appToast } from "@/shared/lib/toast";
import type { AdminTopic, AdminUser, Topic } from "@/shared/model/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Empty } from "@/shared/ui/empty";
import { Input } from "@/shared/ui/input";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/shared/ui/item";
import { PageLayout } from "@/shared/ui/page-layout";
import { Separator } from "@/shared/ui/separator";
import { Skeleton } from "@/shared/ui/skeleton";
import { Spinner } from "@/shared/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { iconMonoClass } from "@/shared/ui/app-icon";
import {
  TopicEditSheet,
  type TopicEditDraft,
} from "@/features/topics/components/TopicEditSheet";

const PAGE_SIZE = 30;

function previewPrompt(text: string): string {
  const t = text.trim();
  if (t.length <= TOPIC_PROMPT_PREVIEW_MAX_CHARS) {
    return t;
  }
  return t.slice(0, TOPIC_PROMPT_PREVIEW_MAX_CHARS);
}

function adminTopicAsTopic(topic: AdminTopic): Topic {
  return {
    id: topic.id,
    prompt: topic.prompt,
    category_tag: topic.category_tag,
    interval_hours: topic.interval_hours,
    is_active: topic.is_active,
    with_conclusions: topic.with_conclusions,
    with_sources: topic.with_sources,
    with_emojis: topic.with_emojis,
    last_run_at: topic.last_run_at,
    next_run_at: topic.next_run_at,
    last_snapshot: topic.last_snapshot,
    search_status: topic.search_status,
    search_error: topic.search_error,
    created_at: topic.created_at,
    updated_at: topic.updated_at,
  };
}

type Props = {
  initData: string;
  canAccessAdmin: boolean;
  onBack: () => void;
};

export function AdminPage({ initData, canAccessAdmin, onBack }: Props) {
  const [tab, setTab] = useState<"users" | "topics">("users");
  const [userQuery, setUserQuery] = useState("");
  const [topicQuery, setTopicQuery] = useState("");
  const [debouncedUserQ, setDebouncedUserQ] = useState("");
  const [debouncedTopicQ, setDebouncedTopicQ] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersLoading, setUsersLoading] = useState(true);

  const [topics, setTopics] = useState<AdminTopic[]>([]);
  const [topicsTotal, setTopicsTotal] = useState(0);
  const [topicsLoading, setTopicsLoading] = useState(true);

  const [editTopic, setEditTopic] = useState<AdminTopic | null>(null);
  const [savingTopic, setSavingTopic] = useState(false);
  const [runningTopicId, setRunningTopicId] = useState<number | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedUserQ(userQuery.trim()), 300);
    return () => window.clearTimeout(t);
  }, [userQuery]);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedTopicQ(topicQuery.trim()), 300);
    return () => window.clearTimeout(t);
  }, [topicQuery]);

  const loadUsers = useCallback(
    async (offset: number, append: boolean) => {
      setUsersLoading(true);
      try {
        const data = await adminListUsers(
          { q: debouncedUserQ || undefined, offset, limit: PAGE_SIZE },
          initData,
        );
        setUsers((prev) => (append ? [...prev, ...data.items] : data.items));
        setUsersTotal(data.total);
      } catch {
        appToast.error(copy.adminLoadError);
      } finally {
        setUsersLoading(false);
      }
    },
    [debouncedUserQ, initData],
  );

  const loadTopics = useCallback(
    async (offset: number, append: boolean) => {
      setTopicsLoading(true);
      try {
        const data = await adminListTopics(
          {
            q: debouncedTopicQ || undefined,
            user_id: selectedUser?.id,
            offset,
            limit: PAGE_SIZE,
          },
          initData,
        );
        setTopics((prev) => (append ? [...prev, ...data.items] : data.items));
        setTopicsTotal(data.total);
      } catch {
        appToast.error(copy.adminLoadError);
      } finally {
        setTopicsLoading(false);
      }
    },
    [debouncedTopicQ, initData, selectedUser?.id],
  );

  useEffect(() => {
    void loadUsers(0, false);
  }, [loadUsers]);

  useEffect(() => {
    void loadTopics(0, false);
  }, [loadTopics]);

  const usersHasMore = users.length < usersTotal;
  const topicsHasMore = topics.length < topicsTotal;

  const editSheetTopic = useMemo(
    () => (editTopic ? adminTopicAsTopic(editTopic) : null),
    [editTopic],
  );

  if (!canAccessAdmin) {
    return <Navigate to="/topics" replace />;
  }

  async function handleSaveTopic(topicId: number, draft: TopicEditDraft) {
    setSavingTopic(true);
    try {
      const updated = await adminUpdateTopic(topicId, draft, initData);
      setTopics((prev) => prev.map((t) => (t.id === topicId ? updated : t)));
      setEditTopic(updated);
    } catch {
      appToast.error(copy.saveFailed);
    } finally {
      setSavingTopic(false);
    }
  }

  async function handleRunNow(topic: AdminTopic) {
    setRunningTopicId(topic.id);
    try {
      const updated = await adminRunTopicNow(topic.id, initData);
      setTopics((prev) => prev.map((t) => (t.id === topic.id ? updated : t)));
      if (editTopic?.id === topic.id) {
        setEditTopic(updated);
      }
    } catch {
      appToast.error(copy.genericActionFailed);
    } finally {
      setRunningTopicId(null);
    }
  }

  async function handleDeleteUser(user: AdminUser) {
    try {
      await adminDeleteUser(user.id, initData);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setUsersTotal((n) => Math.max(0, n - 1));
      if (selectedUser?.id === user.id) {
        setSelectedUser(null);
      }
    } catch {
      appToast.error(copy.deleteFailed);
    }
  }

  function openUserTopics(user: AdminUser) {
    setSelectedUser(user);
    setTab("topics");
  }

  return (
    <PageLayout className="flex flex-col gap-4 py-4">
      <div className="flex items-center gap-2">
        <Button type="button" variant="ghost" size="icon" onClick={onBack} aria-label={copy.back}>
          <ChevronLeft className={iconMonoClass} />
        </Button>
        <h1 className="text-lg font-semibold">{copy.adminTitle}</h1>
      </div>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as "users" | "topics")}
        className="flex flex-col gap-4"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="users">{copy.adminTabUsers}</TabsTrigger>
          <TabsTrigger value="topics">{copy.adminTabTopics}</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="flex flex-col gap-3">
          <Input
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            placeholder={copy.adminSearchUsers}
            aria-label={copy.adminSearchUsers}
          />
          {usersLoading && users.length === 0 ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          ) : null}
          {!usersLoading && users.length === 0 ? (
            <Empty className="py-8">{copy.adminEmptyUsers}</Empty>
          ) : null}
          <ItemGroup>
            {users.map((user) => (
              <Item key={user.id} variant="outline" size="sm">
                <Avatar className="size-10">
                  {user.photo_url ? <AvatarImage src={user.photo_url} alt="" /> : null}
                  <AvatarFallback>{displayNameFromParts(user).slice(0, 2)}</AvatarFallback>
                </Avatar>
                <ItemContent className="min-w-0 flex-1">
                  <ItemTitle className="truncate">{displayNameFromParts(user)}</ItemTitle>
                  <ItemDescription className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums">tg {user.telegram_id}</span>
                    <Badge variant="secondary">
                      {user.topic_count} {copy.adminUserTopics}
                    </Badge>
                    {user.active_topic_count > 0 ? (
                      <Badge variant="outline">
                        {user.active_topic_count} {copy.adminUserActiveTopics}
                      </Badge>
                    ) : null}
                  </ItemDescription>
                </ItemContent>
                <div className="flex shrink-0 flex-col gap-2">
                  <Button type="button" size="sm" variant="secondary" onClick={() => openUserTopics(user)}>
                    {copy.adminTabTopics}
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button type="button" size="sm" variant="outline">
                        <Trash2 data-icon="inline-start" className={iconMonoClass} />
                        {copy.adminDeleteUserShort}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{copy.adminDeleteUserTitle}</AlertDialogTitle>
                        <AlertDialogDescription>{copy.adminDeleteUserBody}</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{copy.cancel}</AlertDialogCancel>
                        <AlertDialogAction
                          variant="destructive"
                          onClick={() => void handleDeleteUser(user)}
                        >
                          {copy.adminDeleteUserShort}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Item>
            ))}
          </ItemGroup>
          {usersHasMore ? (
            <Button
              type="button"
              variant="outline"
              disabled={usersLoading}
              onClick={() => void loadUsers(users.length, true)}
            >
              {usersLoading ? <Spinner data-icon="inline-start" /> : null}
              {copy.adminLoadMore}
            </Button>
          ) : null}
        </TabsContent>

        <TabsContent value="topics" className="flex flex-col gap-3">
          {selectedUser ? (
            <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/40 p-3">
              <p className="text-sm font-medium">{copy.adminTopicsForUser}</p>
              <p className="text-sm text-muted-foreground">{displayNameFromParts(selectedUser)}</p>
              <Button type="button" size="sm" variant="ghost" onClick={() => setSelectedUser(null)}>
                {copy.adminShowAllTopics}
              </Button>
            </div>
          ) : null}
          <Input
            value={topicQuery}
            onChange={(e) => setTopicQuery(e.target.value)}
            placeholder={copy.adminSearchTopics}
            aria-label={copy.adminSearchTopics}
          />
          {topicsLoading && topics.length === 0 ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-20 w-full rounded-lg" />
              <Skeleton className="h-20 w-full rounded-lg" />
            </div>
          ) : null}
          {!topicsLoading && topics.length === 0 ? (
            <Empty className="py-8">{copy.adminEmptyTopics}</Empty>
          ) : null}
          <ItemGroup>
            {topics.map((topic) => (
              <Item key={topic.id} variant="outline" size="sm" className="items-start">
                <ItemContent className="min-w-0 flex-1 gap-1">
                  <ItemTitle>{previewPrompt(topic.prompt)}</ItemTitle>
                  <ItemDescription className="flex flex-col gap-1">
                    <span className="text-muted-foreground">
                      {displayNameFromParts({
                        telegram_id: topic.user_telegram_id,
                        username: topic.user_username,
                        first_name: topic.user_first_name,
                        last_name: topic.user_last_name,
                      })}
                    </span>
                    <span className="flex flex-wrap gap-2">
                      <Badge variant={topic.is_active ? "default" : "secondary"}>
                        {topic.is_active ? copy.watching : copy.adminPaused}
                      </Badge>
                      {topic.search_status && topic.search_status !== "idle" ? (
                        <Badge variant="outline">{topic.search_status}</Badge>
                      ) : null}
                    </span>
                  </ItemDescription>
                </ItemContent>
                <div className="flex shrink-0 flex-col gap-2">
                  <Button type="button" size="sm" variant="secondary" onClick={() => setEditTopic(topic)}>
                    {copy.edit}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={runningTopicId === topic.id}
                    onClick={() => void handleRunNow(topic)}
                  >
                    {runningTopicId === topic.id ? (
                      <Spinner data-icon="inline-start" />
                    ) : (
                      <Play data-icon="inline-start" className={iconMonoClass} />
                    )}
                    {copy.adminRunNow}
                  </Button>
                </div>
              </Item>
            ))}
          </ItemGroup>
          {topicsHasMore ? (
            <Button
              type="button"
              variant="outline"
              disabled={topicsLoading}
              onClick={() => void loadTopics(topics.length, true)}
            >
              {topicsLoading ? <Spinner data-icon="inline-start" /> : null}
              {copy.adminLoadMore}
            </Button>
          ) : null}
        </TabsContent>
      </Tabs>

      <Separator />

      <TopicEditSheet
        topic={editSheetTopic}
        open={editTopic != null}
        saving={savingTopic}
        onOpenChange={(open) => {
          if (!open) {
            setEditTopic(null);
          }
        }}
        onSave={(topicId, draft) => void handleSaveTopic(topicId, draft)}
      />
    </PageLayout>
  );
}