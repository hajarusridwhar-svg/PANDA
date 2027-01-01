import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { courses, resources } from './data.js';
import './style.css';
import { Analytics } from '@vercel/analytics/react';

const readProgress = () => {
  try { return JSON.parse(localStorage.getItem('panda-progress') || '{}'); }
  catch { return {}; }
};

function App() {
  const [page, setPage] = useState('home');
  const [selectedCourse, setSelectedCourse] = useState('python');
  const [selectedDay, setSelectedDay] = useState(1);
  const [progress, setProgress] = useState(readProgress);
  const [resourceQuery, setResourceQuery] = useState('');
  const [resourceFilter, setResourceFilter] = useState('All');
  const [claimedResources, setClaimedResources] = useState(() => { try { return JSON.parse(localStorage.getItem('panda-claimed-resources') || '[]'); } catch { return []; } });
  const [dark, setDark] = useState(() => localStorage.getItem('panda-theme') !== 'light');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState('');
  const [floatingMenu, setFloatingMenu] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [coursesFolderOpen, setCoursesFolderOpen] = useState(false);
  const [resourcesFolderOpen, setResourcesFolderOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { localStorage.setItem('panda-theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => {
    if (!selectedProject) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = event => { if (event.key === 'Escape') setSelectedProject(null); };
    window.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown); };
  }, [selectedProject]);
  useEffect(() => { let last = false; let frame = 0; const onScroll = () => { if (frame) return; frame = window.requestAnimationFrame(() => { frame = 0; const next = window.scrollY > 42; if (next !== last) { last = next; setScrolled(next); } }); }; window.addEventListener('scroll', onScroll, {passive:true}); onScroll(); return () => { window.removeEventListener('scroll', onScroll); if (frame) window.cancelAnimationFrame(frame); }; }, []);
  useEffect(() => { localStorage.setItem('panda-progress', JSON.stringify(progress)); }, [progress]);
  useEffect(() => { localStorage.setItem('panda-claimed-resources', JSON.stringify(claimedResources)); }, [claimedResources]);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2400);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (page !== 'home') return;
    const nodes = document.querySelectorAll('.reveal-on-scroll');
    if (!('IntersectionObserver' in window)) { nodes.forEach(node => node.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { threshold: 0.16 });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [page]);

  const course = courses.find(item => item.id === selectedCourse) || courses[0];
  const allDays = useMemo(() => course.phases.flatMap((phase, phaseIndex) => phase.days.map((day, index) => ({...day, phaseName:phase.name, phaseIndex, dayNumber:0}))).map((day,index)=>({...day,dayNumber:index+1})), [course]);
  const lesson = allDays.find(day => day.dayNumber === selectedDay) || allDays[0];
  const completed = progress[course.id] || [];
  const totalCompleted = Object.values(progress).reduce((sum, values) => sum + values.length, 0);
  const totalLessons = courses.reduce((sum, item) => sum + item.duration, 0);
  const courseProgress = Math.round((completed.length / course.duration) * 100);

  function goCourse(id) {
    setSelectedCourse(id);
    setSelectedDay(1);
    setPage('course');
    setMobileMenu(false);
    setFloatingMenu(false);
    setHelpOpen(false);
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function navigate(target) {
    setPage(target);
    setMobileMenu(false);
    setFloatingMenu(false);
    setHelpOpen(false);
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function openLesson(dayNo) { setSelectedDay(dayNo); setPage('lesson'); setMobileMenu(false); window.scrollTo({top:0,behavior:'smooth'}); }
  function toggleClaimed(id) { setClaimedResources(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]); }

  function toggleComplete() {
    const current = progress[course.id] || [];
    const next = current.includes(selectedDay) ? current.filter(day => day !== selectedDay) : [...current, selectedDay];
    setProgress({...progress, [course.id]:next});
    setToast(current.includes(selectedDay) ? 'Lesson marked incomplete' : 'Lesson completed! Great work.');
  }
  function nextLesson() { setSelectedDay(value => Math.min(course.duration, value + 1)); window.scrollTo({top:0,behavior:'smooth'}); }
  function previousLesson() { setSelectedDay(value => Math.max(1, value - 1)); window.scrollTo({top:0,behavior:'smooth'}); }

  return <div className={dark ? 'app dark' : 'app light'}>
    <header className={scrolled ? "topbar is-scrolled" : "topbar"}>
      <button className="brand" onClick={() => navigate('home')} aria-label="PANDA home"><span className="mascot">🐼</span><span><b>PANDA</b><small>LEARN. BUILD. GROW.</small></span></button>
      <button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation">☰</button>
      <nav className={mobileMenu ? 'nav open' : 'nav'}>
        {['home','courses','resources','projects','opportunities','blog','about'].map(item=><button key={item} className={page===item?'nav-link active':'nav-link'} onClick={()=>navigate(item)}>{item[0].toUpperCase()+item.slice(1)}</button>)}
      </nav>
      <div className="top-actions"><button className="theme-toggle" onClick={()=>setDark(!dark)} title="Toggle theme">{dark?'☀':'☾'}</button><button className="btn btn-small btn-primary" onClick={()=>navigate('courses')}>Start learning <span>↗</span></button></div>
    </header>

    {page==='home' && <main className="home-reference">
      <section className="reference-hero wrap">
        <div className="hero-topline"><span>SQL</span><span>PYTHON</span><span>GIT</span><span>WEB</span></div>
        <div className="reference-hero-grid">
          <div className="reference-hero-copy">
            <div className="eyebrow hero-eyebrow"><span className="pulse"></span> A TELUGU-FIRST ENGINEERING COMMUNITY</div>
            <h1 className="kinetic-title"><span className="word-reveal w1">Learn</span> <span className="word-reveal w2">engineering</span><br/><span className="word-reveal w3">in</span> <em className="word-reveal w4">Telugu.</em></h1>
            <p className="reference-lede">The first Telugu-first learning space for aspiring developers. Learn industry skills, build real projects, and grow from zero — one day at a time.</p>
            <div className="hero-actions"><button className="btn btn-primary" onClick={()=>navigate('courses')}>Explore courses <span>↗</span></button><button className="btn btn-ghost" onClick={()=>navigate('projects')}>See what you can build</button></div>
            <div className="scroll-cue"><span className="scroll-line"></span><span>SCROLL TO EXPLORE</span></div>
          </div>
          <div className="hero-side-stage">
            <div className="hero-side-orbit orbit-a"></div><div className="hero-side-orbit orbit-b"></div>
            <div className="hero-terminal">
              <div className="terminal-bar"><span>● ● ●</span><b>your-next-step.py</b><span>LIVE</span></div>
              <pre><i>01</i> <span>learn</span>(<b>"Python"</b>)<br/><i>02</i> <span>practice</span>(<b>daily=True</b>)<br/><i>03</i> <span>build</span>(<b>real_projects</b>)<br/><i>04</i> <span>grow</span>(<b>your_career</b>)</pre>
              <div className="terminal-foot"><span className="live-dot"></span> YOUR JOURNEY STARTS HERE</div>
            </div>
            <div className="hero-float hero-float-one"><b>🐼</b><span>PANDA COMMUNITY</span></div>
            <div className="hero-float hero-float-two"><strong>95</strong><span>guided learning days</span></div>
            <div className="hero-float hero-float-three"><strong>16</strong><span>student resources</span></div>
            <div className="hero-vertical-label">LEARN <span>·</span> BUILD <span>·</span> GROW</div>
          </div>
        </div>
      </section>

      <section className="reference-stats wrap"><div><strong>95</strong><span>guided learning days</span></div><div><strong>4</strong><span>industry skill tracks</span></div><div><strong>16</strong><span>student resources</span></div><div><strong>100%</strong><span>free to get started</span></div></section>

      <section className="reference-courses wrap" id="home-courses"><div className="reference-section-head"><div><div className="eyebrow">THE SKILLS COMPANIES HIRE FOR</div><h2>Learn skills.<br/><span>Build your future.</span></h2></div><p>Start with the fundamentals, practice every day, and turn what you learn into projects you can show.</p></div>
        <div className="course-filter-pills"><span className="active">Popular</span><span>Courses</span><span>Projects</span><span>Data</span><span>Web</span><span>Career</span></div>
        <div className="course-grid">{['sql','advanced-sql','python','git'].map(id=>{const item=courses.find(c=>c.id===id);return item?<CourseCard key={item.id} item={item} progress={progress[item.id]?.length||0} onClick={()=>goCourse(item.id)}/>:null})}<PlannedCourseCard /></div>
      </section>

      <section className="journey-section" id="learning-journey"><div className="wrap"><div className="journey-heading"><div className="eyebrow">THE PANDA LEARNING JOURNEY</div><h2>Learn the job<br/><span>by doing it.</span></h2><p>Not just videos or notes. A practical path that takes you from first concept to a portfolio you can be proud of.</p></div>
        <div className="journey-timeline">
          <div className="journey-progress-line"><span></span></div>
          <article className="journey-row reveal-on-scroll"><div className="journey-copy"><div className="journey-number">01</div><h3>Learn it in Telugu.</h3><p>Daily lessons in simple Tenglish — real examples from colleges, apps and everyday life. No confusing jargon, no skipped foundations.</p><button className="text-link" onClick={()=>goCourse('sql')}>Explore a lesson ↗</button></div><div className="journey-visual lesson-preview"><div className="preview-top"><span>🐼 PANDA · 30 DAYS OF SQL</span><span>YOUR PROGRESS</span></div><div className="preview-progress"><i style={{width:'38%'}}/></div><div className="preview-columns"><div className="preview-days"><b>LESSONS</b><span>01 Introduction to Databases</span><span>02 DDL Basics</span><span className="selected">03 Table Modifications</span><span>04 Relational Constraints</span><span>05 INSERT & UPDATE</span></div><div className="preview-lesson"><small>DAY 03</small><h4>Table Modifications</h4><p>Table create chesaka structure change cheyali ante ALTER TABLE use chestham.</p><pre>ALTER TABLE students<br/>ADD email VARCHAR(100);</pre><span className="preview-tip">TIP · ALTER chese mundu backup teesukondi!</span></div></div></div></article>
          <article className="journey-row reverse reveal-on-scroll"><div className="journey-copy"><div className="journey-number">02</div><h3>Practice every single day.</h3><p>Every lesson ends with runnable examples, output checks and homework. Type the code, change values and understand what happens.</p><button className="text-link" onClick={()=>goCourse('python')}>Start practicing ↗</button></div><div className="journey-visual practice-preview"><div className="preview-top"><span>day09_homework.sql</span><span>RUNNABLE EXAMPLE</span></div><div className="practice-code"><span>1</span> SELECT branch, COUNT(*) AS total<br/><span>2</span> FROM students<br/><span>3</span> GROUP BY branch<br/><span>4</span> ORDER BY total DESC;</div><div className="practice-result"><div><b>RESULT · 3 ROWS</b><span>✓ Query executed successfully</span></div><table><tbody><tr><th>branch</th><th>total</th></tr><tr><td>CSE</td><td>128</td></tr><tr><td>ECE</td><td>96</td></tr><tr><td>MECH</td><td>74</td></tr></tbody></table></div></div></article>
          <article className="journey-row reveal-on-scroll"><div className="journey-copy"><div className="journey-number">03</div><h3>Build real projects.</h3><p>Ship useful features, not throwaway assignments. Apply your new skills to practical projects that belong in your GitHub portfolio.</p><button className="text-link" onClick={()=>navigate('projects')}>Explore projects ↗</button></div><div className="journey-visual project-preview"><div className="repo-head"><b>🐼 panda / student-project</b><span>★ 128</span></div><div className="repo-commit">feat: add Telugu search for glossary terms <small>#142</small></div><div className="repo-files"><span>▸ src/search/index.ts <b>+48 −6</b></span><span>▸ src/data/glossary.json <b>+212 −0</b></span><span>▸ tests/search.test.ts <b>+35 −0</b></span></div><div className="checks"><span>✓ Lint passed</span><span>✓ Unit tests passed</span><span>✓ Preview deploy passed</span></div></div></article>
          <article className="journey-row reverse reveal-on-scroll"><div className="journey-copy"><div className="journey-number">04</div><h3>Get your code reviewed.</h3><p>Learn to explain your decisions, improve your code and respond to feedback — the same habits used by professional engineering teams.</p><button className="text-link" onClick={()=>navigate('opportunities')}>Find communities ↗</button></div><div className="journey-visual review-preview"><div className="review-diff"><span>42</span><del>const results = terms.filter(t =&gt; t.en == query)</del><br/><span>42</span><ins>const results = index.search(normalize(query))</ins></div><div className="review-comment"><div className="review-avatar">SR</div><div><b>Sai R. · Maintainer</b><p>Nice! Index vadadam valla search chala fast ayindi. Oka test case add cheyandi for empty query.</p></div></div><div className="review-status">✓ Approved and merged into main</div></div></article>
          <article className="journey-row reveal-on-scroll"><div className="journey-copy"><div className="journey-number">05</div><h3>Build your portfolio.</h3><p>Finished courses and projects become proof of skill. Present your work, contributions and strengths in one clean profile.</p><button className="text-link" onClick={()=>navigate('about')}>About PANDA ↗</button></div><div className="journey-visual portfolio-preview"><div className="portfolio-top"><div className="portfolio-avatar">YN</div><div><b>Your Name</b><span>Backend Developer · SQL · Python</span><small>Open to opportunities</small></div></div><div className="portfolio-tabs"><span>Projects</span><span>Skills</span><span>Contributions</span><span>Certificates</span></div><div className="portfolio-bottom"><b>Courses completed and open-source contributions</b><div><i style={{width:'78%'}}/></div><small>Learning progress · Keep growing</small></div></div></article>
        </div>
      </div></section>

      <section className="sticky-stack-section wrap" aria-label="PANDA learning pillars">
        <div className="stack-heading"><div className="eyebrow">THE PANDA METHOD</div><h2>One step at a time.<br/><span>Big things follow.</span></h2><p>Scroll to move through the four parts of your learning journey.</p></div>
        <div className="sticky-stack">
          <article className="stack-card stack-learn"><span className="stack-index">01 / LEARN</span><div className="stack-glyph">✳</div><h3>Learn with clarity.</h3><p>Build strong foundations through structured, beginner-friendly lessons in Tenglish.</p><span className="stack-foot">CONCEPTS → CONFIDENCE</span></article>
          <article className="stack-card stack-build"><span className="stack-index">02 / BUILD</span><div className="stack-glyph">⌘</div><h3>Turn ideas into projects.</h3><p>Practice what you learn with hands-on tasks and portfolio-ready projects.</p><span className="stack-foot">CODE → CREATION</span></article>
          <article className="stack-card stack-grow"><span className="stack-index">03 / GROW</span><div className="stack-glyph">↗</div><h3>Make progress visible.</h3><p>Track your learning, explore resources and keep improving every day.</p><span className="stack-foot">PRACTICE → PROGRESS</span></article>
          <article className="stack-card stack-earn"><span className="stack-index">04 / EARN</span><div className="stack-glyph">✦</div><h3>Get ready for what’s next.</h3><p>Build proof of skill and discover internships, communities and opportunities.</p><span className="stack-foot">SKILLS → OPPORTUNITY</span></article>
        </div>
      </section>
      <section className="studio-showcase wrap">
        <div className="reference-section-head"><div><div className="eyebrow">EXPLORE THE ECOSYSTEM</div><h2>Made to help you<br/><span>move forward.</span></h2></div><p>Everything you need to learn, experiment and grow — gathered in one place.</p></div>
        <div className="bento-gallery"><article className="bento-tile bento-wide"><div className="bento-art art-code"><span>01 — LEARNING</span><b>SELECT *<br/>FROM your_future;</b><i>▶ RUN QUERY</i></div><div><small>STRUCTURED PATHS</small><h3>Learn with direction.</h3><p>Day-wise courses that make the next step obvious.</p></div></article><article className="bento-tile"><div className="bento-art art-orbit"><span>02 — PRACTICE</span><b>BUILD<br/>SOMETHING.</b><i>✳</i></div><div><small>HANDS-ON PROJECTS</small><h3>Make it real.</h3><p>Practice beyond the classroom.</p></div></article><article className="bento-tile"><div className="bento-art art-resource"><span>03 — DISCOVER</span><b>16+</b><i>FREE RESOURCES</i></div><div><small>STUDENT TOOLKIT</small><h3>Find useful tools.</h3><p>Explore resources and opportunities.</p></div></article></div>
        <div className="service-row"><div><span>01</span><b>Learn</b><small>Clear, guided lessons</small></div><div><span>02</span><b>Practice</b><small>Tasks that build confidence</small></div><div><span>03</span><b>Build</b><small>Projects worth sharing</small></div><div><span>04</span><b>Grow</b><small>Progress with purpose</small></div></div>
      </section>
      <section className="reference-bottom wrap"><div><div className="eyebrow">BUILT FOR TELUGU ENGINEERS</div><h2>Start free.<br/><span>Stay curious.</span></h2><p>Begin with SQL, add Python and Git, then build projects that show what you can do.</p><button className="btn btn-primary" onClick={()=>navigate('courses')}>Start learning ↗</button></div><div className="tech-cloud"><span>SQL</span><span>Python</span><span>Git</span><span>React</span><span>Next.js</span><span>Linux</span><span>JavaScript</span><span>Data</span></div></section>
    </main>}

    {page==='courses' && <main className="wrap page-main"><PageIntro eyebrow="THE COURSE LIBRARY" title="Choose your next skill." text="Structured paths with day-wise lessons, hands-on tasks and progress tracking."/><FolderPanel title="Courses" subtitle="Your learning collection" count={`${courses.length + 1} learning paths`} open={coursesFolderOpen} onToggle={()=>setCoursesFolderOpen(v=>!v)}><div className="course-grid folder-card-grid">{courses.map(item=><CourseCard key={item.id} item={item} progress={progress[item.id]?.length||0} onClick={()=>goCourse(item.id)}/>) }<PlannedCourseCard /></div></FolderPanel></main>}

    {page==='course' && <main className="wrap page-main course-overview-page"><button className="back-link" onClick={()=>navigate('courses')}>← All courses</button><div className="course-header"><div><div className="eyebrow">{course.level.toUpperCase()} · {course.duration} DAYS · {course.level==='Beginner'?'25–35 HOURS':'PRACTICAL TRACK'}</div><h1>{course.name}</h1><p>{course.description}</p><div className="course-overview-meta"><span>◷ {course.duration} days</span><span>◎ Beginner friendly</span><span>✦ Tenglish lessons</span></div><button className="btn btn-primary" onClick={()=>openLesson(1)}>Start Day 1 <span>→</span></button></div><div className="course-progress-card"><div className="progress-top"><span>Your progress</span><b>{courseProgress}%</b></div><div className="progress-track"><i style={{width:`${courseProgress}%`}}/></div><small>{completed.length} of {course.duration} lessons completed</small></div></div>
      <div className="course-overview-layout"><div className="course-phase-list">{course.phases.map((phase,pIndex)=>{const phaseStart=course.phases.slice(0,pIndex).reduce((sum,p)=>sum+p.days.length,0);return <section className="overview-phase" key={phase.name}><div className="overview-phase-head"><div><span>PHASE {String(pIndex+1).padStart(2,'0')}</span><h2>{phase.name.replace(/^Phase\s*\d+\s*[·—-]?\s*/i,'')}</h2></div><small>{phase.days.length} lessons</small></div><div className="overview-day-grid">{phase.days.map((day,index)=>{const dayNo=phaseStart+index+1;return <button className="overview-day" key={day.title} onClick={()=>openLesson(dayNo)}><span className={completed.includes(dayNo)?'overview-day-num done':'overview-day-num'}>{completed.includes(dayNo)?'✓':String(dayNo).padStart(2,'0')}</span><span><b>Day {dayNo}</b><small>{day.title}</small></span><i>↗</i></button>})}</div></section>})}</div><aside className="course-start-aside"><div className="aside-panda">🐼</div><h3>Before you start</h3><p>Each day follows a simple cycle: concept explanation → real-life example → code → practice task → quick check.</p><ul><li>Type every example yourself.</li><li>Try the task before opening the sample approach.</li><li>Mark the lesson complete when you finish.</li></ul><div className="aside-resource"><b>Need a practice environment?</b><span>Use the official tools linked inside the lessons.</span></div></aside></div></main>}

    {page==='lesson' && <main className="wrap page-main"><button className="back-link" onClick={()=>navigate('course')}>← Course overview</button><div className="course-header lesson-course-header"><div><div className="eyebrow">{course.name.toUpperCase()} · {course.duration} DAYS</div><h1>{course.name}</h1><p>{course.description}</p></div><div className="course-progress-card"><div className="progress-top"><span>Your progress</span><b>{courseProgress}%</b></div><div className="progress-track"><i style={{width:`${courseProgress}%`}}/></div><small>{completed.length} of {course.duration} lessons completed</small></div></div>
      <div className="learning-layout"><aside className="syllabus"><div className="syllabus-title"><b>Days</b><span>Your progress {completed.length}/{course.duration}</span></div>{course.phases.map((phase,pIndex)=><div className="phase" key={phase.name}><div className="phase-name">{phase.name}</div>{phase.days.map((item,index)=>{const dayNo=course.phases.slice(0,pIndex).reduce((sum,p)=>sum+p.days.length,0)+index+1;return <button key={item.title} className={selectedDay===dayNo?'day-item selected':'day-item'} onClick={()=>openLesson(dayNo)}><span className={completed.includes(dayNo)?'day-check done':'day-check'}>{completed.includes(dayNo)?'✓':String(dayNo).padStart(2,'0')}</span><span>{item.title}</span></button>})}</div>)}</aside>
      <article className="lesson"><div className="lesson-meta"><span>{lesson.phaseName}</span><span>DAY {selectedDay} OF {course.duration}</span></div><h2>{lesson.title}</h2><div className="lesson-body"><h3>Concept explained</h3><p>{lesson.explain}</p><div className="tip-box"><b>Remember</b><span>Concept ni chadivina tarvatha code ni own ga type chesi run cheyyi. Copy-paste matrame kakunda output predict cheyyadaniki try cheyyi.</span></div><h3>Example</h3><div className="code-block"><div className="code-head"><span>Example · {course.short}</span><button onClick={()=>{navigator.clipboard?.writeText(lesson.code);setToast('Code copied');}}>Copy code</button></div><pre>{lesson.code}</pre></div><h3>Your practice task</h3><div className="task-card"><div className="task-icon">✦</div><div><b>Try it yourself</b><p>{lesson.task}</p></div></div><details className="solution"><summary>Show a sample approach</summary><p>{lesson.answer}</p></details><div className="quiz-card"><div className="quiz-label">QUICK KNOWLEDGE CHECK</div><b>{lesson.quiz}</b><p>Answer this in your notes before moving to the next lesson.</p></div></div><div className="lesson-footer"><button className="btn btn-ghost" onClick={previousLesson} disabled={selectedDay===1}>← Previous</button><button className={completed.includes(selectedDay)?'btn btn-complete':'btn btn-primary'} onClick={toggleComplete}>{completed.includes(selectedDay)?'✓ Completed':'Mark as complete'}</button><button className="btn btn-primary" onClick={nextLesson} disabled={selectedDay===course.duration}>Next lesson →</button></div></article></div></main>}

    {page==='resources' && <main className="wrap page-main"><PageIntro eyebrow="FREE STUDENT RESOURCES · COLLEGE MAIL ID" title="Pro tools you get free as a student." text="Nee college email ID leda student ID card unte, ee industry-standard tools ki student access claim cheyochu. Eligibility and offers change avvachu — official terms verify cheyyandi."/><FolderPanel title="Resources" subtitle="Student tools & useful links" count={`${resources.length} resources`} open={resourcesFolderOpen} onToggle={()=>setResourcesFolderOpen(v=>!v)}><div className="resource-intro-steps"><div><b>01</b><span><strong>Keep your proof ready</strong><small>Active college email, student ID or current fee receipt.</small></span></div><div><b>02</b><span><strong>Verify GitHub Student Pack</strong><small>Some partner offers unlock after student verification.</small></span></div><div><b>03</b><span><strong>Claim and track</strong><small>Open official links and mark each tool you claim.</small></span></div></div><div className="resource-progress"><b>{claimedResources.length} / {resources.length} claimed</b><div className="progress-track"><i style={{width:`${claimedResources.length/resources.length*100}%`}}/></div></div><div className="resource-controls"><input value={resourceQuery} onChange={e=>setResourceQuery(e.target.value)} placeholder="Search Figma, AutoCAD, cloud..."/><select value={resourceFilter} onChange={e=>setResourceFilter(e.target.value)}><option>All</option><option>Coding & Dev</option><option>Design & Diagrams</option><option>CAD & Hardware</option><option>Cloud & Hosting</option><option>Productivity</option></select></div><div className="resource-grid glass-folder-grid">{resources.filter(item=>(item.name+' '+item.description+' '+item.category+' '+item.branches).toLowerCase().includes(resourceQuery.toLowerCase())).filter(item=>resourceFilter==='All'||item.category===resourceFilter).map(item=><div className="resource-card" key={item.id}><div className="resource-number">{String(item.id).padStart(2,'0')} · {item.category}</div><h3>{item.name}</h3><p>{item.description}</p><small>{item.branches} · {item.terms}</small><a href={item.url} target="_blank" rel="noreferrer">Claim free ↗</a><button className={claimedResources.includes(item.id)?'claim-toggle claimed':'claim-toggle'} onClick={()=>toggleClaimed(item.id)}>{claimedResources.includes(item.id)?'✓ Claimed':'Mark claimed'}</button></div>)}</div><p className="disclaimer">Student offers are subject to provider rules, country availability and verification. Always check the latest terms on the official page before relying on a free benefit.</p></FolderPanel></main>}

    {page==='projects' && <main className="wrap page-main"><PageIntro eyebrow="BUILD YOUR PORTFOLIO" title="Learn by building." text="Use these project briefs to turn course concepts into work you can explain in interviews."/><div className="project-grid prism-service-grid">{[
      {title:'Student Marks Analyzer',tags:'Python · Lists · Functions',desc:'Build a CLI app that stores marks, calculates averages, grades and topper details.',level:'Beginner',goal:'Create a command-line marks manager for a class and generate a clear performance summary.',steps:['Create a student record structure using dictionaries or lists.','Add options to enter, update and view student marks.','Calculate total, average, grade and class topper.','Validate marks and handle missing or invalid input.','Test with at least five sample students and document the output.'],deliverables:['Python source file','README with run instructions','Sample input and output']},
      {title:'College Database',tags:'SQL · Joins · Constraints',desc:'Design a normalized college schema with students, departments, courses and enrollments.',level:'Beginner · Intermediate',goal:'Model a small college database and answer useful questions using SQL queries.',steps:['Identify entities and define Students, Departments, Courses and Enrollments.','Choose primary keys and connect tables with foreign keys.','Add NOT NULL, UNIQUE and CHECK constraints where appropriate.','Insert realistic sample records into every table.','Write JOIN queries for student-course and department reports.'],deliverables:['Schema / CREATE TABLE SQL','Sample INSERT statements','At least five SELECT queries with outputs']},
      {title:'Expense Tracker',tags:'Python · Files · CSV',desc:'Track expenses, generate category totals and save records to CSV.',level:'Beginner',goal:'Build a simple expense tracker that keeps records between runs and summarizes spending.',steps:['Create an expense record with date, category, amount and note.','Add menu options to add and list expenses.','Save records to a CSV file and load them on startup.','Calculate totals by category and overall spending.','Handle invalid amounts and missing files gracefully.'],deliverables:['Python source file','expenses.csv sample','README with sample summary']},
      {title:'Sales Analytics',tags:'Advanced SQL · CTE · Windows',desc:'Analyse revenue, top products, repeat customers and month-on-month growth.',level:'Intermediate',goal:'Turn a sales dataset into business insights using analytical SQL.',steps:['Create or import customers, orders and order_items tables.','Calculate revenue by month and by product.','Rank products using a window function.','Identify repeat customers and customer purchase totals.','Use a CTE to calculate month-on-month revenue growth.'],deliverables:['SQL schema and dataset','Analysis query file','Short insights report with query results']},
      {title:'Open-source Contribution',tags:'Git · GitHub · PR',desc:'Find a beginner-friendly issue, create a branch, make a change and open a pull request.',level:'Beginner',goal:'Complete one small, reviewable contribution to a public repository.',steps:['Set up Git and a GitHub account; choose a beginner-friendly repository.','Read the contribution guide and inspect an issue labelled good first issue.','Fork the repository and clone your fork locally.','Create a branch, make a focused change and run relevant checks.','Commit, push and open a pull request with a clear explanation.'],deliverables:['Public pull request link','Commit history','Short note describing the change']},
      {title:'Student Resource Directory',tags:'Web · Data · UX',desc:'Create a searchable directory of verified student programs and free tools.',level:'Beginner · Intermediate',goal:'Build a responsive page where students can search and filter useful opportunities.',steps:['Define resource fields such as name, category, eligibility and official URL.','Create a small dataset of verified resources.','Build cards that display each resource clearly.','Add search and category filters.','Test on mobile and make sure every external link opens the official destination.'],deliverables:['Responsive web app','Resource dataset','README with screenshots and verification notes']}
    ].map((item,i)=><article className="project-card prism-service-card" key={item.title}><div className="project-top"><span>PROJECT {String(i+1).padStart(2,'0')}</span><span>✦</span></div><h3>{item.title}</h3><div className="tag-row">{item.tags.split(' · ').map(tag=><span key={tag}>{tag}</span>)}</div><p>{item.desc}</p><button className="text-link" onClick={()=>setSelectedProject(item)}>View project brief <span aria-hidden="true">→</span></button></article>)}</div></main>}

    {page==='opportunities' && <main className="wrap page-main"><PageIntro eyebrow="NEXT STEPS" title="Find your opportunity." text="Useful official platforms to discover internships, entry-level roles, open-source work and career guidance."/><div className="opportunity-grid prism-service-grid">{[['AICTE Internship Portal','Internship listings and student opportunities.','https://internship.aicte-india.org/'],['National Career Service','Government career services, jobs and career guidance.','https://www.ncs.gov.in/'],['LinkedIn Jobs','Search internships and fresher roles; tailor alerts to your skills.','https://www.linkedin.com/jobs/'],['Internshala','Internships and entry-level opportunities in India.','https://internshala.com/'],['Google Summer of Code','Open-source mentoring program; check current annual timeline.','https://summerofcode.withgoogle.com/'],['GitHub Explore','Discover repositories and communities to contribute to.','https://github.com/explore']].map(item=><div className="opportunity-card prism-service-card" key={item[0]}><div className="opportunity-icon">↗</div><h3>{item[0]}</h3><p>{item[1]}</p><a href={item[2]} target="_blank" rel="noreferrer">Open platform ↗</a></div>)}</div><p className="disclaimer">PANDA does not guarantee placements or internships. Always verify eligibility, deadlines and authenticity on the official platform.</p></main>}

    {page==='blog' && <main className="wrap page-main"><PageIntro eyebrow="PANDA NOTES" title="Ideas for your next step." text="Practical guides, learning notes and career resources for engineering students."/><div className="project-grid prism-service-grid blog-prism-grid">{[['How to learn SQL in 30 days','A practical daily routine for building query confidence.','SQL · Learning'],['Your first GitHub contribution','A beginner-friendly path from fork to pull request.','Git · Open source'],['Build a portfolio while studying','Turn classwork and practice projects into proof of skill.','Career · Projects'],['Python practice that actually sticks','Small daily exercises to understand fundamentals.','Python · Practice'],['Free tools every student should claim','A checklist for education plans, credits and developer tools.','Resources · Student'],['How to explain a project in interviews','Structure your problem, decisions, implementation and result.','Career · Interview']].map((post,i)=><article className="project-card blog-card prism-service-card" key={post[0]}><div className="project-top"><span>ARTICLE {String(i+1).padStart(2,'0')}</span><span>↗</span></div><h3>{post[0]}</h3><p>{post[1]}</p><div className="tag-row">{post[2].split(' · ').map(tag=><span key={tag}>{tag}</span>)}</div><button className="text-link" onClick={()=>setToast('PANDA article is being prepared.')}>Read article →</button></article>)}</div></main>}

    {page==='about' && <main className="wrap page-main about-page"><PageIntro eyebrow="ABOUT PANDA" title="Platform for Aspiring Next-gen Developers & Achievers." text="PANDA is a student-first learning space built around one simple idea: make practical technology learning more approachable, structured and accessible."/><div className="about-values"><div><span>01</span><h3>Learn</h3><p>Understand concepts in simple language, one lesson at a time.</p></div><div><span>02</span><h3>Build</h3><p>Practice with code, tasks and projects that turn knowledge into skill.</p></div><div><span>03</span><h3>Grow</h3><p>Track progress, explore resources and keep moving towards your goals.</p></div></div><div className="about-note"><div className="big-panda">🐼</div><div><h2>Small steps.<br/><span>Real progress.</span></h2><p>Made for curious students who want to keep learning and building.</p></div></div><section className="founder-lanyard-section"><div className="founder-copy"><div className="eyebrow">BEHIND THE PANDA</div><h2>Built with curiosity.<br/><span>Made for builders.</span></h2><p>A small idea to make practical learning more approachable — growing one step at a time.</p></div><FounderLanyard /></section></main>}

    <footer className="glow-footer">
      <div className="glow-footer-orb glow-footer-orb-one"></div><div className="glow-footer-orb glow-footer-orb-two"></div>
      <div className="wrap glow-footer-wrap">
        <div className="glow-footer-top">
          <div className="glow-footer-brand">
            <button className="brand" onClick={()=>navigate('home')}><span className="mascot">🐼</span><span><b>PANDA</b><small>LEARN. BUILD. GROW.</small></span></button>
            <p>A place to learn by doing, build with curiosity, and grow one project at a time.</p>
            <button className="glow-footer-cta" onClick={()=>navigate('courses')}>Explore learning <span>↗</span></button>
          </div>
          <div className="glow-footer-column"><span className="glow-footer-label">LEARN</span><button onClick={()=>navigate('courses')}>Courses <i>↗</i></button><button onClick={()=>navigate('resources')}>Resources <i>↗</i></button></div>
          <div className="glow-footer-column"><span className="glow-footer-label">BUILD</span><button onClick={()=>navigate('projects')}>Projects <i>↗</i></button><button onClick={()=>navigate('opportunities')}>Opportunities <i>↗</i></button></div>
          <div className="glow-footer-column"><span className="glow-footer-label">DISCOVER</span><button onClick={()=>navigate('blog')}>Blog <i>↗</i></button><button onClick={()=>navigate('about')}>About PANDA <i>↗</i></button></div>
        </div>
        <div className="glow-footer-wordmark" aria-hidden="true">PANDA<span>✦</span></div>
        <div className="glow-footer-bottom"><span>© 2027 PANDA. LEARN. BUILD. GROW.</span><span>MADE FOR CURIOUS MINDS <b>✳</b></span><button onClick={()=>navigate('home')}>BACK TO TOP ↑</button></div>
      </div>
    </footer>
    <div className="floating-controls">
      <button className="floating-start" onClick={()=>navigate('courses')}><span>▶</span> Start learning</button>
      <div className="floating-menu-wrap"><button className={floatingMenu?'floating-round active':'floating-round'} aria-label="Open quick menu" onClick={()=>{setFloatingMenu(v=>!v);setHelpOpen(false);}}>＝</button>{floatingMenu && <div className="floating-popover"><b>Quick navigation</b>{[['Courses','courses'],['Projects','projects'],['Resources','resources'],['Opportunities','opportunities'],['Blog','blog']].map(([label,target])=><button key={target} onClick={()=>{navigate(target);setFloatingMenu(false);}}>{label}<span>↗</span></button>)}</div>}</div>
      <div className="floating-menu-wrap"><button className={helpOpen?'floating-round active':'floating-round'} aria-label="Help" onClick={()=>{setHelpOpen(v=>!v);setFloatingMenu(false);}}>?</button>{helpOpen && <div className="floating-popover help-popover"><b>Need a hand?</b><p>Choose a course, open Day 1 and follow the lesson. Mark each day complete to track your progress.</p><button onClick={()=>{navigate('courses');setHelpOpen(false);}}>Browse courses <span>↗</span></button><button onClick={()=>{navigate('resources');setHelpOpen(false);}}>Student resources <span>↗</span></button></div>}</div>
    </div>
    <MochiMascot page={page} />
    {typeof document !== 'undefined' && createPortal(<AnimatePresence>{selectedProject && <motion.div className="brief-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setSelectedProject(null);}} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.18}}><motion.section className="brief-modal" role="dialog" aria-modal="true" aria-labelledby="brief-title" initial={{opacity:0,y:28,scale:.96}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:18,scale:.97}} transition={{type:'spring',stiffness:280,damping:26}}><div className="brief-modal-top"><span>🐼 PANDA PROJECT BRIEF</span><button className="brief-close" onClick={()=>setSelectedProject(null)} aria-label="Close project brief">×</button></div><div className="brief-modal-content"><div className="eyebrow">{selectedProject.level} · HANDS-ON PROJECT</div><h2 id="brief-title">{selectedProject.title}</h2><div className="tag-row">{selectedProject.tags.split(' · ').map(tag=><span key={tag}>{tag}</span>)}</div><p className="brief-goal">{selectedProject.goal}</p><h3>Build it step by step</h3><ol className="brief-steps">{selectedProject.steps.map((step,index)=><li key={step}><span>{String(index+1).padStart(2,'0')}</span>{step}</li>)}</ol><h3>What to submit</h3><ul className="brief-deliverables">{selectedProject.deliverables.map(item=><li key={item}>{item}</li>)}</ul><div className="brief-footer"><span>Build small. Test often. Explain what you learned.</span><button className="btn btn-primary" onClick={()=>{setSelectedProject(null);setToast('Project brief ready — start building!');}}>Got it <span>↗</span></button></div></div></motion.section></motion.div>}</AnimatePresence>, document.body)}
    {toast && <div className="toast">{toast}</div>}
  </div>;
}

function FounderLanyard() {
  return <div className="lanyard-stage badge-mockup-stage" aria-label="Draggable 3D founder identity badge">
    <div className="lanyard-strap"><span>PANDA · CREATOR PASS</span><i /></div>
    <div className="lanyard-clip" />
    <motion.div className="lanyard-card badge-3d-card" drag dragConstraints={{left:-90,right:90,top:-65,bottom:65}} dragMomentum={false} dragElastic={0.22} whileDrag={{ scale:1.045, cursor:'grabbing' }} whileTap={{ scale:1.02 }} initial={{ rotate:2 }} animate={{ rotate:[2,-2,2] }} transition={{ rotate:{duration:5.5,repeat:Infinity,ease:'easeInOut'} }}>
      <div className="lanyard-card-top"><span>🐼 PANDA</span><span>01 / 01</span></div>
      <div className="lanyard-avatar">S</div>
      <div className="lanyard-name">Sridwhar Hajaru</div>
      <div className="lanyard-role">FOUNDER &amp; CREATOR</div>
      <div className="lanyard-bottom"><span>LEARN. BUILD. GROW.</span><b>FOUNDING MEMBER</b></div>
    </motion.div>
    <span className="lanyard-hint">DRAG TO INTERACT</span>
  </div>;
}

function MochiMascot({ page }) {
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [mood, setMood] = useState('happy');
  const [bubble, setBubble] = useState(false);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    let idleTimer;
    let frame = 0;
    let latestPoint = null;
    let lastWake = 0;
    const wake = () => {
      const now = Date.now();
      if (now - lastWake > 900) { setMood('curious'); lastWake = now; }
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setMood('sleepy'), 18000);
    };
    const applyPoint = () => {
      frame = 0;
      if (!latestPoint) return;
      const centerX = window.innerWidth - 65;
      const centerY = window.innerHeight - 140;
      const next = {
        x: Math.max(-6, Math.min(6, (latestPoint.clientX - centerX) / 22)),
        y: Math.max(-5, Math.min(5, (latestPoint.clientY - centerY) / 22))
      };
      setLook(current => (Math.abs(current.x-next.x)<0.6 && Math.abs(current.y-next.y)<0.6) ? current : next);
    };
    const move = (event) => {
      latestPoint = event;
      if (!frame) frame = window.requestAnimationFrame(applyPoint);
      wake();
    };
    const touch = (event) => { const point = event.touches?.[0]; if (point) move(point); };
    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('touchmove', touch, { passive: true });
    idleTimer = window.setTimeout(() => setMood('sleepy'), 18000);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('touchmove', touch);
      window.clearTimeout(idleTimer);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    setMood(page === 'course' || page === 'lesson' ? 'excited' : page === 'projects' ? 'thinking' : 'happy');
    setBubble(false);
  }, [page]);
  const click = () => {
    setMood(current => current === 'thinking' ? 'excited' : current === 'excited' ? 'happy' : 'thinking');
    setBubble(value => !value);
  };
  if (!visible) return <button className="mochi-restore" onClick={() => setVisible(true)} aria-label="Show Mochi mascot">🐼</button>;
  const greeting = page === 'home' ? 'Hey! Ready to learn something?' : page === 'courses' ? 'Pick a path. I’ll cheer you on!' : page === 'lesson' ? 'You’ve got this. Keep going!' : page === 'projects' ? 'Thinking of your next build?' : 'Need a hand? Explore PANDA!';
  return <div className="mochi-dock">
    <div className={bubble ? 'mochi-bubble show' : 'mochi-bubble'}>{greeting}</div>
    <button className={'mochi-character mood-' + mood} onClick={click} aria-label={`Mochi mascot, ${mood} expression. Tap to interact`} aria-pressed={bubble}>
      <span className="mochi-ear left"/><span className="mochi-ear right"/>
      <span className="mochi-face"><i className="mochi-eye left-eye" style={{ '--look-x': look.x + 'px', '--look-y': look.y + 'px' }}/><i className="mochi-eye right-eye" style={{ '--look-x': look.x + 'px', '--look-y': look.y + 'px' }}/><i className="mochi-mouth"/></span>
      <span className="mochi-cheek left"/><span className="mochi-cheek right"/><span className="mochi-spark">✦</span>
    </button>
    <span className="mochi-label">MOCHI · PANDA BUDDY</span>
    <button className="mochi-hide" onClick={() => setVisible(false)} aria-label="Hide Mochi mascot">×</button>
  </div>;
}

