import type { ReactNode } from "react";
import { studyTopics } from "./topics";
import JssNotes from "./jss-notes";

export default function NotePage({ topicId, children }: {
  topicId: (typeof studyTopics)[number]["id"];
  children: ReactNode;
}) {
  const topic = studyTopics.find(item => item.id === topicId)!;
  return (
    <main className="shell study-page">
      <header className="study-hero">
        <a className="study-back" href="/study-notes">← All study notes</a>
        <div className="eyebrow"><span className="index">ELE2111</span> {topic.category}</div>
        <h1>{topic.title}</h1>
        <p>{topic.summary}</p>
        {topicId !== "course" && <div className="preview-buttons"><a href={`#jss-${topicId}`}>Expanded JSS notes ↓</a><a href={`#${topicId}-figures`}>Lecture pictures ↓</a><a href={`#${topicId}-worked`}>Worked examples ↓</a></div>}
      </header>
      <div className="study-body">
        {children}
        {topicId !== "course" && <JssNotes topic={topicId} />}
        <nav className="study-related" aria-label="Related study notes">
          {studyTopics.filter(item => item.id !== topicId).map(item => (
            <a key={item.id} href={`/study-notes/${item.id}`}>{item.title} →</a>
          ))}
          <a href="/#bode">Open the Bode analyzer →</a>
        </nav>
      </div>
    </main>
  );
}
