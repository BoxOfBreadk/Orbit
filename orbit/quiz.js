// Links reflect the skills students can practice in each opportunity.
const skillMatches={
  "Coding":["harvard","nasa","mit"],
  "Research":["nih","loc","si","space"],
  "Writing":["awards","carson","owl","loc"],
  "Leadership":["coke","cooke","gates"],
  "Creative design":["awards","met","mit"],
  "Job applications":["owl","si","met"]
};
const topicIcons={"Arts & writing":"paint-brush","Career skills":"briefcase","Community service":"hand-heart","Financial aid":"currency-dollar",Health:"heart",History:"bank",Leadership:"flag",Science:"atom",Technology:"code"};
const questions=[
  {
    field:"level", title:"Where are you in school?",
    hint:"We’ll use your school level to prioritize opportunities.",
    options:levels.map((v,i)=>[v,["9th grade","10th or 11th grade","High school senior","College or university"][i],["backpack","notebook","student","graduation-cap"][i]])
  },
  {
    field:"goals", title:"What are you looking for?", multiple:true,
    hint:"Choose all that apply. We’ll show these first.",
    options:[
      ["Scholarship","Scholarships","graduation-cap","Find funding for your education."],
      ["Internship","Internships","briefcase","Get hands-on work experience."],
      ["Resource","Learning resources","books","Explore free courses and guides."]
    ]
  },
  {
    field:"topics",title:"What interests you?",multiple:true,
    hint:"Pick as many interests as you like.",
    options:interests.map(t=>[t,t,topicIcons[t]||"lightbulb"])
  },
  {
    field:"skills",title:"What would you like to practice?",multiple:true,
    hint:"Choose any skills you’d like to build.",
    options:Object.keys(skillMatches).map((s,i)=>[s,s,["code","flask","pencil-line","users-three","paint-brush","certificate"][i]])
  },
  {
    field:"updates",title:"How often would you like updates?",
    hint:"Choose a newsletter preference for new scholarships and internships. This demo won’t send email.",
    options:[["Weekly","Once a week","calendar-blank"],["Monthly","Once a month","calendar-dots"],["Off","No emails","bell-slash"]]
  }
];
const quiz=$("#quiz"),intro=$("#onboarding"),directory=$("#directory");
let step,draft,editing;
function startQuiz(edit=false){
  step=0;editing=edit;
  draft={goals:[],skills:[],updates:"",...data.profile};
  directory.hidden=true;intro.hidden=false;
  $("#leave").textContent=editing?"Cancel":"Skip for now";
  $(".welcome h2").textContent=editing?"Your preferences":"Welcome to Orbit!";
  if(volatile)$(".storage span").textContent="Browser storage is off. Your answers will only last for this visit.";
  drawQuestion();
}
function checkedValues(){
  return all("#question input:checked").map(input=>input.value);
}
function syncActions(){
  const selected=checkedValues().length>0;
  $("#next").disabled=!selected;
  $("#skip").textContent=selected?"Clear answer":"Skip question";
}
function drawQuestion(){
  const q=questions[step];
  const last=step===questions.length-1;
  $("#stepCount").textContent="Step "+(step+1)+" of "+questions.length;
  $("#progress").innerHTML=questions.map((_,i)=>i<=step?'<span class="filled"></span>':'<span></span>').join("");
  $("#prev").hidden=!step;
  $("#next span").textContent=last?"See my matches":"Continue";
  const choices=q.options.map(([value,label,symbol,desc])=>{
    const selected=q.multiple?draft[q.field].includes(value):draft[q.field]===value;
    return '<label class="option"><input type="'+(q.multiple?"checkbox":"radio")+'" name="answer" value="'+value+'" '+(selected?"checked":"")+'>'+
      '<span class="tile"><span class="pictogram">'+icon(symbol)+'</span><span>'+label+
      (desc?'<small>'+desc+'</small>':'')+'</span><span class="indicator">'+icon("check")+'</span></span></label>';
  }).join("");
  $("#question").innerHTML='<h1 id="prompt" tabindex="-1">'+q.title+'</h1><p id="hint">'+q.hint+'</p>'+
    '<div role="group" aria-labelledby="prompt" aria-describedby="hint" class="options '+(q.options.length>4?"compact":"")+'">'+choices+'</div>';
  syncActions();
  document.title="Orbit | "+q.title;
  $("#prompt").focus({preventScroll:true});
  window.scrollTo(0,0);
}
function rememberStep(){
  const q=questions[step],values=checkedValues();
  draft[q.field]=q.multiple?values:values[0]||"";
}
function showDirectory(){
  intro.hidden=true;directory.hidden=false;
  document.title="Orbit | Student opportunities";
  navigate(0);
}
function advance(){
  rememberStep();
  if(++step<questions.length){drawQuestion();return}
  data.profile=draft;data.onboarding="done";persist();
  showDirectory();
  notify(hasPreferences()?"Your personalized results are ready":"Showing all opportunities");
}
quiz.oninput=syncActions;
quiz.onchange=syncActions;
$("#next").onclick=()=>{if(checkedValues().length)advance()};
quiz.onkeydown=e=>{
  if(e.key==="Enter"&&e.target.matches("input")&&checkedValues().length){e.preventDefault();advance()}
};
$("#prev").onclick=()=>{rememberStep();step--;drawQuestion()};
$("#skip").onclick=()=>{
  if(!checkedValues().length){advance();return}
  all('#question input').forEach(input=>input.checked=false);
  syncActions();
};
$("#leave").onclick=()=>{
  if(editing){
    intro.hidden=true;directory.hidden=false;document.title="Orbit | Student opportunities";
    $("#user").focus();
  }else{
    data.onboarding="skipped";persist();showDirectory();
  }
};
if(location.hash!=="#quiz"&&data.onboarding)showDirectory();
else startQuiz();