function PageIntro({eyebrow,title,text}) { return <div className="page-intro"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{text}</p></div>; }
function FolderPanel({title,subtitle,count,open,onToggle,children}) {
  return <section className={open ? 'product-folder-panel is-open' : 'product-folder-panel'}>
    <button className="product-folder-trigger" type="button" onClick={onToggle} aria-expanded={open}>
      <span className="folder-visual" aria-hidden="true">
        <span className="folder-back"></span><span className="folder-sheet sheet-one"></span><span className="folder-sheet sheet-two"></span>
        <span className="folder-front"><i></i></span>
        <span className="folder-spark spark-one">✦</span><span className="folder-spark spark-two">✧</span>
      </span>
      <span className="folder-heading"><strong>{title}</strong><small>{subtitle}</small><em>{open ? 'COLLECTION OPEN · CHOOSE AN ITEM' : 'TAP TO REVEAL THE COLLECTION'}</em></span>
      <span className="folder-count">{count}</span>
      <span className="folder-toggle"><b>{open ? '−' : '+'}</b>{open ? 'Close folder' : 'Open folder'}</span>
    </button>
    <AnimatePresence initial={false}>
      {open && <motion.div className="product-folder-expanded" initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} transition={{duration:.55,ease:[.22,1,.36,1]}}><div className="product-folder-inner">{children}</div></motion.div>}
    </AnimatePresence>
  </section>;
}

