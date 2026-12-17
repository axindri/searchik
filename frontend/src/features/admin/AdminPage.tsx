import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { Trash2, Users } from "lucide-react";
import { AdminTopicCard } from "@/features/admin/AdminTopicCard";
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
import { copy } from "@/shared/config/copy";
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
import { Card, CardFooter, CardHeader } from "@/shared/ui/card";
import { Empty } from "@/shared/ui/empty";
import { Field, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { PageLayout } from "@/shared/ui/page-layout";
import { Skeleton } from "@/shared/ui/skeleton";
import { Spinner } from "@/shared/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { iconMonoClass } from "@/shared/ui/app-icon";

const PAGE_SIZE = 20;

type Props = {
  initData: string;
  canAccessAdmin: boolean;
  onBack: () => void;
};

export function AdminPage({ initData, canAccessAdmin, onBack }: Props) {
  const [tab, setTab] = useState<"topics" | "users">("topics");
  const [filterUser, setFilterUser] = useState<AdminUser | null>(null);
  const [topicQuery, setTopicQuery] = useState("");
  const [debouncedTopicQ, setDebouncedTopicQ] = useState("");
  const [userQuery, setUserQuery] = useState("");
  const [debouncedUserQ, setDebouncedUserQ] = useState("");

  const [topics, setTopics] = useState<AdminTopic[]>([]);
  const [topicsTotal, setTopicsTotal] = useState(0);
  const [topicsLoading, setTopicsLoading] = useState(true);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersLoading, setUsersLoading] = useState(true);

  const [editTopic, setEditTopic] = useState<AdminTopic | null>(null);
  const [savingTopic, setSavingTopic] = useState(false);
  const [runningTopicId, setRunningTopicId] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000);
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

  const loadTopics = useCallback(
    async (offset: number, append: boolean) => {
      setTopicsLoading(true);
      try {
        const data = await adminListTopics(
          {
            q: debouncedTopicQ || undefined,
            user_id: filterUser?.id,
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
    [debouncedTopicQ, filterUser?.id, initData],
  );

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

  useEffect(() => {
    void loadTopics(0, false);
  }, [loadTopics]);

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
    <PageLayout className="flex flex-col gap-5 py-4">
      <div className="flex flex-col gap-1">
        <Button
          type="button"
          variant="link"
          className="h-auto w-fit px-0 text-muted-foreground"
          onClick={onBack}
        >
          {copy.back}
        </Button>
        <h1 className="text-xl font-semibold">{copy.adminTitle}</h1>
      </div>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as "topics" | "users")}
        className="flex flex-col gap-4"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="topics">{copy.adminTabTopics}</TabsTrigger>
          <TabsTrigger value="users">{copy.adminTabUsers}</TabsTrigger>
        </TabsList>

        <TabsContent value="topics" className="mt-0 flex flex-col gap-4">
          <AdminUserPicker initData={initData} value={filterUser} onChange={setFilterUser} />
          <Field>
            <FieldLabel>{copy.adminSearchTopics}</FieldLabel>
            <Input
              value={topicQuery}
              onChange={(e) => setTopicQuery(e.target.value)}
              placeholder={copy.adminSearchTopics}
              aria-label={copy.adminSearchTopics}
            />
          </Field>

          {topicsLoading && topics.length === 0 ? (
            <div className="flex flex-col gap-4">
              <Skeleton className="h-48 w-full rounded-2xl" />
              <Skeleton className="h-48 w-full rounded-2xl" />
            </div>
          ) : null}
          {!topicsLoading && topics.length === 0 ? (
            <Empty className="py-8">{copy.adminEmptyTopics}</Empty>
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

          {topics.length < topicsTotal ? (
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

        <TabsContent value="users" className="mt-0 flex flex-col gap-4">
          <Field>
            <FieldLabel>{copy.adminSearchUsers}</FieldLabel>
            <Input
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              placeholder={copy.adminSearchUsers}
              aria-label={copy.adminSearchUsers}
            />
          </Field>

          {usersLoading && users.length === 0 ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-28 w-full rounded-xl" />
              <Skeleton className="h-28 w-full rounded-xl" />
            </div>
          ) : null}
          {!usersLoading && users.length === 0 ? (
            <Empty className="py-8">{copy.adminEmptyUsers}</Empty>
          ) : null}

          <div className="flex flex-col gap-3">
            {users.map((user) => (
              <Card key={user.id}>
                <CardHeader className="flex flex-row items-start gap-3 space-y-0">
                  <Avatar className="size-11">
                    {user.photo_url ? <AvatarImage src={user.photo_url} alt="" /> : null}
                    <AvatarFallback>{displayNameFromParts(user).slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{displayNameFromParts(user)}</p>
                    <p className="text-sm tabular-nums text-muted-foreground">
                      Telegram ID {user.telegram_id}
                    </p>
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
                  <Button type="button" size="sm" onClick={() => showUserTopics(user)}>
                    <Users data-icon="inline-start" className={iconMonoClass} />
                    {copy.adminTabTopics}
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button type="button" size="sm" variant="destructive">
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