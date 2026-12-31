import {useRef,useState} from 'react'
import {
  GraduationCap, Play, CheckCircle2, Files, FileText, BookOpen, ListChecks,
  Mic, Network, Layers, Lightbulb, Brain, MessagesSquare, CalendarDays,
  ScanText, Repeat2, Share2, History, Menu, X, ChevronDown, CircleCheck,
  LayoutGrid, ChartNoAxesCombined, Gamepad2, Settings, LogOut, PanelsTopLeft,
  MessageSquareText, AudioLines, WalletCards, ChevronUp, Globe2, WandSparkles, Download
} from 'lucide-react'
import buddy from './assets/studyBuddy.js'

const features = [
  [AudioLines,'coral'],[FileText,'purple'],[Lightbulb,'sun'],[Network,'blue'],
  [Layers,'blue'],[ListChecks,'mint'],[Brain,'coral'],[MessagesSquare,'purple'],
  [CalendarDays,'mint'],[ScanText,'blue'],[Repeat2,'sun'],[Share2,'purple'],[History,'coral']
]
const toolOrder = [1,4,5,3,0,2,7,8,6,9,10,11,12]
const toolNames = {1:'AI summaries',4:'Flashcards',5:'Practice quizzes',3:'Mind maps'}
const taglines = {1:'Pull the key ideas out of long lectures and readings.',4:'Turn your notes into cards for quick recall.',5:'Check what you know with questions from your notes.',3:'See how the ideas in your lecture connect.'}
export const modes = [
  ['summary','Summary',1,'Generate summary'],['explain','Explanation',2,'Generate explanation'],
  ['quiz','Quiz',5,'Generate quiz'],['flashcards','Flashcards',4,'Generate flashcards'],
  ['test','Test concepts',6,'Generate test'],['mindmap','Mind map',3,'Generate mind map'],
  ['ai-detector','AI detector',9,'Check for AI writing'],['oral','Oral test',0,'Start oral test']
]
export function TileIcon({index,size=23}) {
  const [Icon,tone] = features[index] || features[1]
  return <span className={'sq-icon '+tone}><Icon size={size} strokeWidth={2} aria-hidden /></span>
}
export function Logo({home}) {
  return <button className="sq-logo" onClick={home} aria-label="StudyQue home" type="button">
    <img src="/favicon.svg" width="37" height="37" alt=""/>StudyQue
  </button>
}
const scrollToId = id=>document.getElementById(id)?.scrollIntoView({block:'start'})
export function WelcomeTop({themeControl,onLogin,onSignup,onPlans,install,details,choose,preview}) {
  const [menu,setMenu] = useState(false)
  const [all,setAll] = useState(false)
  const go = id => {setMenu(false);scrollToId(id)}
  return <>
    <header className="sq-header" onKeyDown={e=>{if(e.key==='Escape')setMenu(false)}}>
      <div className="sq-wrap sq-head-row">
        <Logo home={()=>{setMenu(false);window.scrollTo({top:0})}}/>
        <nav className={'sq-links'+(menu?' opened':'')} aria-label="Site navigation" id="sq-nav">
          <button onClick={()=>go('features')}>Features</button>
          <button onClick={()=>go('how')}>How it works</button>
          <button onClick={onPlans}>Pricing</button>
          <button onClick={()=>go('faq')}>FAQ</button>
        </nav>
        <div className="sq-access">
          {themeControl}<span/>
          <button className="sq-login" onClick={onLogin}>Log in</button>
          <button className="sq-btn primary" onClick={onSignup}>Sign up free</button>
          <button className="sq-menu" aria-controls="sq-nav" aria-expanded={menu} onClick={()=>setMenu(!menu)} aria-label={menu?'Close menu':'Open menu'}>{menu?<X/>:<Menu/>}</button>
        </div>
      </div>
    </header>
    <section className="sq-lead">
      <div className="sq-wrap sq-hero">
        <div className="sq-copy">
          <span className="sq-badge"><GraduationCap size={20}/> Your AI study companion</span>
          <h1>Study smarter.<br/><span>Learn better.</span></h1>
          <p>Turn your notes, PDFs and lectures into clear summaries, flashcards and practice quizzes with StudyQue.</p>
          <div className="sq-actions">
            <button className="sq-btn primary" onClick={onSignup}>Get started for free</button>
            <button className="sq-btn outline" onClick={preview || (()=>go('how'))}><Play size={17} fill="currentColor"/>{import.meta.env.MODE==='study-preview'?'Try dashboard':'Try a lesson'}</button>
            {install && <button className="sq-btn outline sq-install-apk" onClick={install}><Download size={17}/>Install .Apk</button>}
          </div>
          <div className="sq-perks"><span><CheckCircle2/> No credit card required</span><span><Globe2/> English, Urdu &amp; Arabic</span></div>
        </div>
        <div className="sq-visual">
          <div className="sq-orbit"/><div className="sq-orbit inner"/>
          <img src={buddy} alt="StudyQue’s robot reading a purple textbook" fetchPriority="high" loading="eager" decoding="async"/>
          <div className="sq-orbit-ring">
            {[[1,'Summaries',3,32.9],[3,'Mind Maps',51.7,0],[4,'Flashcards',98,36.2],[5,'Quizzes',77.9,91.5],[8,'Study Planner',19.2,89.4]].map(([i,name,x,y])=>
              <button key={i} className="sq-float" style={{left:x+'%',top:y+'%'}} onClick={()=>choose(details[i])}><TileIcon index={i} size={19}/>{name}</button>)}
          </div>
        </div>
      </div>
    </section>
    <section className="sq-wrap sq-tools" id="features">
      <h2>Everything you need to study</h2>
      <p>Choose a tool to see what it can do with your material.</p>
      <div className="sq-tool-grid">
        {toolOrder.slice(0,all?undefined:4).map(i=>
          <button className={'sq-tool '+features[i][1]} key={details[i].title} onClick={()=>choose(details[i])}>
            <TileIcon index={i} size={27}/>
            <strong>{toolNames[i]||details[i].title}</strong><span>{taglines[i]||details[i].tagline}</span>
          </button>)}
      </div>
      <button className="sq-more" aria-expanded={all} onClick={()=>{setAll(!all);if(all)go('features')}}>{all?'Show fewer tools':'Explore all tools'}{all?<ChevronUp/>:<ChevronDown/>}</button>
    </section>
  </>
}
export function StudyNav({navRef,open,setOpen,themeControl,user,plan,panel,historyType,setPanel,setHistory,view,logout,feedback,games,convertRef,convertOpen,openConvert,options,convert,chat}) {
  function home() {
    setOpen(false);setPanel(false);setHistory(null);window.scrollTo({top:0})
  }
  function report(type) {
    setOpen(false);setPanel(true);setHistory(type)
    requestAnimationFrame(()=>scrollToId('dashboard-panel'))
  }
  const account = user.displayName || user.email || 'Student'
  function item(Icon,name,action,current=false) {
    return <button type="button" className="sq-nav-item" aria-current={current?'page':undefined} onClick={()=>{setOpen(false);action()}}><Icon size={19}/>{name}</button>
  }
  return <header ref={navRef} className="sq-shell" onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);openConvert(false)}}}>
    <div className="sq-top">
      <button className="sq-menu" aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="sq-sidebar" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      <div className="sq-crumb"><PanelsTopLeft size={19}/> Workspace</div>
      <Logo home={home}/>
      <div className="sq-account">
        <button className="sq-chat" aria-label="Ask StudyQue" onClick={chat}><MessagesSquare size={18}/> <span>Ask StudyQue</span></button>
        {themeControl}
        <button className="sq-avatar" title={account} aria-label="Profile settings" onClick={()=>view('settings')}>{account.split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase()}</button>
      </div>
    </div>
    <nav className={'sq-side'+(open?' opened':'')} id="sq-sidebar" aria-label="Study navigation">
      <Logo home={home}/>
      <div className="sq-side-scroll">
      <div className="sq-side-group">
        <strong>Workspace</strong>
        {item(LayoutGrid,'Study desk',home,!panel)}
        {item(ChartNoAxesCombined,'Dashboard',()=>report(null),panel&&!historyType)}
        {item(History,'Content history',()=>report('generated'),panel&&!!historyType)}
        {item(CalendarDays,'Study planner',()=>view('planner'))}
      </div>
      <div className="sq-side-group">
        <strong>Tools</strong>
        {item(BookOpen,'Study tools',()=>scrollToId('action-section'))}
        {item(Mic,'Transcribe',()=>scrollToId('transcribing-section'))}
        <div ref={convertRef}>
          <button type="button" className="sq-nav-item" aria-expanded={convertOpen} onClick={()=>openConvert(!convertOpen)}><Repeat2 size={19}/>Convert files<ChevronDown size={15}/></button>
          {convertOpen && <div className="sq-choices">{options.map(o=><button key={o.id} onClick={()=>convert(o.id)}>{o.label}</button>)}</div>}
        </div>
        {item(Gamepad2,'Fun Zone',games)}
      </div>
      <div className="sq-side-group">
        {item(WalletCards,plan==='pro'?'Pro plan':'Free plan',()=>view('plans'))}
        {item(MessageSquareText,'Feedback',feedback)}
        {item(Settings,'Settings',()=>view('settings'))}
      </div>
      </div>
      <div className="sq-side-group sq-bottom">
        {item(LogOut,'Log out',logout)}
      </div>
    </nav>
  </header>
}
export function Greeting({user,quote,stats,openProgress}) {
  return <>
    <section className="sq-greeting" id="heroclass">
      <div>
        <div className="sq-date"><CalendarDays size={16}/>{new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</div>
        <h1>Welcome back{user.displayName?', '+user.displayName.trim().split(/\s+/)[0]:''}!</h1>
        <p>{quote||'Add your notes, choose a tool and start studying.'}</p>
      </div>
      <div className="sq-greet-visual" aria-hidden="true">
        <img src={buddy} alt="" loading="lazy" decoding="async"/>
        <div className="sq-greet-ring">
          {[[0,'Transcribe',3,32.9],[9,'Plagiarism',51.7,0],[7,'AI Chat',98,36.2],[10,'Convert Files',77.9,91.5],[2,'Explanation',19.2,89.4]].map(([i,name,x,y])=>
            <span key={i} className="sq-float sq-greet-badge" style={{left:x+'%',top:y+'%'}}><TileIcon index={i} size={13}/><span>{name}</span></span>)}
        </div>
      </div>
    </section>
    <button type="button" className="sq-stats" onClick={openProgress} aria-label="View detailed dashboard">
      {[[Files,'Materials',stats.totalMaterials,'purple'],[BookOpen,'Study sessions',stats.studySessions,'blue']].map(([Icon,label,value,color])=>
        <span className={'sq-metric '+color} key={label}><span className={'sq-icon '+color}><Icon size={22}/></span><span><strong>{value}</strong>{label}</span></span>)}
    </button>
  </>
}
const orbitPos = [[50,10],[78.3,21.7],[90,50],[78.3,78.3],[50,90],[21.7,78.3],[10,50],[21.7,21.7]]
export function ModePicker({mode,select}) {
  const [paused,setPaused] = useState(false)
  const timer = useRef(null)
  const pick = value => {
    select(value); setPaused(true)
    clearTimeout(timer.current); timer.current = setTimeout(()=>setPaused(false),4000)
  }
  const [,selectedTitle,selectedIcon] = modes.find(m=>m[0]===mode)||modes[0]
  return <div className={'sq-orbit-picker'+(paused?' paused':'')} role="group" aria-label="Study tools">
    <div className="sq-orbit-center" aria-hidden="true">
      <TileIcon index={selectedIcon} size={24}/><strong>{selectedTitle}</strong><span>selected</span>
    </div>
    <div className="sq-orbit-ring">
      {modes.map(([value,title,i],n)=>
        <button type="button" key={value} onClick={()=>pick(value)} aria-pressed={value===mode}
          style={{left:orbitPos[n][0]+'%',top:orbitPos[n][1]+'%'}}>
          <TileIcon index={i} size={19}/><span>{title}</span>
          {value===mode&&<CircleCheck className="sq-selected" size={16}/>}
        </button>)}
    </div>
  </div>
}
export function GenerateLabel({mode,busy,checking}) {
  const [,title,,action] = modes.find(m=>m[0]===mode)||modes[0]
  return <><WandSparkles size={19}/>{checking?'Checking…':busy?'Generating…':(action||title)}</>
}
