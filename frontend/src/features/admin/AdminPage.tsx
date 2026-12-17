import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { Inbox, Search, Trash2, Users } from "lucide-react";
import { AdminTopicCard } from "@/features/admin/AdminTopicCard";
import { TopicListPager } from "@/features/topics/components/TopicListPager";
import { AdminUserPicker } from "@/features/admin/AdminUserPicker";
import { adminTopicToTopic } from "@/features/admin/adminTopic";
import {
  TopicEditSheet,
  type TopicEditDraft,
} from "@/features/topics/components/TopicEditSheet";
import {
  adminDeleteTopic,
  adminDeleteUser,
  adminListTopics,
  adminListUsers,
  adminRunTopicNow,
  adminUpdateTopic,
} from "@/shared/api/client";
import { TOPICS_LIST_PAGE_SIZE } from "@/shared/config/constants";
import { copy } from "@/shared/config/copy";
import { clampPage, totalPages } from "@/shared/lib/paginate";
import { displayNameFromParts } from "@/shared/lib/userDisplay";
import { appToast } from "@/shared/lib/toast";
import type { AdminTopic, AdminUser } from "@/shared/model/types";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { PageLayout } from "@/shared/ui/page-layout";
import { Skeleton } from "@/shared/ui/skeleton";
import { Spinner } from "@/shared/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { iconMonoClass } from "@/shared/ui/app-icon";

const ADMIN_USERS_PAGE_SIZE = 20;

type Props = {
  initData: string;
  canAccessAdmin: boolean;
};

