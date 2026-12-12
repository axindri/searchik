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
    <ul className="topic-answer-list flex flex-col gap-3">
      {parsed.items.map((item, index) => (
        <li key={`${index}-${item.fact.slice(0, 24)}`} className="topic-answer-item text-sm">
          {item.fact ? <InlineMd text={item.fact} className="topic-answer-fact" /> : null}
          {item.conclusion ? (
            <em className="topic-answer-conclusion text-muted-foreground">
              {copy.conclusionPrefix} {item.conclusion}
            </em>
          ) : null}
          {withSources && item.sourceUrl ? (
            <em className="topic-answer-source text-muted-foreground">
              {copy.sourcePrefix}{" "}
              <a
                className="text-primary underline underline-offset-2"
                href={item.sourceUrl}
                target="_blank"
                rel="noreferrer"
              >
                {sourceLinkLabel(item.sourceLabel, item.sourceUrl)}
              </a>
            </em>
          ) : null}
          {item.date ? (
            <span className="topic-answer-date text-xs text-muted-foreground">{item.date}</span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}