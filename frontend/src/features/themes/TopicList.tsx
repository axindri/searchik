import { useEffect, useState } from "react";
import {
  Accordion,
  Button,
  ButtonCell,
  Cell,
  List,
  Modal,
  Placeholder,
  Progress,
  Section,
  Spinner,
  Switch,
  Text,
} from "@telegram-apps/telegram-ui";
import {
  IconRefreshColor,
  IconSendColor,
  IconTopicsEmpty,
  IconTrashColor,
} from "../../components/icons";
import { copy } from "../../copy";
import { formatIntervalHours } from "../../lib/interval";
import { getTopicProgress } from "../../lib/topicProgress";
import type { Topic } from "../../types";
import { TopicAdvancedSettings } from "./TopicAdvancedSettings";
import { TopicAnswer } from "./TopicAnswer";

type Props = {
  loading: boolean;
  topics: Topic[];
  nowMs: number;
  runningId: number | null;
  sendingId: number | null;
  onToggleActive: (topic: Topic) => void;
  onToggleConclusions: (topic: Topic) => void;
  onToggleSources: (topic: Topic) => void;
  onRunNow: (topic: Topic) => void;
  onSendSnapshot: (topic: Topic) => void;
  onRemove: (topic: Topic) => void;
};

type TopicCardProps = {
  topic: Topic;
  nowMs: number;
  checking: boolean;
  sending: boolean;
  topicBusy: boolean;
  onToggleActive: (topic: Topic) => void;
  onToggleConclusions: (topic: Topic) => void;
  onToggleSources: (topic: Topic) => void;
  onRunNow: (topic: Topic) => void;
  onSendSnapshot: (topic: Topic) => void;
  onRequestRemove: (topic: Topic) => void;
};

function TopicCard({
  topic,
  nowMs,
  checking,
  sending,
  topicBusy,
  onToggleActive,
  onToggleConclusions,
  onToggleSources,
  onRunNow,
  onSendSnapshot,
  onRequestRemove,
}: TopicCardProps) {
  const [expanded, setExpanded] = useState(false);
  const progress = getTopicProgress(topic, nowMs);
  const answer = topic.last_snapshot?.trim() ?? "";

  useEffect(() => {
    if (checking) {
      setExpanded(true);
    }
  }, [checking]);

  return (
    <Section>
      <Cell
        multiline
        subtitle={`${formatIntervalHours(topic.interval_hours)} · ${progress.nextLabel}`}
        after={
          <Switch
            className="topic-switch"
            checked={topic.is_active}
            onChange={() => onToggleActive(topic)}
          />
        }
      >
        {topic.prompt}
      </Cell>
      <div className="kit-pad">
        <Progress value={progress.value} />
      </div>

      <Accordion expanded={expanded} onChange={setExpanded}>
        <Accordion.Summary subtitle={answer ? undefined : copy.noAnswerYet}>
          {copy.latestAnswer}
        </Accordion.Summary>
        <Accordion.Content>
          <div className="kit-pad topic-answer">
            {checking && !answer ? (
              <div className="topic-answer-loading">
                <Spinner size="s" />
              </div>
            ) : answer ? (
              <TopicAnswer text={answer} withSources={topic.with_sources} />
            ) : (
              <Text className="topic-answer-empty">{copy.noAnswerYet}</Text>
            )}
          </div>
          {answer ? (
            <ButtonCell
              disabled={topicBusy}
              before={<IconSendColor className="action-icon" />}
              onClick={() => onSendSnapshot(topic)}
            >
              {sending ? copy.sendingBusy : copy.sendToChat}
            </ButtonCell>
          ) : null}
        </Accordion.Content>
      </Accordion>

      <TopicAdvancedSettings
        withConclusions={topic.with_conclusions}
        withSources={topic.with_sources}
        disabled={topicBusy}
        onWithConclusionsChange={() => onToggleConclusions(topic)}
        onWithSourcesChange={() => onToggleSources(topic)}
      />

      <ButtonCell
        disabled={topicBusy}
        before={<IconRefreshColor className="action-icon" />}
        onClick={() => onRunNow(topic)}
      >
        {checking ? copy.checkingBusy : copy.check}
      </ButtonCell>
      <ButtonCell
        mode="destructive"
        disabled={topicBusy}
        before={<IconTrashColor className="action-icon" />}
        onClick={() => onRequestRemove(topic)}
      >
        {copy.delete}
      </ButtonCell>
    </Section>
  );
}

export function TopicList({
  loading,
  topics,
  nowMs,
  runningId,
  sendingId,
  onToggleActive,
  onToggleConclusions,
  onToggleSources,
  onRunNow,
  onSendSnapshot,
  onRemove,
}: Props) {
  const [pendingDelete, setPendingDelete] = useState<Topic | null>(null);

  function confirmDelete() {
    if (!pendingDelete) {
      return;
    }
    const topic = pendingDelete;
    setPendingDelete(null);
    onRemove(topic);
  }

  return (
    <>
      <List>
        {loading ? (
          <Section>
            <div className="kit-center">
              <Spinner size="m" />
            </div>
          </Section>
        ) : null}

        {!loading && topics.length === 0 ? (
          <Section>
            <Placeholder header={copy.emptyThemesHeader}>
              <IconTopicsEmpty className="empty-icon" />
            </Placeholder>
          </Section>
        ) : null}

        {!loading &&
          topics.map((topic) => {
            const topicBusy = runningId === topic.id || sendingId === topic.id;
            return (
              <TopicCard
                key={topic.id}
                topic={topic}
                nowMs={nowMs}
                checking={runningId === topic.id}
                sending={sendingId === topic.id}
                topicBusy={topicBusy}
                onToggleActive={onToggleActive}
                onToggleConclusions={onToggleConclusions}
                onToggleSources={onToggleSources}
                onRunNow={onRunNow}
                onSendSnapshot={onSendSnapshot}
                onRequestRemove={setPendingDelete}
              />
            );
          })}
      </List>

      <Modal
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingDelete(null);
          }
        }}
        header={<Modal.Header>{copy.deleteConfirmTitle}</Modal.Header>}
      >
        <Placeholder description={copy.deleteConfirmBody}>
          <Text className="delete-confirm-topic">{pendingDelete?.prompt}</Text>
          <div className="section-action delete-confirm-actions">
            <Button
              size="l"
              mode="bezeled"
              stretched
              onClick={() => setPendingDelete(null)}
            >
              {copy.cancel}
            </Button>
            <Button
              size="l"
              mode="filled"
              stretched
              className="delete-confirm-btn"
              onClick={confirmDelete}
            >
              {copy.deleteConfirmAction}
            </Button>
          </div>
        </Placeholder>
      </Modal>
    </>
  );
}