export function AdminPage({ initData, canAccessAdmin }: Props) {
  const [tab, setTab] = useState<"topics" | "users">("topics");
  const [filterUser, setFilterUser] = useState<AdminUser | null>(null);
  const [topicQuery, setTopicQuery] = useState("");
  const [debouncedTopicQ, setDebouncedTopicQ] = useState("");
  const [userQuery, setUserQuery] = useState("");
  const [debouncedUserQ, setDebouncedUserQ] = useState("");

  const [topics, setTopics] = useState<AdminTopic[]>([]);
  const [topicsTotal, setTopicsTotal] = useState(0);
  const [topicsLoading, setTopicsLoading] = useState(true);
  const [topicsPage, setTopicsPage] = useState(1);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersLoading, setUsersLoading] = useState(true);

  const [editTopic, setEditTopic] = useState<AdminTopic | null>(null);
  const [savingTopic, setSavingTopic] = useState(false);
  const [runningTopicId, setRunningTopicId] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedTopicQ(topicQuery.trim()), 300);
    return () => window.clearTimeout(t);
  }, [topicQuery]);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedUserQ(userQuery.trim()), 300);
    return () => window.clearTimeout(t);
  }, [userQuery]);

  const topicsPageCount = totalPages(topicsTotal, TOPICS_LIST_PAGE_SIZE);
  const topicsPageSafe = clampPage(topicsPage, topicsPageCount);

  const loadTopics = useCallback(
    async (page: number) => {
      setTopicsLoading(true);
      try {
        const data = await adminListTopics(
          {
            q: debouncedTopicQ || undefined,
            user_id: filterUser?.id,
            offset: (page - 1) * TOPICS_LIST_PAGE_SIZE,
            limit: TOPICS_LIST_PAGE_SIZE,
          },
          initData,
        );
        setTopics(data.items);
        setTopicsTotal(data.total);
        const lastPage = totalPages(data.total, TOPICS_LIST_PAGE_SIZE);
        if (page > lastPage && lastPage >= 1) {
          setTopicsPage(lastPage);
        }
      } catch {
        appToast.error(copy.adminLoadError);
      } finally {
        setTopicsLoading(false);
      }
    },
    [debouncedTopicQ, filterUser?.id, initData],
  );

  const loadUsers = useCallback(
    async (offset: number, append: boolean) => {
      setUsersLoading(true);
      try {
        const data = await adminListUsers(
          { q: debouncedUserQ || undefined, offset, limit: ADMIN_USERS_PAGE_SIZE },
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

  useEffect(() => {
    setTopicsPage(1);
    void loadTopics(1);
  }, [debouncedTopicQ, filterUser?.id, loadTopics]);

  useEffect(() => {
    if (topicsPage <= 1) {
      return;
    }
    void loadTopics(topicsPage);
  }, [topicsPage, loadTopics]);

  useEffect(() => {
    if (tab === "users") {
      void loadUsers(0, false);
    }
  }, [loadUsers, tab]);

  const editSheetTopic = useMemo(
    () => (editTopic ? adminTopicToTopic(editTopic) : null),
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

  async function handleToggleActive(topic: AdminTopic) {
    try {
      const updated = await adminUpdateTopic(
        topic.id,
        { is_active: !topic.is_active },
        initData,
      );
      setTopics((prev) => prev.map((t) => (t.id === topic.id ? updated : t)));
    } catch {
      appToast.error(copy.saveFailed);
    }
  }

  async function handleDeleteTopic(topic: AdminTopic) {
    try {
      await adminDeleteTopic(topic.id, initData);
      setTopics((prev) => prev.filter((t) => t.id !== topic.id));
      setTopicsTotal((n) => Math.max(0, n - 1));
      if (editTopic?.id === topic.id) {
        setEditTopic(null);
      }
      void loadTopics(topicsPage);
    } catch {
      appToast.error(copy.deleteFailed);
    }
  }

  async function handleDeleteUser(user: AdminUser) {
    try {
      await adminDeleteUser(user.id, initData);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setUsersTotal((n) => Math.max(0, n - 1));
      if (filterUser?.id === user.id) {
        setFilterUser(null);
      }
    } catch {
      appToast.error(copy.deleteFailed);
    }
  }

  function showUserTopics(user: AdminUser) {
    setFilterUser(user);
    setTab("topics");
  }

  return (
    <PageLayout className="flex flex-col gap-6 py-6">
      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as "topics" | "users")}
        className="flex flex-col gap-6"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="topics">{copy.adminTabTopics}</TabsTrigger>
          <TabsTrigger value="users">{copy.adminTabUsers}</TabsTrigger>
        </TabsList>

        <TabsContent value="topics" className="mt-0 flex flex-col gap-6">
          <Card size="sm">
            <CardHeader className="pb-0">
              <CardTitle>{copy.adminFiltersTitle}</CardTitle>
              <CardDescription>{copy.adminSubtitle}</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <AdminUserPicker initData={initData} value={filterUser} onChange={setFilterUser} />
                <Field>
                  <FieldLabel htmlFor="admin-topic-search">{copy.adminSearchTopics}</FieldLabel>
                  <Input
                    id="admin-topic-search"
                    value={topicQuery}
                    onChange={(e) => setTopicQuery(e.target.value)}
                    placeholder={copy.adminSearchTopics}
                  />
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>

          {!topicsLoading && topics.length > 0 ? (
            <p className="text-sm text-muted-foreground">
              {topicsTotal} {copy.adminTopicsFound}
            </p>
          ) : null}

          {topicsLoading && topics.length === 0 ? (
            <div className="flex flex-col gap-4">
              <Skeleton className="h-48 w-full rounded-2xl" />
              <Skeleton className="h-48 w-full rounded-2xl" />
            </div>
          ) : null}

          {!topicsLoading && topics.length === 0 ? (
            <Empty className="border border-dashed">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Inbox aria-hidden />
                </EmptyMedia>
                <EmptyTitle>{copy.adminEmptyTopics}</EmptyTitle>
                <EmptyDescription>
                  {filterUser || debouncedTopicQ ? copy.adminEmptyTopicsHint : copy.onboardingTagline}
                </EmptyDescription>
              </EmptyHeader>
              {filterUser ? (
                <Button type="button" variant="secondary" onClick={() => setFilterUser(null)}>
                  {copy.adminFilterUserClear}
                </Button>
              ) : null}
            </Empty>
          ) : null}

          <div className="flex flex-col gap-4">
            {topics.map((topic) => (
              <AdminTopicCard
                key={topic.id}
                topic={topic}
                initData={initData}
                nowMs={nowMs}
                checking={runningTopicId === topic.id}
                onTopicPatch={(patched) => {
                  setTopics((prev) => prev.map((t) => (t.id === patched.id ? patched : t)));
                }}
                onToggleActive={(t) => void handleToggleActive(t)}
                onRunNow={(t) => void handleRunNow(t)}
                onRemove={(t) => void handleDeleteTopic(t)}
                onEdit={setEditTopic}
              />
            ))}
          </div>

          {!topicsLoading && topicsTotal > 0 ? (
            <TopicListPager
              page={topicsPageSafe}
              totalItems={topicsTotal}
              onPageChange={setTopicsPage}
              disabled={topicsLoading}
            />
          ) : null}
        </TabsContent>

        <TabsContent value="users" className="mt-0 flex flex-col gap-6">
          <Card size="sm">
            <CardHeader className="pb-0">
              <CardTitle>{copy.adminSearchUsers}</CardTitle>
            </CardHeader>
            <CardContent>
              <Field>
                <FieldLabel htmlFor="admin-user-search" className="sr-only">
                  {copy.adminSearchUsers}
                </FieldLabel>
                <Input
                  id="admin-user-search"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder={copy.adminSearchUsers}
                />
              </Field>
            </CardContent>
          </Card>

          {!usersLoading && users.length > 0 ? (
            <p className="text-sm text-muted-foreground">
              {usersTotal} {copy.adminTopicsFound}
            </p>
          ) : null}

          {usersLoading && users.length === 0 ? (
            <div className="flex flex-col gap-4">
              <Skeleton className="h-32 w-full rounded-2xl" />
              <Skeleton className="h-32 w-full rounded-2xl" />
            </div>
          ) : null}

          {!usersLoading && users.length === 0 ? (
            <Empty className="border border-dashed">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Search aria-hidden />
                </EmptyMedia>
                <EmptyTitle>{copy.adminEmptyUsers}</EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : null}

          <div className="flex flex-col gap-4">
            {users.map((user) => (
              <Card key={user.id}>
                <CardHeader className="flex flex-row items-start gap-3 space-y-0">
                  <Avatar className="size-11 shrink-0">
                    {user.photo_url ? <AvatarImage src={user.photo_url} alt="" /> : null}
                    <AvatarFallback>{displayNameFromParts(user).slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <CardTitle className="truncate">{displayNameFromParts(user)}</CardTitle>
                    <CardDescription className="tabular-nums">
                      Telegram ID {user.telegram_id}
                    </CardDescription>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge variant="secondary">
                        {user.topic_count} {copy.adminUserTopics}
                      </Badge>
                      {user.active_topic_count > 0 ? (
                        <Badge variant="outline">
                          {user.active_topic_count} {copy.adminUserActiveTopics}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                </CardHeader>
                <CardFooter className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" variant="secondary" onClick={() => showUserTopics(user)}>
                    <Users data-icon="inline-start" className={iconMonoClass} />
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
                </CardFooter>
              </Card>
            ))}
          </div>

          {users.length < usersTotal ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-11 w-full"
              disabled={usersLoading}
              onClick={() => void loadUsers(users.length, true)}
            >
              {usersLoading ? <Spinner data-icon="inline-start" /> : null}
              {copy.adminLoadMore}
            </Button>
          ) : null}
        </TabsContent>
      </Tabs>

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