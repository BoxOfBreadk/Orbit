const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const icon=n=>icons[n];
const modal=$("#dialog"), sort=$("#sort"), query=$("#query");
all("[data-i]").forEach(i=>i.innerHTML=icon(i.dataset.i));
const types=["All","Scholarship","Internship","Resource"];
const levels=["Grade 9","Grades 10 & 11","High school senior","College"];
logos.space=logos.nasa;
const interests=[...new Set(catalog.flatMap(item=>item.topics))].sort();
const find=id=>webItems.get(id)||catalog.find(o=>o.id===id);
const key="orbit-planner-v1";
let data={saved:[],plans:{},profile:{name:"",level:"",topics:[]}};
let volatile=false;
try{
  const old=JSON.parse(localStorage.getItem(key))||{}, p=old.profile||{};
  const list=v=>Array.isArray(v)?v.filter(x=>typeof x==="string"):[];
  data.profile={
    name:typeof p.name==="string"?p.name.slice(0,24):"",
    level:levels.includes(p.level)?p.level:"",
    topics:list(p.topics).filter(t=>interests.includes(t)),
    goals:list(p.goals).filter(t=>types.includes(t)),
    skills:list(p.skills), updates:typeof p.updates==="string"?p.updates:""
  };
  if(Array.isArray(old.web))for(const raw of old.web){
    const o=webItem(raw);
    if(o)webItems.set(o.id,o);
  }
  data.saved=list(old.saved).filter(find);
  for(const [id,plan] of Object.entries(old.plans||{})){
    if(find(id)&&plan)data.plans[id]={date:/^\d{4}-\d{2}-\d{2}$/.test(plan.date)?plan.date:"",done:Array.isArray(plan.done)?plan.done.filter(n=>Number.isInteger(n)&&n>=0&&n<find(id).tasks.length):[]};
  }
  if(["done","skipped"].includes(old.onboarding))data.onboarding=old.onboarding;
}catch(e){volatile=!(e instanceof SyntaxError)}
let page=0,type=0,filters={level:"",topics:[]},timer;
function persist(){
  try{localStorage.setItem(key,JSON.stringify({...data,web:webSnapshotData()}))}catch{volatile=true}
}
function notify(msg){
  clearTimeout(timer);
  $("#toast").textContent=volatile?"Browser storage unavailable. Changes last only for this session.":msg;
  $("#toast").hidden=false;
  timer=setTimeout(()=>$("#toast").hidden=true,2700);
}
function dateText(s){
  return new Date(s+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
}
function today(){
  const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}
function timing(o,long=false){
  if(!o.deadline)return o.time;
  return (o.deadline<today()?"Closed ":"Due ")+dateText(o.deadline)+(long&&o.cutoff?" at "+o.cutoff+" ("+o.time+")":"");
}
function levelFit(o,level){
  return !level||o.level==="All levels"||o.level==="Varies by program"||
    (o.level==="Seniors & college"&&levels.indexOf(level)>=2)||
    (o.level==="Grades 4 to 11"&&levels.indexOf(level)<2)||
    (o.level==="Grades 10 & 11"&&level===o.level)||
    (o.level==="Grades 9 to 12"&&level!=="College")||
    (o.level==="High school seniors"&&level==="High school senior");
}
function hasPreferences(){
  const p=data.profile;
  return !!(p.level||p.topics.length||p.goals?.length||p.skills?.length);
}
function reasons(o){
  const p=data.profile, match=o.topics.filter(t=>p.topics.includes(t));
  if(p.level&&levelFit(o,p.level)&&o.level!=="Varies by program"&&o.level!=="All levels")match.push(p.level);
  if(p.goals?.includes(types[o.type]))match.unshift(types[o.type]);
  for(const skill of p.skills||[])if(skillMatches[skill]?.includes(o.id))match.push(skill);
  return match;
}
function score(o){
  const p=data.profile;
  const school=levelFit(o,p.level)?0:-100;
  const goal=p.goals?.includes(types[o.type])?30:0;
  return school+goal+reasons(o).length*2;
}
function logo(o){
  if(o.snapshot&&!logos[o.id])return '<span class="logo web-logo">'+icon(["","graduation-cap","briefcase","books"][o.type])+'</span>';
  return logos[o.id]?'<img class="logo '+o.id+'" src="'+logos[o.id]+'" alt="">':'<span class="logo letter">TGS</span>';
}
function badge(o){return '<span class="badge b'+o.type+'">'+types[o.type]+'</span>'}
function mark(o){
  const s=data.saved.includes(o.id);
  return '<button class="mark" data-save="'+o.id+'" aria-label="'+(s?"Unsave ":"Save ")+o.title+'" aria-pressed="'+s+'">'+icon(s?"bookmark-simple-fill":"bookmark-simple")+'</button>';
}
function facts(o){
  if(o.snapshot)return snapshotInfo(o);
  return '<div class="facts"><span>'+icon(o.fact[0])+o.fact[1]+'</span><span>'+icon("graduation-cap")+o.level+'</span></div>';
}
function card(o){
  const p=data.plans[o.id], plan=page===2;
  let text=timing(o);
  if(plan&&p.date)text="Target "+dateText(p.date);
  const r=levelFit(o,data.profile.level)?reasons(o):[];
  return '<article'+(o.snapshot?' class="web-card"':'')+'><div class="card-top">'+logo(o)+badge(o)+mark(o)+'</div>'+
    '<h2>'+o.title+'</h2><p class="org">'+o.org+'</p>'+
    (o.snapshot&&!plan?'<p class="passage">'+o.about+'</p>':"")+
    (plan?'<div class="progress">'+p.done.length+' of '+o.tasks.length+' steps done<div class="prg"><div style="width:'+100*p.done.length/o.tasks.length+'%"></div></div></div>':facts(o))+
    (sort.value==="For you"&&r.length?'<div class="why">Matches '+r.join(" · ")+'</div>':"")+
    '<div class="card-end"><span>'+icon(o.type===3&&!p?.date?"clock":"calendar-blank")+text+'</span><button class="link" data-open="'+o.id+'" aria-label="View '+o.title+'">'+(plan?"Checklist":"Details")+icon("arrow-right")+'</button></div></article>';
}
function render(){
  const p=data.profile;
  $("#username").textContent=p.name||"My profile";
  $("#avatar").innerHTML=icon("user-fill");
  if(p.name)$("#avatar").textContent=Array.from(p.name)[0].toUpperCase();
  all("[data-page]").forEach(b=>{
    if(+b.dataset.page===page)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");
  });
  $("#hero").hidden=page!==0;
  $("#heading").hidden=!page;
  if(page)$("#heading").innerHTML=page===1?"<h1>Saved opportunities</h1><p>Open a bookmark to see the requirements or add it to your plan.</p>":"<h1>My plan</h1><p>Open a checklist to set a target date and track your next steps.</p>";
  all("[data-type]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.type===type));
  $("#sortLabel").textContent=sort.value==="Featured"&&page===2?"Target date":sort.value;
  sort.options[0].textContent=page===2?"Target date":"Featured";
  const count=Number(!!filters.level)+filters.topics.length;
  $("#filter span").textContent=count?"Filters ("+count+")":"Filters";
  $("#filter").classList.toggle("active",!!count);
  const normalize=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const terms=normalize(query.value).trim().split(/\s+/);
  const base=page===0?catalog:(page===1?data.saved:Object.keys(data.plans)).map(find).filter(Boolean);
  const remote=page===0?searchState.items.slice():[];
  const ids=new Set(remote.map(o=>o.id));
  const matches=base.filter(o=>{
    if(ids.has(o.id))return false;
    const haystack=normalize([o.org,o.title,o.level,o.time,...o.fact,...o.topics,o.about,types[o.type]+"s",o.type===3?"learning online":"",o.fit].join(" "));
    return (!type||o.type===type)&&levelFit(o,filters.level)&&
      (!filters.topics.length||o.snapshot&&!o.topics.length||filters.topics.some(t=>o.topics.includes(t)))&&terms.every(w=>haystack.includes(w));
  });
  function order(o){
    const d=o.deadline;
    if(sort.value==="Deadline")return d&&d>=today()?d:"9999";
    if(sort.value==="A to Z")return o.title;
    if(page===2)return data.plans[o.id].date||"9999";
    return "";
  }
  matches.sort((a,b)=>sort.value==="For you"?score(b)-score(a):order(a).localeCompare(order(b)));
  if(["A to Z","Deadline"].includes(sort.value))remote.sort((a,b)=>order(a).localeCompare(order(b)));
  renderWeb();
  let caption="";
  const awaitingWeb=!page&&(searchState.phase==="loading"||searchState.phase==="idle"&&searchState.status&&query.value.trim());
  if(type||query.value.trim()||count)caption=(awaitingWeb?"":(matches.length+remote.length)+" result"+(matches.length+remote.length===1?"":"s"))+' <button data-clear>Clear filters</button>';
  if(sort.value==="For you")caption+='<span>Ranked by profile. Verify eligibility with each provider.</span><button data-profile>Edit profile</button>';
  if(sort.value==="Deadline")caption+="<span>Upcoming deadlines first. Confirm dates with providers.</span>";
  $("#summary").innerHTML=caption;
  let result=remote.map(card).join("");
  if((remote.length||awaitingWeb)&&matches.length)result+='<h2 class="catalog-title">From the Orbit catalog</h2>';
  result+=matches.map(card).join("");
  if(!result&&page===0&&searchState.phase==="loading")result='<p class="waiting">Looking for relevant pages…</p>';
  if(!result&&page===0&&searchState.phase==="idle"&&searchState.status&&query.value.trim())result='<p class="waiting">Press Search to check online sources.</p>';
  if(!result){
    const noItems=!base.length;
    result='<section class="empty">'+icon(noItems?(page===1?"bookmark-simple":"list-checks"):"magnifying-glass")+
      '<h2>'+(noItems?(page===1?"No bookmarks yet":"Start your plan"):"No results found")+'</h2><p>'+
      (noItems?(page===1?"Tap a bookmark to save an opportunity here.":"Open any opportunity and choose Add to plan."):"Try another keyword or remove a filter.")+
      '</p><button class="primary" '+(noItems?'data-page="0"':'data-clear')+'>'+(noItems?"Explore opportunities":"Reset search")+'</button></section>';
  }
  $("#results").innerHTML=result;
}
function clearFilters(){stopSearch();type=0;query.value="";filters={level:"",topics:[]};render();scheduleSearch()}
function navigate(n){
  page=n;sort.selectedIndex=0;
  if(!page&&hasPreferences())sort.value="For you";
  clearFilters();window.scrollTo(0,0);
}
function show(content){
  modal.innerHTML='<div class="modal"><button class="close" aria-label="Close" data-close>'+icon("x")+'</button>'+content+'</div>';
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;modal.querySelector(".close").focus({preventScroll:true});
}
function preferences(isProfile=false){
  const v=isProfile?data.profile:filters;
  show('<h2 id="modalTitle">'+(isProfile?"My profile":"Filter opportunities")+'</h2><p>'+
    (isProfile?"Your school level, interests, goals and skills help rank web results. Your name stays in this browser.":"Filter catalog listings and prioritize web matches by these preferences. Check individual providers for eligibility.")+
    '</p><form id="preferences">'+(isProfile?'<label class="field">First name or nickname (optional)<input maxlength="24" name="nick" autocomplete="off"></label>':"")+
    '<label class="field">School level<select name="level"><option value="">Any level</option>'+
    levels.map(l=>'<option '+(v.level===l?"selected":"")+'>'+l+'</option>').join("")+
    '</select></label><fieldset><legend>Interests</legend><div class="choices">'+
    interests.map(t=>'<label><input type="checkbox" name="topic" value="'+t+'" '+(v.topics.includes(t)?"checked":"")+'><span>'+t+'</span></label>').join("")+
    '</div></fieldset><div class="actions"><button type="button" class="secondary" id="reset">Reset</button><button type="button" class="primary">'+(isProfile?"Save profile":"Apply filters")+'</button></div></form>');
  const form=$("#preferences");
  if(isProfile){
    form.elements.nick.value=v.name;
    const details=document.createElement("div");
    details.className="quiz-link";
    const summary=document.createElement("p");
    summary.textContent=[...(v.goals||[]),...(v.skills||[]),v.updates?"Newsletter preference · "+v.updates:""].filter(Boolean).join(" · ");
    const edit=document.createElement("button");
    edit.type="button";edit.id="editQuiz";edit.className="link";
    edit.textContent=data.onboarding==="done"?"Edit quiz answers":"Take the quiz";
    edit.onclick=()=>{modal.close();startQuiz(true)};
    details.append(summary,edit);
    form.prepend(details);
  }
  $("#reset").onclick=()=>{form.elements.level.value="";all("[name=topic]").forEach(c=>c.checked=false);if(isProfile)form.elements.nick.value=""};
  form.onsubmit=e=>e.preventDefault();
  form.onkeydown=e=>{if(e.key==="Enter"&&e.target.name==="nick"){e.preventDefault();$("#preferences .primary").click()}};
  $("#preferences .primary").onclick=e=>{
    e.preventDefault();
    const fields=new FormData(form);
    const value={level:fields.get("level"),topics:fields.getAll("topic")};
    if(isProfile){
      data.profile={...data.profile,...value,name:fields.get("nick").trim()};persist();
      sort.selectedIndex=hasPreferences()?1:0;
      notify("Profile saved");
    }else filters=value;
    modal.close();render();scheduleSearch();
  };
}
function detail(id,back=""){
  const o=find(id),p=data.plans[id], prep=find(o.prep);
  const steps=o.tasks.map((t,i)=>p?'<label class="checkrow"><input type="checkbox" data-step="'+i+'" '+(p.done.includes(i)?"checked":"")+'><span>'+t+'</span></label>':'<li>'+t+'</li>').join("");
  show((back?'<button class="link back" data-open="'+back+'">'+icon("arrow-left")+'Back to '+find(back).title+'</button>':"")+
    '<div class="card-top">'+logo(o)+badge(o)+'</div><h2 id="modalTitle">'+o.title+'</h2><p class="org">'+o.org+'</p>'+facts(o)+
    '<p class="timing">'+timing(o,true)+'</p><p>'+o.about+'</p><h3>'+(o.type===3?"Who it’s for":"Eligibility overview")+'</h3><p>'+o.fit+'</p>'+
    (p?'<label class="field">Personal target date<input type="date" id="target" value="'+p.date+'"></label><h3>My checklist</h3>'+steps:
    '<h3>Suggested steps</h3><ol>'+steps+'</ol>')+
    (prep?'<button class="prep" data-open="'+prep.id+'" data-back="'+id+'">'+icon("book-open")+'<span>Prep resource · '+prep.title+'</span>'+icon("arrow-right")+'</button>':"")+
    '<div class="actions"><button id="plan" class="secondary">'+icon(p?"check":"plus")+(p?"Done":"Add to plan")+'</button>'+
    '<a class="primary" rel="noopener noreferrer" target="_blank" href="'+o.url+'">'+(o.snapshot?"Open source":o.type===3?"Open resource":"Official site")+icon("arrow-up-right")+'</a></div>'+
    (p?'<button class="remove" id="remove">Remove from plan</button>':""));
  $("#plan").onclick=()=>{
    if(p){modal.close();return}
    data.plans[id]={date:"",done:[]};persist();render();detail(id,back);
    $("#target").focus();
  };
  if(p){
    $("#target").onchange=e=>{p.date=e.target.value;persist();render()};
    all("[data-step]").forEach(c=>c.onchange=()=>{
      p.done=all("[data-step]:checked").map(el=>+el.dataset.step);persist();render();
    });
    $("#remove").onclick=()=>{
      show('<h2 id="modalTitle">Remove from plan?</h2><p>This clears your target date and checklist for '+o.title+'. Bookmarks stay saved.</p><div class="actions"><button class="secondary" data-open="'+id+'">Cancel</button><button class="primary" id="confirm">Remove</button></div>');
      $("#confirm").onclick=()=>{delete data.plans[id];persist();modal.close();render();notify("Removed from your plan")};
    };
  }
}
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  const d=b.dataset;
  if("page" in d)navigate(+d.page);
  else if("type" in d){type=+d.type;render();scheduleSearch()}
  else if(d.open)detail(d.open,d.back);
  else if("clear" in d)clearFilters();
  else if("profile" in d)preferences(true);
  else if("close" in d)modal.close();
  else if(d.save){
    const id=d.save,s=data.saved.includes(id);
    data.saved=s?data.saved.filter(x=>x!==id):[...data.saved,id];
    persist();render();notify(s?"Removed from Saved":"Added to Saved");
    ($('[data-save="'+id+'"]')||$('[data-page="1"]')).focus({preventScroll:true});
  }
});
modal.onclick=e=>{if(e.target===modal)modal.close()};
$("#home").onclick=()=>navigate(0);
$("#user").onclick=()=>preferences(true);
$("#filter").onclick=()=>preferences();
$("#about").onclick=()=>show('<h2 id="modalTitle">About Orbit</h2><p>Orbit is a student project for Cosmo Hacks. Orbit combines a curated catalog with search across selected provider websites and directories. Highlights quote the source. AI suggests a question you can ask the provider. Results do not establish eligibility. Opening dates, availability, costs and eligibility can change. Use the official links to check details and apply.</p><p>Suggested checklists are planning aids. Ticking a box does not send an application. Target dates are personal goals and do not send reminders.</p><p>Your profile, saved items and plan use this browser’s local storage. The Orbit server receives your search, level, goals, interests and skills. If extended search is enabled, Brave receives the search text and category. Keep personal details out of searches. Clearing site data clears them. Provider names and marks identify the linked sources. Orbit is independent of those organizations.</p>');
sort.onchange=()=>{
  if(sort.value==="For you"&&!hasPreferences()){sort.selectedIndex=0;preferences(true)}
  render();
};
query.oninput=()=>{stopSearch();render();if(!query.value)scheduleSearch()};
$("#runSearch").onclick=()=>{scheduleSearch(true);render();$(".toolbar").scrollIntoView({block:"start"})};
query.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();$("#runSearch").click()}};
const small=matchMedia("(max-width:1060px)");
function updateSearch(){query.placeholder=small.matches?"Search opportunities":"Search by keyword, interest, or organization"}
small.addEventListener("change",updateSearch);updateSearch();
if(volatile)notify("");
