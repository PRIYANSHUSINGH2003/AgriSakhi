import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FaSeedling, FaMicrophone, FaPaperPlane, FaImage, FaCircle, FaVolumeUp, FaWifi, FaHistory, FaLeaf, FaCloudSun, FaChartLine, FaShieldAlt, FaBars, FaTimes, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { ask, diagnose, getInfo, health } from './api';
import { offlineAnswer } from './offlineAdvisor';
import { loadHistory, saveHistory } from './storage';
import { DEFAULT_LANGUAGE, LANGUAGES, languageByCode, normalizeLanguage, persistLanguage, readStoredLanguage, speechLocale } from './lib/language';
import { t } from './lib/i18n';
import { bestTranscript, createRecognition, getSpeechSupport, normalizeTranscript, pickVoice } from './lib/voice';

const FALLBACK_INFO = {
  crops:['wheat','rice','maize','cotton','sugarcane','soybean','tomato','potato','mustard','chickpea'],
  regions:['Punjab','Uttar Pradesh','Haryana','Maharashtra','Karnataka','Tamil Nadu','Madhya Pradesh','Rajasthan','Bihar','West Bengal','Delhi'],
  soils:['loamy','clay','sandy','black','red'],
  weathers:['monsoon','summer','winter','rainy','dry','hot','humid','cloudy'],
  growth_stages:['vegetative','flowering','fruiting','grain filling','harvest'],
};
const QUICK_PROMPTS=['When should I irrigate my wheat?','What should I check before selling rice?','My tomato leaves are yellow — what should I inspect?','Which schemes should I verify for my state?'];

