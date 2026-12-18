import content from './jss-content.json';
import Equation from '../equation';

type TopicKey = keyof typeof content;
const sourceNames: Record<string,string> = {networks:'JSS · Network theory',frequency:'JSS · Frequency response',laplace:'JSS · Laplace transforms',damping:'JSS · Damping',fourier:'JSS · Fourier analysis',coupling:'Magnetic coupling companion'};
function Source({doc,page}:{doc:string;page:number}){return <a className="jss-source" href={`/course/${doc}.pdf#page=${page}`} target="_blank" rel="noreferrer">{sourceNames[doc]} · PDF p. {page} ↗</a>}
export default function JssNotes({topic}:{topic:TopicKey}) {
  const item=content[topic];
  return <section className="jss-notes" id={`jss-${topic}`} aria-label="Expanded lecture notes">
    <header className="jss-heading"><p className="eyebrow">READ · DERIVE · CHECK</p><h2>Inside the lecture material</h2><p>Expanded explanations and independently worked solutions. Original lecture figures retain their page references. Companion examples are labelled separately from questions in the documents.</p>
      <nav className="preview-buttons" aria-label="Jump through expanded notes"><a href={`#${topic}-equations`}>Notes & equations</a><a href={`#${topic}-figures`}>Lecture pictures</a><a href={`#${topic}-worked`}>Worked examples</a><a href={`#${topic}-practice`}>Test yourself</a></nav>
    </header>
    <section id={`${topic}-equations`} className="jss-section"><h2>Understand the equations</h2>{item.units.map((u,i)=><article className="jss-lesson" key={u.title}><span className="micro">LESSON {String(i+1).padStart(2,'0')}</span><h3>{u.title}</h3><p>{u.body}</p><Equation tex={u.tex}/><Source doc={u.doc} page={u.page}/></article>)}</section>
    <section id={`${topic}-figures`} className="jss-section"><h2>Pictures from your lecture documents</h2><p>Click a picture for the full-resolution page. Page references below count from the first page of the PDF, which may differ from the printed slide number.</p><div className="jss-figures">{item.figures.map(f=><figure key={`${f.doc}-${f.page}`}><a href={`/course/${f.doc}-${f.page}.png`} target="_blank" rel="noreferrer" aria-label={`Enlarge ${sourceNames[f.doc]} PDF page ${f.page}`}><img src={`/course/${f.doc}-${f.page}.png`} alt={f.caption} loading="lazy" width="1200" height="900"/></a><figcaption>{f.caption}<br/><Source doc={f.doc} page={f.page}/></figcaption></figure>)}</div></section>
    <section id={`${topic}-worked`} className="jss-section"><h2>Work through the examples</h2>{item.examples.map((e,i)=><article className="jss-example" key={e.title}><div className="micro">EXAMPLE {i+1} · {e.kind}</div><h3>{e.title}</h3><p className="jss-problem">{e.statement}</p><Source doc={e.doc} page={e.page}/><ol className="study-steps">{e.steps.map(step=><li key={step}>{step}</li>)}</ol><Equation tex={e.tex}/><p className="answer-box">[{e.answer}]</p></article>)}</section>
    <section id={`${topic}-practice`} className="jss-section"><h2>Check your understanding</h2>{item.questions.map((q,i)=><article className="tool-panel" key={q.question}><h3>{i+1}. {q.question}</h3><details><summary>Reveal answer and reasoning</summary><p className="answer-box">[{q.answer}]</p></details></article>)}<div className="preview-buttons"><a href={item.lab}>Explore the related workbench →</a><a href="/course-materials">Open or download the source PDFs →</a></div></section>
  </section>
}