function CourseCard({item,progress,onClick}) { const pct=Math.round(progress/item.duration*100); return <button className="course-card" onClick={onClick}><div className="course-card-top"><span className="course-icon">{item.id==='python'?'Py':item.id==='sql'?'DB':item.id==='git'?'GH':'⌘'}</span><span className="course-tag">{item.tag}</span></div><div className="course-meta">{item.level} <span>·</span> {item.duration} days</div><h3>{item.name}</h3><p>{item.description}</p><div className="course-card-bottom"><span>{progress}/{item.duration} lessons</span><span className="card-arrow">↗</span></div><div className="progress-track"><i style={{width:`${pct}%`}}/></div></button>; }
function PlannedCourseCard() { return <div className="course-card planned-course-card"><div className="course-card-top"><span className="course-icon">&lt;/&gt;</span><span className="course-tag">Coming soon</span></div><div className="course-meta">HTML <span>·</span> CSS <span>·</span> JavaScript</div><h3>Web Development</h3><p>Build responsive websites and modern web apps, from HTML foundations to React and Next.js.</p><div className="course-card-bottom"><span>Course in preparation</span><span className="card-arrow">↗</span></div><div className="progress-track"><i style={{width:'0%'}}/></div></div>; }

createRoot(document.getElementById('root')).render(
  <>
    <App />
    <Analytics />
  </>
);
