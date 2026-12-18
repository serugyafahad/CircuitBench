import materials from './materials.json';

export default function MaterialList() {
  return <div className="materials-grid">{materials.map(material => <article className="material-card" key={material.slug}>
    <div className="material-meta"><span>{material.course}</span><span>PDF · {material.pages} pages</span></div>
    <h3>{material.title}</h3>
    <p className="material-filename">{material.filename}</p>
    <p className="material-size">{(material.bytes / 1024 / 1024).toFixed(2)} MB · Original course document</p>
    <div className="material-actions">
      <a href={`/course/${material.slug}.pdf`} target="_blank" rel="noopener noreferrer" aria-label={`Open ${material.title} PDF in a new tab`}>Open PDF ↗</a>
      <a className="material-download" href={`/course/${material.slug}.pdf`} download={material.filename} aria-label={`Download ${material.title} PDF`}>Download PDF ↓</a>
    </div>
  </article>)}</div>;
}
