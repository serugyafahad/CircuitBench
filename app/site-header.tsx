import { studyTopics } from "./study-notes/topics";

export default function SiteHeader() {
  return (
    <header className="top">
      <div className="shell top-inner">
        <a className="brand" href="/" aria-label="CircuitBench home">
          <span><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M1 16h7l4-8 6 16 4-8h9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/></svg></span>
          CircuitBench<span className="brand-dot">.</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="/circuit-lab">Circuit lab</a><a href="/rlc-lab">RLC simulator</a>
          <a href="/#bode">Bode analyzer</a><a href="/transforms">Transforms</a><a href="/convolution">Convolution</a>
          <a href="/practice">Practice</a><a href="/multisim">Multisim</a>
          <details className="study-menu">
            <summary>Study notes <span aria-hidden="true">⌄</span></summary>
            <ul>
              {studyTopics.map(topic => <li key={topic.id}><a href={`/study-notes/${topic.id}`}>{topic.title}</a></li>)}
              <li className="study-all"><a href="/study-notes">All study notes <span aria-hidden="true">→</span></a></li>
            </ul>
          </details>
          <a href="/course-materials">Course materials</a>
        </nav>
        <span className="edition"><i/> KAMPALA, UG</span>
      </div>
    </header>
  );
}