function App(){
  const [info,setInfo]=useState(FALLBACK_INFO);
  const [online,setOnline]=useState(() => typeof navigator === 'undefined' ? true : navigator.onLine);
  const [system,setSystem]=useState('checking');
  const [query,setQuery]=useState('');
  const [language,setLanguage]=useState(readStoredLanguage());
  const [context,setContext]=useState({crop:'wheat',region:'Punjab',soil:'loamy',weather:'Auto',growth_stage:'Auto'});
  const [result,setResult]=useState(null);
  const [history,setHistory]=useState(loadHistory);
  const [busy,setBusy]=useState(false);
  const [listening,setListening]=useState(false);
  const [transcriptReview,setTranscriptReview]=useState(false);
  const [voiceStatus,setVoiceStatus]=useState('');
  const [voiceAlternatives,setVoiceAlternatives]=useState([]);
  const [voiceConfidence,setVoiceConfidence]=useState(0);
  const [voices,setVoices]=useState([]);
  const [mobileOpen,setMobileOpen]=useState(false);
  const [image,setImage]=useState(null);
  const recognition=useRef(null);
  const previousLanguage=useRef(language);
  const copy=useMemo(()=>key=>t(language,key),[language]);
  const lang=useMemo(()=>languageByCode(language),[language]);

  useEffect(()=>{ 
    let alive=true;
    getInfo().then(data=>{ if(alive && data) setInfo({...FALLBACK_INFO,...data, languages:data.languages?.length?data.languages:LANGUAGES}); }).catch(()=>{});
    health().then(()=>{if(alive)setSystem('ready')}).catch(()=>{if(alive)setSystem('offline')});
    const on=()=>setOnline(true),off=()=>setOnline(false);
    window.addEventListener('online',on); window.addEventListener('offline',off);
    return()=>{alive=false;window.removeEventListener('online',on);window.removeEventListener('offline',off)};
  },[]);
  useEffect(()=>saveHistory(history),[history]);
  useEffect(()=>{ if('speechSynthesis' in window){ const load=()=>setVoices(window.speechSynthesis.getVoices()); load(); window.speechSynthesis.addEventListener?.('voiceschanged',load); return()=>window.speechSynthesis.removeEventListener?.('voiceschanged',load); } },[]);
  useEffect(()=>{ if(previousLanguage.current!==language && recognition.current){ recognition.current.abort(); setListening(false); } previousLanguage.current=language; document.documentElement.lang=lang.base; persistLanguage(language); },[language,lang.base]);

  const setLanguageSafe=(value)=>{ const next=persistLanguage(normalizeLanguage(value)); setLanguage(next); setVoiceAlternatives([]); setVoiceConfidence(0); setVoiceStatus(''); };

  const queryPayload={query:query.trim(),language:normalizeLanguage(language),...context,...(context.growth_stage==='Auto'?{growth_stage:null}:{}),...(context.weather==='Auto'?{weather:null}:{})};
  const submit=async(e,preset)=>{
    e?.preventDefault();
    const text=(preset??query).trim();
    if(!text||busy)return;
    setQuery(text); setBusy(true); setVoiceStatus('');
    const timestamp=new Date().toISOString();
    try{
      let res;
      if(online){
        res=await ask({...queryPayload,query:text});
      } else throw new Error('offline');
      setResult(res);
      setHistory(prev=>[{query:text, spoken: transcriptReview, result:res, at:timestamp},...prev.filter(h=>h.query!==text)].slice(0,12));
    } catch(error){
      const fallback=offlineAnswer({query:text,language,...context});
      const res={...fallback,answer:[fallback.summary,...fallback.steps.map((s,i)=>`${i+1}. ${s}`)].join('\n'),response_language:language,extracted:{...context,language},citations:[],risk_flags:[copy('offlineFallback')],escalation:copy('safetyBody'),generated_at:timestamp};
      setResult(res);
      setHistory(prev=>[{query:text,result:res,at:timestamp},...prev.filter(h=>h.query!==text)].slice(0,12));
      if(online && error?.response) setVoiceStatus(copy('backendUnavailable'));
    } finally { setBusy(false); setTranscriptReview(false); }
  };

  const voice=()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    const support=getSpeechSupport(language);
    if(!SR){ setVoiceStatus(copy('noVoice')); return; }
    if(listening){ recognition.current?.abort(); setListening(false); return; }
    try{
      const r=createRecognition(SR,language);
      recognition.current=r;
      r.onstart=()=>{setListening(true);setVoiceAlternatives([]);setVoiceConfidence(0);setVoiceStatus(`${lang.nativeLabel} • ${copy('listening')}`);};
      r.onresult=(event)=>{
        const result=bestTranscript(event,context);
        if(result.text){
          setQuery(result.text);
          setVoiceAlternatives(result.alternatives.filter(x=>x && x!==result.text));
          setVoiceConfidence(result.confidence);
          setTranscriptReview(true);
          setVoiceStatus(result.confidence && result.confidence < 0.65 ? copy('transcriptWarning') : copy('transcriptReady'));
        }
        setListening(false);
      };
      r.onerror=(event)=>{setListening(false);setVoiceStatus(`${copy('micError')}${event?.error?` (${event.error})`:''}`)};
      r.onend=()=>setListening(false);
      r.start();
    }catch{setListening(false);setVoiceStatus(copy('micError'));}
  };

  const speak=()=>{
    if(!result?.answer)return;
    if(!('speechSynthesis' in window)){setVoiceStatus(copy('listenError'));return;}
    window.speechSynthesis.cancel();
    const voiceModel=pickVoice(language,voices);
    const u=new SpeechSynthesisUtterance(result.answer);
    u.lang=speechLocale(language); u.rate=.9; if(voiceModel) u.voice=voiceModel;
    u.onerror=()=>setVoiceStatus(copy('listenError'));
    window.speechSynthesis.speak(u);
  };
  const analyzeImage=async()=>{
    if(!image||busy)return;
    setBusy(true);
    try{const r=await diagnose(image,context.crop,language);setResult({...r,answer:r.visual_findings.join(' '),response_language:language,cards:[{key:'disease',title:r.response_language==='hi-IN'?'पौधा-स्वास्थ्य जांच':'Plant-health triage',summary:r.visual_findings.join(' '),steps:r.next_steps,confidence:r.confidence,severity:'warning'}]});setImage(null);}catch{setVoiceStatus(copy('backendUnavailable'))}finally{setBusy(false)}
  };

  return <div className="appShell">
    <aside className={`sidebar ${mobileOpen?'open':''}`}>
      <div>
        <div className="brand"><div className="brandMark"><FaSeedling/></div><div><div className="brandName">AgriSakhi</div><div className="brandSub">Farm decision companion</div></div></div>
        <div className={`statusPill ${online?'online':''}`}><FaCircle/> {online?copy('connected'):copy('offline')}</div>
        <nav><a href="#ask" onClick={()=>setMobileOpen(false)}><FaPaperPlane/> {copy('ask')}</a><a href="#result" onClick={()=>setMobileOpen(false)}><FaChartLine/> {copy('advice')}</a><a href="#history" onClick={()=>setMobileOpen(false)}><FaHistory/> {copy('history')}</a><a href="#safety" onClick={()=>setMobileOpen(false)}><FaShieldAlt/> {copy('safety')}</a></nav>
      </div>
      <div className="sidebarFoot"><strong>{copy('evidence')}</strong><span>{copy('evidenceSub')}</span></div>
    </aside>
    {mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)}/>} 
    <main className="main">
      <header className="topbar">
        <button className="iconBtn mobileOnly" onClick={()=>setMobileOpen(v=>!v)} aria-label="Menu">{mobileOpen?<FaTimes/>:<FaBars/>}</button>
        <div><div className="eyebrow">{copy('eyebrow')}</div><h1>{copy('heroTitle')}</h1></div>
        <div className="headerMeta"><span><FaWifi/> {online?copy('online'):copy('offline')}</span><span><FaShieldAlt/> {system==='ready'?copy('apiReady'):copy('localFallback')}</span></div>
      </header>

      <section className="heroGrid" id="ask">
        <div className="heroCopy"><div className="chip"><FaLeaf/> {copy('chip')}</div><h2>{copy('heroSub')}</h2><p>{copy('heroBody')}</p><div className="quickGrid">{QUICK_PROMPTS.map((p)=><button key={p} className="quick" onClick={()=>submit(null,p)}>{p}</button>)}</div></div>
        <div className="composerCard">
          <div className="composerHead"><div><span className="sectionTag">{copy('askTag')}</span><h3>{copy('farmQuestion')}</h3></div><span className="langBadge">{lang.nativeLabel}</span></div>
          <form onSubmit={submit}>
            <textarea value={query} onChange={e=>setQuery(e.target.value)} placeholder={copy('placeholder')} aria-label={copy('question')} />
            <div className="contextGrid">
              <Select label={copy('crop')} value={context.crop} values={info.crops||FALLBACK_INFO.crops} onChange={v=>setContext(s=>({...s,crop:v}))}/>
              <Select label={copy('region')} value={context.region} values={info.regions||FALLBACK_INFO.regions} onChange={v=>setContext(s=>({...s,region:v}))}/>
              <Select label={copy('soil')} value={context.soil} values={info.soils||FALLBACK_INFO.soils} onChange={v=>setContext(s=>({...s,soil:v}))}/>
              <Select label={copy('weather')} value={context.weather} values={info.weathers||FALLBACK_INFO.weathers} onChange={v=>setContext(s=>({...s,weather:v}))}/>
              <label className="field fieldWide"><span>{copy('language')}</span><select value={language} onChange={e=>setLanguageSafe(e.target.value)}>{LANGUAGES.map(x=><option key={x.code} value={x.code}>{x.nativeLabel} — {x.label}</option>)}</select></label>
            </div>
            {voiceStatus&&<div className={`voiceStatus ${transcriptReview?'review':''}`} role="status"><FaExclamationTriangle/> {voiceStatus}</div>}
            {transcriptReview&&<div className="transcriptHint"><FaCheckCircle/> {copy('transcriptReady')}{voiceConfidence>0&&<small> · {copy('transcriptConfidence')}: {Math.round(voiceConfidence*100)}%</small>}</div>}
            {voiceAlternatives.length>0&&<div className="transcriptAlternatives"><span>{copy('alternateTranscript')}</span>{voiceAlternatives.slice(0,2).map((alt,i)=><button type="button" key={`${alt}-${i}`} onClick={()=>{setQuery(normalizeTranscript(alt,context));setVoiceAlternatives([])}}>{copy('useAlternative')} “{alt}”</button>)}</div>}
            <div className="composerActions">
              <button type="button" className={`softBtn ${listening?'active':''}`} onClick={voice} disabled={busy}><FaMicrophone/> {listening?copy('listening'):copy('speak')}</button>
              <label className="softBtn"><FaImage/> {copy('photo')}<input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>setImage(e.target.files?.[0]||null)}/></label>
              {image&&<button type="button" className="filePill" onClick={analyzeImage} disabled={busy}>{image.name.slice(0,20)} • {copy('analyze')}</button>}
              <button className="sendBtn" disabled={busy||!query.trim()}>{busy?copy('working'):copy('askAgri')} <FaPaperPlane/></button>
            </div>
          </form>
        </div>
      </section>

      <section className="trustStrip"><Trust icon={<FaCloudSun/>} title={copy('weatherAware')} text={copy('weatherAwareText')}/><Trust icon={<FaChartLine/>} title={copy('marketAware')} text={copy('marketAwareText')}/><Trust icon={<FaShieldAlt/>} title={copy('conservative')} text={copy('conservativeText')}/></section>

      <section id="result" className="resultsSection"><div className="sectionHeading"><div><span className="sectionTag">{copy('adviceTag')}</span><h3>{copy('fieldReady')}</h3></div>{result&&<button className="speakBtn" onClick={speak}><FaVolumeUp/> {copy('listen')}</button>}</div>{!result?<EmptyResult copy={copy}/>:<Result result={result} language={language} copy={copy}/>}</section>

      <section id="history" className="historySection"><div className="sectionHeading"><div><span className="sectionTag">{copy('memoryTag')}</span><h3>{copy('recent')}</h3></div></div><div className="historyList">{history.length===0?<div className="emptySmall">{copy('emptyHistory')}</div>:history.map((h,i)=><button className="historyItem" key={`${h.at}-${i}`} onClick={()=>{setResult(h.result);setQuery(h.query);setLanguageSafe(h.result?.response_language||language)}}><span>{h.query}</span><small>{new Date(h.at).toLocaleString()}</small></button>)}</div></section>

      <section id="safety" className="safetySection"><div><span className="sectionTag">{copy('safetyTag')}</span><h3>{copy('safetyTitle')}</h3><p>{copy('safetyBody')}</p></div><div className="safetyBadge"><FaShieldAlt/><span>{copy('decisionSupport')}<br/><strong>{copy('notSubstitute')}</strong></span></div></section>
      <footer>{copy('footer')}</footer>
    </main>
  </div>;
}

