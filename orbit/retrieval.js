// Keep remote text separate from the trusted catalog. Only persist snapshots
// for bookmarks and plans, and validate them again on every reload.
const webItems=new Map();
const searchState={status:null,pending:null,items:[],phase:"idle",key:"",highlight:null,question:"",mode:"off"};
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeDate=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value));
function webItem(raw){
  if(!raw||![1,2,3].includes(raw.kind)||typeof raw.title!=="string"||
    typeof raw.excerpt!=="string"||typeof raw.url!=="string"||raw.url.length>600||
    !raw.title.trim()||!raw.excerpt.trim()||!Number.isFinite(raw.checked))return null;
  let u;
  try{u=new URL(raw.url)}catch{return null}
  if(u.protocol!=="https:"||u.username||u.password||u.port||u.hostname!==raw.source||
     !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(u.hostname))return null;
  const canonical=u.href.replace(/\/$/,"");
  const original=catalog.find(c=>c.url.replace(/\/$/,"")===canonical);
  const id=original?.id||"web-"+btoa(canonical).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"");
  const snapshot={url:u.href,title:raw.title.slice(0,160),source:u.hostname,kind:raw.kind,
    checked:raw.checked,due:safeDate(raw.due)?raw.due:null,excerpt:raw.excerpt.slice(0,500),directory:raw.directory===true};
  const stamp=new Date(snapshot.checked*1000);
  if(!Number.isFinite(stamp.valueOf()))return null;
  const date=stamp.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
  const label=snapshot.directory?"Directory":"Source";
  return {...original,id,snapshot,title:escapeText(snapshot.title),org:u.hostname.replace(/^www\./,""),
    url:escapeText(u.href),type:raw.kind,checked:date,deadline:snapshot.due,cutoff:null,
    time:raw.kind===3?"Check availability":"Check dates",
    about:escapeText(snapshot.excerpt),level:original?.level||"Check requirements",topics:original?.topics||[],
    fact:["globe",label],fit:original?.fit||(raw.kind===3?
      "Check the source for prerequisites, access, and any course fees.":
      "Confirm the application cycle, eligibility and deadline with the provider before applying."),
    tasks:original?.tasks||(raw.kind===3?["Review prerequisites and costs.","Choose a lesson or exercise.","Save a sample of your work."]:
      ["Confirm eligibility and dates on the provider’s site.","List required materials.","Prepare and review your application.","Submit through the provider’s official site."])};
}
function webSnapshotData(){
  const keep=new Set([...data.saved,...Object.keys(data.plans)]);
  return [...webItems.values()].filter(o=>keep.has(o.id)).map(o=>o.snapshot);
}
function sourceLink(o,text){
  return '<a class="source-link" href="'+o.url+'" target="_blank" rel="noopener noreferrer">'+text+icon("arrow-up-right")+'</a>';
}
function snapshotInfo(o){
  return '<p class="checked">'+(o.snapshot.directory?"Third-party directory":"Web source")+' · Checked '+o.checked+'</p>';
}
function requestData(){
  const p=data.profile;
  return {q:query.value.trim(),kind:type,level:filters.level||p.level,topics:filters.topics.length?filters.topics:p.topics,
    goals:p.goals||[],skills:p.skills||[]};
}
function stopSearch(){
  searchState.pending?.abort();
  Object.assign(searchState,{pending:null,phase:"idle",items:[],highlight:null,question:"",key:""});
  for(const id of webItems.keys())if(!data.saved.includes(id)&&!data.plans[id]&& !modal.open)webItems.delete(id);
}
function scheduleSearch(force=false){
  if(page||location.protocol==="file:")return;
  const payload=requestData();
  const signature=JSON.stringify(payload);
  if(searchState.key===signature&&(!force||searchState.pending))return;
  stopSearch();
  if(!force&&!payload.q&&!type&&!filters.level&&!filters.topics.length&&!hasPreferences()){
    render();return;
  }
  if(!force&&!searchState.status){render();return}
  const controller=new AbortController();
  Object.assign(searchState,{key:signature,pending:controller,phase:"loading"});
  render();
  runLookup(signature,controller);
}
async function runLookup(body,controller){
  const timer=setTimeout(()=>controller.abort(),45000);
  try{
    const response=await fetch("/api/search",{method:"POST",headers:{"Content-Type":"application/json"},body,signal:controller.signal});
    if(!response.ok)throw new Error(response.status);
    const result=await response.json();
    if(searchState.pending!==controller)return;
    if(!Array.isArray(result.matches)||!Number.isInteger(result.indexed))throw new Error("Invalid response");
    const incoming=result.matches.slice(0,4).map(webItem);
    const valid=new Map();
    for(const o of incoming){
      if(!o||valid.has(o.id))continue;
      valid.set(o.id,o);webItems.set(o.id,o);
    }
    const h=result.highlight;
    const source=Number.isInteger(h?.source)?incoming[h.source-1]:null;
    const highlight=source&&typeof h.quote==="string"&&h.quote.trim()&&source.snapshot.excerpt.includes(h.quote)?
      {item:source,quote:h.quote}:null;
    Object.assign(searchState,{phase:"ready",items:[...valid.values()],highlight,
      question:highlight&&typeof result.question==="string"?result.question.slice(0,240):"",
      mode:result.web,status:{indexed:result.indexed,updated:result.updated,brave:result.brave}});
    if(data.saved.length||Object.keys(data.plans).length)persist();
  }catch(error){
    if(searchState.pending!==controller)return;
    searchState.phase=error.message==="429"?"busy":"failed";
  }finally{
    clearTimeout(timer);
    if(searchState.pending===controller){searchState.pending=null;render()}
  }
}
function renderWeb(){
  const section=$("#webPanel"),s=searchState;
  section.hidden=page!==0;
  if(page)return;
  const n=s.status?.indexed;
  const index=Number.isInteger(n)?n.toLocaleString("en-US")+" pages indexed"+(s.status.updated?"":" · Index warming up"):"";
  let message="",action="",detail="";
  if(location.protocol==="file:")message="Local catalog · Run the Orbit server for web search.";
  else if(s.phase==="loading")message="Searching sources and checking passages…";
  else if(s.phase==="failed"||s.phase==="busy"){
    message=(s.phase==="busy"?"Search is busy.":"Couldn’t reach web search.")+" Showing catalog results.";
    action="Retry";
  }else if(s.phase==="ready"){
    const count=s.items.length;
    message=count?count+" web match"+(count===1?"":"es")+" · "+index:"No web matches found. Try a broader search.";
    if(s.mode==="unavailable")message+=" · Extended search unavailable";
    if(s.highlight){
      const {item,quote}=s.highlight;
      detail='<div class="evidence"><div><h3>'+icon("quotes")+'Source highlight</h3><blockquote>“'+escapeText(quote)+'”</blockquote>'+
        sourceLink(item,item.title+" · "+item.org)+'</div>'+
        (s.question?'<div class="followup"><h3>'+icon("lightbulb")+'AI question to ask the provider</h3><p>'+escapeText(s.question)+'</p></div>':"")+'</div>';
    }
    action="Refresh";
  }else if(s.status){
    message=index+(s.status.brave?" · Extended search enabled":"");
    action=query.value.trim()?"Search the web":"Find web matches";
  }else if(s.status===false){
    message="Catalog only · Web search unavailable";action="Retry";
  }else message="Connecting to web search…";
  if(s.status?.brave&&s.phase!=="idle")message+=" · Extended search enabled";
  section.innerHTML='<div class="web-line"><span>'+icon(s.phase==="loading"?"circle-notch":"globe")+message+'</span>'+
    (action?'<button type="button" class="link" id="retryWeb">'+action+'</button>':"")+'</div>'+detail;
  section.setAttribute("aria-busy",String(s.phase==="loading"));
  if(action)$("#retryWeb").onclick=()=>scheduleSearch(true);
}
async function connectSearch(){
  if(location.protocol==="file:")return;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),7000);
  try{
    const resp=await fetch("/api/status",{signal:controller.signal,cache:"no-store"});
    if(!resp.ok)throw new Error();
    const status=await resp.json();
    if(!Number.isInteger(status.indexed))throw new Error();
    searchState.status=status;
    if(!directory.hidden&&!page&&!query.value&&!searchState.key)scheduleSearch();
  }catch{if(!searchState.status)searchState.status=false}
  finally{
    clearTimeout(timeout);
    if(!directory.hidden)renderWeb();
  }
}
