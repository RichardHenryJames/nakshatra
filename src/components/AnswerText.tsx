import type { ReactNode } from 'react';

// AI answers mark headings and dates with **bold** and list items with "• "; nothing else is interpreted.
const inline = (text: string) => text.split(/\*\*(.+?)\*\*/g)
  .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part.replaceAll('**', '')));

/** An answer's lines as paragraphs, section headings and lists, with a bold first line as the headline. */
export function AnswerText({ lines }: { lines: string[] }) {
  const blocks: ReactNode[] = [];
  let items: string[] = [];
  const list = () => {
    if (!items.length) return;
    blocks.push(<ul key={blocks.length}>{items.map((item, i) => <li key={i}>{inline(item)}</li>)}</ul>);
    items = [];
  };
  lines.map((line) => line.trim()).forEach((line, i) => {
    if (line.startsWith('• ')) {
      items.push(line.slice(2));
      return;
    }
    list();
    const heading = /^\*\*([^*]+)\*\*[:।]?$/.exec(line)?.[1];
    if (heading && i === 0) blocks.push(<p key={blocks.length} className="answer-lead">{heading}</p>);
    else if (heading) blocks.push(<h3 key={blocks.length} className="answer-section">{heading}</h3>);
    else blocks.push(<p key={blocks.length}>{inline(line)}</p>);
  });
  list();
  return <>{blocks}</>;
}
