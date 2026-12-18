import katex from 'katex';
export default function Equation({tex}:{tex:string}){return <div className="course-equation" dangerouslySetInnerHTML={{__html:katex.renderToString(tex,{throwOnError:false,output:'mathml',displayMode:true})}}/>}
