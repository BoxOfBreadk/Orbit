const fs=require("fs");
process.chdir(__dirname);
const read=p=>fs.readFileSync(p,"utf8");
const encode=p=>fs.readFileSync(p).toString("base64");
const icons={},logos={};
for(const n of "planet-fill globe quotes circle-notch backpack notebook student bank hand-heart atom paint-brush code users-three pencil-line flag heart certificate currency-dollar rocket-launch calendar-dots bell-slash lock-key lightbulb compass bookmark-simple list-checks caret-down magnifying-glass squares-four graduation-cap briefcase books sliders-horizontal arrows-down-up map-pin money clock monitor-play buildings book-open flask calendar-blank arrow-right user-fill bookmark-simple-fill x arrow-left check plus arrow-up-right".split(" ")){
  icons[n]=read("node_modules/@phosphor-icons/core/assets/"+(n.endsWith("-fill")?"fill":"regular")+"/"+n+".svg").replace("<svg ",'<svg aria-hidden="true" ');
}
for(const f of fs.readdirSync("assets")){
 if(f==="sky.png")continue;
 logos[f.split(".")[0]]="data:image/"+(f.endsWith(".ico")?"x-icon":"png")+";base64,"+encode("assets/"+f);
}
const vals={
 css:read("style.css").replace("@@sky@@",encode("assets/sky.png")).replace("@@font@@",encode("node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2")),
 icons:JSON.stringify(icons),logos:JSON.stringify(logos),data:read("data.js"),js:read("app.js"),retrieval:read("retrieval.js"),quiz:read("quiz.js"),
 licenses:["@phosphor-icons/core","@fontsource-variable/dm-sans"].map(pkg=>pkg+"\n"+read("node_modules/"+pkg+"/LICENSE")).join("\n").replaceAll("--","- -")
};
fs.writeFileSync("sources.json",JSON.stringify(require("node:vm").runInNewContext(read("data.js")+";catalog.map(({title,org,type,url,topics,level,id})=>({title,org,type,url,topics,level,id}))"),null,2));
fs.writeFileSync("../Orbit.html",read("index.tpl").replace(/@@(\w+)@@/g,(_,name)=>vals[name]));