function Select({label,value,values,onChange}){const items=values||[];return <label className="field"><span>{label}</span><select value={value||'Auto'} onChange={e=>onChange(e.target.value)}><option value="Auto">Auto</option>{items.filter(v=>v!=='Auto').map(v=><option key={v} value={v}>{v}</option>)}</select></label>}
function Trust({icon,title,text}){return <div className="trust"><div className="trustIcon">{icon}</div><div><strong>{title}</strong><span>{text}</span></div></div>}
function EmptyResult({copy}){return <div className="emptyResult"><div><div className="emptyIcon"><FaLeaf/></div><h4>{copy('fieldReady')}</h4><p>{copy('noResultBody')}</p></div></div>}
function Result({result,language,copy}){const cards=result.cards||[];return <div className="resultShell"><div className="resultHero"><div><span className="sectionTag">{result.response_language||language}</span><h4>{result.answer}</h4></div><div className="confidence"><span>{copy('confidence')}</span><strong>{Math.round((result.confidence??0)*100)}%</strong><small>{copy('moderate')}</small></div></div><div className="cardGrid">{cards.map(card=><div className={`adviceCard ${card.severity==='warning'?'warning':''}`} key={card.key}><div className="adviceCardHead"><div className="adviceTitle">{card.severity==='warning'?<FaExclamationTriangle/>:<FaCheckCircle/>}{card.title}</div><span>{Math.round((card.confidence??0)*100)}%</span></div><p>{card.summary}</p><ol>{(card.steps||[]).map(step=><li key={step}>{step}</li>)}</ol>{card.citation&&<div className="citation"><span>{card.citation.label}</span><small>{card.citation.source} • {card.citation.freshness}</small></div>}</div>)}</div><div className="resultMeta"><div><strong>{copy('freshness')}</strong><span>{result.generated_at?new Date(result.generated_at).toLocaleString():'—'}</span></div><div><strong>{copy('responseLanguage')}</strong><span>{languageByCode(result.response_language||language).nativeLabel} — {languageByCode(result.response_language||language).label}</span></div><div><strong>{copy('risk')}</strong><span>{(result.risk_flags||[]).join(' ')||'—'}</span></div><div><strong>{copy('escalation')}</strong><span>{result.escalation||'—'}</span></div></div></div>}

export default App;
