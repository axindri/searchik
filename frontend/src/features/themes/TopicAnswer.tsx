import { Text } from "@telegram-apps/telegram-ui";
import { InlineMd } from "../../components/InlineMd";
import { copy } from "../../copy";
import { parseSnapshot } from "../../lib/snapshot";
import { sourceLinkLabel } from "../../lib/sourceLink";

type Props = {
  text: string;
  withSources?: boolean;
};

export function TopicAnswer({ text, withSources = false }: Props) {
  const parsed = parseSnapshot(text);

  if (parsed.plain !== null) {
    return <Text className="topic-answer-body">{parsed.plain}</Text>;
  }

  return (
    <div className="topic-answer-parsed">
      <ul className="topic-answer-list">
        {parsed.items.map((item, index) => (
          <li key={`${index}-${item.fact.slice(0, 24)}`} className="topic-answer-item">
            {item.fact ? <InlineMd text={item.fact} className="topic-answer-fact" /> : null}
            {item.conclusion ? (
              <em className="topic-answer-conclusion">
                {copy.conclusionPrefix} {item.conclusion}
              </em>
            ) : null}
            {withSources && item.sourceUrl ? (
              <em className="topic-answer-source">
                {copy.sourcePrefix}{" "}
                <a
                  className="topic-source-link"
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {sourceLinkLabel(item.sourceLabel, item.sourceUrl)}
                </a>
              </em>
            ) : null}
            {item.date ? <span className="topic-answer-date">{item.date}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
