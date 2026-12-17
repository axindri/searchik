import { copy } from "@/shared/config/copy";
import { parseSnapshot } from "@/shared/lib/snapshot";
import { sourceLinkLabel } from "@/shared/lib/sourceLink";
import { InlineMd } from "@/shared/ui/InlineMd";

type Props = {
  text: string;
  withSources?: boolean;
};

export function TopicAnswer({ text, withSources = false }: Props) {
  const parsed = parseSnapshot(text);

  if (parsed.plain !== null) {
    return <p className="topic-answer-body text-sm leading-relaxed">{parsed.plain}</p>;
  }

  return (
    <div className="topic-answer-list flex flex-col gap-4">
      {parsed.items.map((item, index) => (
        <article
          key={`${index}-${item.fact.slice(0, 24)}`}
          className="topic-answer-item text-sm"
        >
          {item.date || item.fact ? (
            <p className="topic-answer-lead m-0 text-sm leading-relaxed">
              {item.date ? (
                <span className="topic-answer-date text-xs text-muted-foreground tabular-nums">
                  {item.date}
                </span>
              ) : null}
              {item.date && item.fact ? (
                <span className="px-1 text-muted-foreground" aria-hidden>
                  {copy.answerDateDelimiter}
                </span>
              ) : null}
              {item.fact ? (
                <InlineMd text={item.fact} className="topic-answer-fact font-medium" />
              ) : null}
            </p>
          ) : null}
          {item.conclusion ? (
            <p className="topic-answer-conclusion text-sm leading-normal text-muted-foreground">
              {item.conclusion}
            </p>
          ) : null}
          {withSources && item.sourceUrl ? (
            <p className="topic-answer-source text-xs leading-normal text-muted-foreground italic">
              {copy.sourcePrefix}{" "}
              <a
                className="text-primary underline underline-offset-2 not-italic"
                href={item.sourceUrl}
                target="_blank"
                rel="noreferrer"
              >
                {sourceLinkLabel(item.sourceLabel, item.sourceUrl)}
              </a>
            </p>
          ) : null}
        </article>
      ))}
    </div>
  );
}