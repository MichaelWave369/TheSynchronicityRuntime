import React, {useEffect,useRef,useState,useMemo} from 'react';
import {createRoot} from 'react-dom/client';
import book from './book.json';
import './style.css';

const sections=book.sections;
const base=import.meta.env.BASE_URL;
const edition=base+'edition/The_Synchronicity_Runtime_v1_0_';
const pdf=edition+'Reader_Tagged.pdf';
const front=edition+'Front_Cover_Art.webp';
const back=edition+'Back_Cover_Art.webp';
const KEY='synchronicity-runtime-v1';
const getSaved=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{return {}}};
const textOf=runs=>runs.map(r=>r.text).join('');
const textOfBlock=b=>b.kind==='callout'?b.paragraphs.map(textOf).join(' '):textOf(b.runs);
const searchIndex=sections.map(s=>({...s,searchText:s.blocks.map(textOfBlock).join(' ')}));
function route(){let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return null}return sections.some(s=>s.id===id)?id:null}
function Runs({runs}) {return runs.map((r,i)=>{
  let el=r.text;
  if(r.bold)el=<strong>{el}</strong>;
  if(r.italic)el=<em>{el}</em>;
  if(r.underline)el=<u>{el}</u>;
  return <React.Fragment key={i}>{el}</React.Fragment>;
})}
function Glyph({type}){const paths={book:<><path d="M12 6c-3-3-7-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2z"/><path d="M12 6v15"/></>,search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,bookmark:<path d="M6 3h12v18l-6-4-6 4z"/>,left:<path d="m14 5-7 7 7 7"/>,right:<path d="m10 5 7 7-7 7"/>,menu:<path d="M4 6h16M4 12h16M4 18h16"/>,download:<><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></>,sun:<><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></>,moon:<path d="M20 15A9 9 0 0 1 9 4 9 9 0 1 0 20 15Z"/>,close:<path d="m6 6 12 12M18 6 6 18"/>};return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[type]}</svg>}
function App(){
  const saved=useRef(getSaved()).current;
  const [id,setId]=useState(route);
  const [last,setLast]=useState(sections.some(s=>s.id===saved.last)?saved.last:'dedication');
  const [started,setStarted]=useState(Boolean(saved.started||route()));
  const [theme,setTheme]=useState(saved.theme==='light'?'light':'dark');
  const [font,setFont]=useState(Number.isFinite(saved.font)?Math.min(26,Math.max(16,saved.font)):20);
  const [marks,setMarks]=useState(Array.isArray(saved.marks)?saved.marks.filter(x=>sections.some(s=>s.id===x)):[]);
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('all');
  const [nav,setNav]=useState(false);
  const [flip,setFlip]=useState(false);
  const [progress,setProgress]=useState(0);
  const positions=useRef(saved.positions&&typeof saved.positions==='object'?saved.positions:{});
  const main=useRef(null);
  const article=useRef(null);
  const search=useRef(null);
  const reading=!!id;
  const index=sections.findIndex(s=>s.id===id);
  const current=sections[index];
  const resume=sections.find(s=>s.id===last)||sections[1];
  const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify({last,started,theme,font,marks,positions:positions.current}))}catch{}};
  useEffect(()=>{persist()},[last,started,theme,font,marks]);
  useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.style.setProperty('--reading-size',font+'px')},[theme,font]);
  useEffect(()=>{const change=()=>{setId(route());setNav(false)};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[]);
  useEffect(()=>{
    if(!id)return;
    setLast(id);setStarted(true);setQuery('');setFilter('all');
    const el=main.current;
    const savedY=Math.max(0,Number(positions.current[id])||0);
    if(el){el.scrollTop=savedY;setProgress(el.scrollHeight>el.clientHeight?el.scrollTop/(el.scrollHeight-el.clientHeight):1)}
    article.current?.focus({preventScroll:true});
  },[id]);
  useEffect(()=>{if(!id)return;const el=main.current;if(!el)return;let timer;
    const scroll=()=>{positions.current[id]=el.scrollTop;setProgress(el.scrollHeight>el.clientHeight?el.scrollTop/(el.scrollHeight-el.clientHeight):1);clearTimeout(timer);timer=setTimeout(persist,180)};
    const resize=()=>setProgress(el.scrollHeight>el.clientHeight?el.scrollTop/(el.scrollHeight-el.clientHeight):1);
    el.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',resize);resize();
    return()=>{el.removeEventListener('scroll',scroll);window.removeEventListener('resize',resize);clearTimeout(timer);persist()};
  },[id,last,started,theme,font,marks]);
  useEffect(()=>{const fn=e=>{if(e.key==='Escape')setNav(false);if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&reading){e.preventDefault();setNav(true);search.current?.focus()}};window.addEventListener('keydown',fn);return()=>window.removeEventListener('keydown',fn)},[reading]);
  function open(next){if(id&&main.current){positions.current[id]=main.current.scrollTop;persist()}setNav(false);if(next){location.hash=next;setId(next)}else{history.pushState(null,'',location.pathname+location.search);setId(null);window.scrollTo(0,0)}}
  function toggleMark(){setMarks(m=>m.includes(id)?m.filter(x=>x!==id):[...m,id])}
  const filtered=useMemo(()=>{
    const q=query.trim().toLocaleLowerCase();
    return searchIndex.filter(s=>(filter!=='marks'||marks.includes(s.id))&&(!q||(s.title+' '+s.searchText).toLocaleLowerCase().includes(q))).map(s=>{
      const where=q?s.searchText.toLocaleLowerCase().indexOf(q):-1;
      return {...s,snippet:where<0?'':(where>35?'…':'')+s.searchText.slice(Math.max(0,where-35),where+q.length+65)+'…'};
    });
  },[query,filter,marks]);
  const groups=[...new Set(filtered.map(s=>s.group))];
  return <>
    <a className="skip" href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus()}}>Skip to content</a>
    <header className="topbar">
      <button className="brand" onClick={()=>open(null)} aria-label="Book home"><span className="brand-symbol">✧</span><span>The Synchronicity <b>Runtime</b></span></button>
      <div className="top-actions">
        {reading&&<button className="icon-button mobile-toggle" aria-label={nav?"Close table of contents":"Open table of contents"} aria-expanded={nav} aria-controls="contents" onClick={()=>setNav(!nav)}><Glyph type={nav?'close':'menu'}/><span>Contents</span></button>}
        <a className="top-link" aria-label="PDF edition" href={pdf} target="_blank" rel="noopener"><Glyph type="download"/><span>PDF edition</span></a>
        <button className="icon-button" onClick={()=>setTheme(theme==='dark'?'light':'dark')} aria-label={theme==='dark'?'Use light theme':'Use dark theme'} title="Change theme"><Glyph type={theme==='dark'?'sun':'moon'}/></button>
      </div>
    </header>
    {!reading?<main id="main-content" tabIndex={-1} className="landing">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="little-star">✧</span> First edition · 2026</div>
          <h1>The Synchronicity<br/><span>Runtime</span></h1>
          <p className="subtitle">Where Wonder Meets Discernment</p>
          <div className="hero-rule"/>
          <p className="byline">Michael W. Hughes</p>
          <p className="intro">A grounded field guide for navigating meaningful coincidence with wonder, discernment, and receipts.</p>
          <div className="hero-buttons"><button className="primary" onClick={()=>open(last)}><Glyph type="book"/>{started?'Continue reading':'Begin reading'}<Glyph type="right"/></button><a className="secondary" href={pdf} download><Glyph type="download"/> Download PDF</a></div>
          <div className="hero-details"><span>26 chapters</span><span>5 parts</span><span>115-page digital edition</span></div>
        </div>
        <div className="cover-area">
          <div className="cover-halo" aria-hidden="true"/>
          <img className="cover" src={flip?back:front} alt={flip?'Back cover art — where patterns disappear, deeper meaning may still remain.':'Front cover art — The Synchronicity Runtime, Michael W. Hughes.'}/>
          <div className="cover-toggle" aria-label="Choose cover"><button aria-pressed={!flip} onClick={()=>setFlip(false)}>Front cover</button><span>·</span><button aria-pressed={flip} onClick={()=>setFlip(true)}>Back cover</button></div>
        </div>
      </section>
      <section className="overview"><div><div className="eyebrow">Inside the book</div><h2>Five parts. One journey.</h2></div><div className="part-grid">{sections.filter(s=>s.kind==='part').map(s=><button key={s.id} className="part-card" onClick={()=>open(s.id)}><span>{s.group}</span><strong>{s.title.split(' — ')[1]}</strong><Glyph type="right"/></button>)}</div><div className="edition-links"><button className="text-btn" onClick={()=>open('copyright')}>Copyright &amp; publishing information</button><a href={edition+'Print_Interior_Tagged.pdf'} download>Print interior PDF</a><a href="https://github.com/MichaelWave369/TheSynchronicityRuntime">Release archive on GitHub</a></div></section>
      <footer>© 2026 Michael W. Hughes. All rights reserved.</footer>
    </main>:<div className="reader-shell">
      {nav&&<button aria-label="Close contents" className="overlay" onClick={()=>setNav(false)}/>}
      <aside id="contents" className={'sidebar '+(nav?'is-open':'')} aria-label="Book navigation">
        <div className="side-header"><img src={front} alt="" className="mini-cover"/><div><div className="side-title">The Synchronicity Runtime</div><p>Digital edition · v1.0</p></div><button className="icon-button close-nav" onClick={()=>setNav(false)} aria-label="Close contents"><Glyph type="close"/></button></div>
        <div className="search-box"><Glyph type="search"/><input ref={search} aria-label="Search the full manuscript" placeholder="Search the book…" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button className="clear-search" onClick={()=>setQuery('')} aria-label="Clear search"><Glyph type="close"/></button>}</div>
        <div className="filter-tabs"><button className={filter==='all'?'selected':''} onClick={()=>setFilter('all')}>Contents</button><button className={filter==='marks'?'selected':''} onClick={()=>setFilter('marks')}>Saved ({marks.length})</button></div>
        <nav className="toc" aria-label="Table of contents">{filtered.length===0&&<p className="empty">{filter==='marks'?'No matching saved sections.':'No matching sections.'}</p>}
          {groups.map(group=><div className="toc-group" key={group}><div className="group-label">{group}</div>{filtered.filter(s=>s.group===group).map(s=><a key={s.id} href={'#'+s.id} aria-current={id===s.id?'page':undefined} className={'toc-item '+(id===s.id?'active':'')+(s.kind==='part'?' part':'')} onClick={e=>{e.preventDefault();open(s.id)}}><span>{s.title}</span>{marks.includes(s.id)&&<span className="saved-dot" aria-label="Bookmarked">◆</span>}{query&&s.snippet&&<small>{s.snippet}</small>}</a>)}</div>)}</nav>
        <button className="back-home" onClick={()=>open(null)}><Glyph type="left"/> Book cover</button>
      </aside>
      <main id="main-content" className="reading-main" tabIndex={-1} ref={main}>
        <div className="reading-toolbar">
          <div className="reading-status"><span>{current.group}</span><small>Section {index+1} of {sections.length}</small></div>
          <div className="reading-tools"><button className="icon-button text-size" aria-label="Decrease text size" disabled={font<=16} onClick={()=>setFont(f=>Math.max(16,f-2))}>A−</button><button className="icon-button text-size" aria-label="Increase text size" disabled={font>=26} onClick={()=>setFont(f=>Math.min(26,f+2))}>A+</button><button className={'icon-button '+(marks.includes(id)?'marked':'')} aria-label={marks.includes(id)?'Remove section bookmark':'Bookmark section'} aria-pressed={marks.includes(id)} onClick={toggleMark}><Glyph type="bookmark"/></button><a className="icon-button" href={pdf+'#page='+((current.page||1)+1)} target="_blank" rel="noopener" aria-label="Open this section in original PDF" title="Open in original PDF"><Glyph type="book"/></a></div>
          <div className="reading-progress" aria-label="Section reading progress" role="progressbar" aria-valuenow={Math.round(progress*100)} aria-valuemin={0} aria-valuemax={100}><div style={{width:Math.round(progress*100)+'%'}}/></div>
        </div>
        <article ref={article} tabIndex={-1} className={'manuscript '+(current.kind==='part'?'part-page':'')} aria-labelledby="section-title">
          <div className="article-ornament" aria-hidden="true">✧</div>
          {current.id.startsWith('chapter-')?<><p className="chapter-label">{current.title.split(' — ')[0]}</p><h1 id="section-title">{current.title.split(' — ').slice(1).join(' — ')}</h1></>:<h1 id="section-title">{current.title}</h1>}
          <div className="article-rule"/>
          <div className="prose">{current.blocks.map((b,i)=>{
            if(b.kind==='title'||b.kind==='part-title'||(current.kind==='part'&&b.kind==='heading'))return null;
            if(b.kind==='heading'&&((i===1&&current.title.includes(' — '+textOf(b.runs)))||(current.id==='chapter-26'&&i===2&&current.title.endsWith(textOf(b.runs)))))return null;
            if(b.kind==='callout')return <aside className="principle" key={i}>{b.paragraphs.map((r,j)=><p key={j}><Runs runs={r}/></p>)}</aside>;
            if(b.kind==='heading')return <h2 key={i}><Runs runs={b.runs}/></h2>;
            return <p key={i}><Runs runs={b.runs}/></p>
          })}</div>
          <div className="article-end" aria-hidden="true">✧</div>
          <div className="chapter-nav">{index>0?<button className="prev" onClick={()=>open(sections[index-1].id)}><Glyph type="left"/><span><small>Previous</small>{sections[index-1].title}</span></button>:<span/>}{index<sections.length-1?<button className="next" onClick={()=>open(sections[index+1].id)}><span><small>Next</small>{sections[index+1].title}</span><Glyph type="right"/></button>:<button className="next" onClick={()=>open(null)}><span>Return to cover</span><Glyph type="right"/></button>}</div>
          <p className="article-footer">© 2026 Michael W. Hughes · First edition</p>
        </article>
      </main>
    </div>}
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);
