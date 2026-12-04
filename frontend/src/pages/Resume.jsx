import { useState } from 'react';
import { ArrowDownToLine, ArrowUpRight, BookOpen, Check, FileText, Layers3, ScanText, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GuidanceHero } from '../components/GuidanceLayout';

const guides = [
  { title: 'Structure', heading: 'Build a clear first page', description: 'Lead with your education and one or two projects you can discuss in detail. Choose headings a person can scan in a few seconds.', tips: ['Place your name, email and relevant portfolio link at the top.', 'List your current qualification, institution and expected graduation date.', 'Give projects more space than a long list of interests.'], sampleTitle: 'Selected project', sample: 'Library search tool | JavaScript, SQL\nBuilt a search interface for a class library and tested it with 120 sample book records.' },
  { title: 'Project bullets', heading: 'Describe something you made', description: 'A class assignment, club role or personal project can show how you think. Write one bullet for your own contribution.', tips: ['Start with a concrete action, such as built, designed or analysed.', 'Name the tool or method and explain why you chose it.', 'Include a result you can verify. Use a number only if you measured it.'], sampleTitle: 'Example bullet', sample: 'Designed a mobile-friendly event calendar for the college coding club, helping members find sessions by topic and date.' },
  { title: 'ATS shortlisting', heading: 'Help an ATS read your resume', description: 'An applicant tracking system can extract your contact details, education and skills for recruiter review. Employers use different screening criteria, and a readable resume alone does not guarantee shortlisting.', tips: ['Use one column and familiar headings such as Education, Projects and Skills.', 'Keep important text out of images, headers and footers.', 'Include relevant skills you can explain, follow the requested file format and check that exported text copies in order.'], sampleTitle: 'Example layout', sample: 'EDUCATION\nDegree · Institution · Expected graduation\n\nPROJECTS\nProject name · Tools used\nOne or two lines describing your contribution.' },
  { title: 'Role keywords', heading: 'Connect your skills to a role', description: 'Read a career profile and look for skills you have actually practised. Show where you used each one.', tips: ['Use the same standard names for languages and tools as the role description.', 'Include a short example of how you applied a skill.', 'Leave out tools you could not explain in a conversation.'], sampleTitle: 'Skills in context', sample: 'SQL — wrote joins and aggregate queries to compare monthly library borrowing patterns in a coursework dataset.' }
];

const template = `[YOUR NAME]
[Email] | [City] | [Portfolio link]

EDUCATION
[Qualification], [Institution] | [Expected graduation]

PROJECTS
[Project title] | [Tools used]
[Describe what you made, your contribution and the result.]

SKILLS
[Skill] — [Where you applied it]

ACTIVITIES OR EXPERIENCE
[Activity or role], [Organisation] | [Dates]
[One sentence describing your contribution.]
`;

function downloadTemplate() {
  const url = URL.createObjectURL(new Blob([template], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'student-resume-template.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export default function Resume() {
  const [topic, setTopic] = useState(0);
  const guide = guides[topic];
  return <div className="guide-page container"><GuidanceHero name="Resume guidance" title="Write your first resume." kind="resume" description="Turn coursework, projects and everyday experience into a clear student resume."><button className="btn btn-primary" onClick={downloadTemplate}><ArrowDownToLine size={17}/>Download text template</button></GuidanceHero>
    <section className="guide-section"><h2>Resume guide</h2><div className="guide-topic-list" aria-label="Resume topics">{guides.map((item, index) => <button className={topic === index ? 'active' : ''} key={item.title} aria-pressed={topic === index} onClick={() => setTopic(index)}>{item.title}</button>)}</div>
      <div className="resume-layout"><article className="guide-panel resume-advice"><span className="guide-icon"><ScanText/></span><h2>{guide.heading}</h2><p>{guide.description}</p><ul className="guide-checklist">{guide.tips.map(line => <li key={line}><Check size={17}/>{line}</li>)}</ul></article>
      <aside className="resume-example"><div className="resume-paper"><FileText size={22}/><p className="guide-meta">Writing example</p><h3>{guide.sampleTitle}</h3><p>{guide.sample}</p><div className="paper-line"/><div className="paper-line short"/></div></aside></div>
    </section>
    <section className="guide-section" aria-labelledby="overleaf-heading"><h2 id="overleaf-heading">Build your resume in Overleaf</h2>
      <article className="guide-panel resume-advice"><p>Overleaf is an online LaTeX editor. Use the single-column starter to create a PDF with selectable text.</p>
        <ol className="resume-steps">
          <li>Download the LaTeX starter. In Overleaf, create a blank project and replace the contents of <code>main.tex</code> with the starter.</li>
          <li>Replace the sample text with your own details, leave the compiler set to pdfLaTeX, and select Recompile.</li>
          <li>Download the PDF. Copy its text into a plain-text editor and check that headings, dates and contact details appear in order.</li>
        </ol>
        <div className="resume-actions"><a className="btn btn-primary" href="/student-resume.tex" download><ArrowDownToLine size={17}/>Download LaTeX starter</a><a className="btn" href="https://www.overleaf.com/learn/latex/Learn_LaTeX_in_30_minutes" target="_blank" rel="noopener noreferrer">Overleaf LaTeX guide <ArrowUpRight size={16}/></a></div>
      </article>
    </section>
    <section className="guide-section"><h2>Build on your resume</h2><div className="guide-shortcut-grid">{[[Layers3, 'Explore career roles', 'See which skills a role calls for.', '/roles'], [BookOpen, 'Find learning resources', 'Choose a skill to practise.', '/resources'], [Sparkles, 'Ask the career assistant', 'Explore a role that interests you.', '/assistant']].map(([Icon, title, description, url]) => <Link className="guide-shortcut" to={url} key={url}><span className="guide-icon small"><Icon/></span><div><h3>{title}</h3><p>{description}</p></div><ArrowUpRight size={17}/></Link>)}</div></section>
  </div>;
}
