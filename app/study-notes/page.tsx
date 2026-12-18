import type { Metadata } from "next";
import { studyTopics } from "./topics";

export const metadata: Metadata = { title: "Study Notes | CircuitBench" };

export default function StudyNotes() {
  return (
    <main className="shell study-page">
      <header className="study-hero">
        <div className="eyebrow"><span className="index">ELE2111</span> NETWORK THEORY</div>
        <h1>Study notes</h1>
        <p>Detailed explanations, typeset equations, original lecture diagrams and step-by-step worked examples from your JSS course materials.</p>
        <div className="preview-buttons"><a href="/study-notes/course">Course notebook →</a><a href="/course-materials">Download original materials →</a></div>
        <p className="jss-index-meta">10 topic guides · 20 additional worked examples · 20 self-check questions</p>
      </header>
      <ul className="study-cards">
        {studyTopics.map((topic, i) => (
          <li key={topic.id}>
            <a href={`/study-notes/${topic.id}`}>
              <span className="micro">{String(i + 1).padStart(2,"0")} / {topic.category}</span>
              <h2>{topic.title}</h2>
              <p>{topic.summary}</p>
              <span className="study-card-action">Read notes →</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
