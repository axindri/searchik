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
    <ul className="topic-answer-list flex flex-col gap-4">
      {parsed.items.map((item, index) => (
        <li
          key={`${index}-${item.fact.slice(0, 24)}`}
          className={`topic-answer-item text-sm${item.date ? "" : " topic-answer-item--no-date"}`}
        >
          <span className="topic-answer-marker text-muted-foreground" aria-hidden>
            •
          </span>
          <div className="topic-answer-body-col min-w-0">
            {item.date ? (
              <span className="topic-answer-date text-xs text-muted-foreground tabular-nums">
                {item.date}
              </span>
            ) : null}
            {item.fact ? (
              <InlineMd text={item.fact} className="topic-answer-fact leading-relaxed" />
            ) : null}
            {item.conclusion ? (
              <p className="topic-answer-conclusion text-sm leading-normal text-muted-foreground">
                <span className="sr-only">{copy.conclusionPrefix}</span>
                {copy.conclusionPrefix} {item.conclusion}
              </p>
            ) : null}
            {withSources && item.sourceUrl ? (
              <p className="topic-answer-source text-xs leading-normal text-muted-foreground">
                {copy.sourcePrefix}{" "}
                <a
                  className="text-primary underline underline-offset-2"
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {sourceLinkLabel(item.sourceLabel, item.sourceUrl)}
                </a>
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}