// Pages: landing (#home), a mission step (#m3-2) and results (#results)
const app = $("#app"), dlg = $("#move");
const go = h => { if(location.hash==="#"+h) route(); else location.hash=h; };
const SITTINGS = [["Monday",1],["Wednesday",2],["Friday",3],["Next Monday",4],["Next Wednesday",5]];
const stepLink = m => `m${m+1}-${nextStep(m)+1}`;

const EXTRAS = [["A second skill","Teach Claude your report format or your rate cases.",0,0],["Claude's memory","See what it keeps about you, and control it.",1,2],["Email and files","Connect Claude to other services without risking company data.",3,4]];

function landing(){
  document.title = TITLE;
  const n=nextMission(), dc=doneCount(), begun=Object.keys(S.done).length>0;
  const cta = n<0 ? ["results","Open your results"] : [stepLink(n), `${begun?"Continue":"Start"} mission ${n+1}: ${MISSIONS[n].t}`];
  app.innerHTML = `<main class="w">
  <div class="sky"><div class="l"><h1>${TITLE}</h1></div>${RIG}<div class="r"><p>${INTRO}</p><a class="btn" href="#${cta[0]}">${cta[1]}</a><p class="prog">${n<0?"All seven missions done":`${dc} of ${CORE.length} missions done. About ${minutesLeft()} minutes to go`}</p></div></div>
  ${CORE.map((M,i)=>{ const done=missionDone(i), now=i===n, last=!CORE[i+1]||CORE[i+1].sit!==M.sit, open=isOpen(i), part=missionStarted(i)&&!done, label=done?"Do it again":part?"Continue":"Start";
    return `<section class="band ${now?"now":""} ${i===LAST?"dark":""}" style='--b:${ROCK[i][0]};--lit:${ROCK[i][1]};--m:${M.min};--cw:${CASING[M.sit]}px'>
    <div class="l"><div class="pad"><h2>${M.t}</h2><p>${M.does}</p></div></div>
    <div class="bore"><span class="depth">${START[i]} min</span><div class="${done?"case":"open"} ${done&&last?"shoe":""}"></div>${now?BIT:""}</div>
    <div class="r"><div class="pad"><p>You leave with</p><b>${lower(M.gets)}</b><p>${M.min} minutes${done?", done":""}</p>${open?`<a class="btn ${now?"":"plain"}" href="#${done?`m${i+1}-1`:stepLink(i)}" aria-label="${label} mission ${i+1}, ${M.t}">${label}</a>`:`<p class="lock">Opens after mission 1</p>`}</div></div></section>`; }).join("")}
  <section class="side"><h2>Optional sidetracks</h2><p>${MISSIONS[EXTRA].does}</p><div>${EXTRAS.map(([t,d,a,b])=>{ const st=MISSIONS[EXTRA].steps.slice(a,b+1), ok=st.every((x,j)=>stepDone(EXTRA,a+j)); return `<div><h3>${t}</h3><p>${d}</p><p>${st.reduce((q,x)=>q+x.min,0)} minutes${ok?", done":""}</p>${isOpen(EXTRA)?`<a class="btn plain small" href="#m${EXTRA+1}-${a+1}" aria-label="${ok?"Do it again":"Start"}: ${t}">${ok?"Do it again":"Start"}</a>`:`<p class="lock">Opens after mission 1</p>`}</div>`; }).join("")}</div></section>
  <section class="sched"><h2>Five sittings, five casing strings</h2><ol>${SITTINGS.map(([d,k])=>{ const ms=MISSIONS.filter(m=>m.sit===k); return `<li><b>${d}, ${ms.reduce((a,m)=>a+m.min,0)} minutes</b>${ms.map(m=>m.t).join(", then ")}</li>`; }).join("")}</ol><p>Use a laptop for missions 3 to 5 and 7. Use your phone for mission 6. All well data in this course is made up.</p><div class="row"><a class="btn plain" href="#results">See your results</a><button class="btn plain" data-move>Move to another device</button></div></section></main>`;
}

function player(m,i){
  const M=MISSIONS[m], s=M.steps[i], n=M.steps.length, key=m+"_"+i, open=stepDone(m,i)||S.data["o"+key]==="1";
  stepChanged(m,i);
  document.title = `${s.t}, ${M.t}`;
  app.innerHTML = `<header class="hdr"><a href="#home"><span class="wide">Course outline</span><span class="slim">Outline</span></a><b>${M.t}</b><span class="at"><span class="wide">Step ${i+1} of ${n}, ${s.min} min</span><span class="slim" aria-label="Step ${i+1} of ${n}">${i+1} of ${n}</span></span><div class="track" aria-hidden="true">${M.steps.map((x,j)=>`<i class="${stepDone(m,j)?"ok":""} ${j===i?"at2":""}" style="flex:${x.min}"></i>`).join("")}</div></header><div class="play ${m===LAST?"dark":""}" style='--b:${ROCK[m][0]};--lit:${ROCK[m][1]}'>
  <nav class="shaft" aria-label="Steps in this mission">${M.steps.map((x,j)=>`<a href="#m${m+1}-${j+1}" class="${stepDone(m,j)?"case":"open"} ${j===i?"now":""}" style="flex:${x.min}" ${j===i?'aria-current="step"':""} aria-label="Step ${j+1}: ${x.t}${stepDone(m,j)?", done":""}">${j===i?BIT:""}</a>`).join("")}</nav>
  <main class="work"><h1 tabindex="-1">${s.t}</h1><details class="learn ${open?"":"fresh"}" ${open?"":"open"}><summary>Read the explanation again</summary><div>${learnHTML(LEARN[s.t])}</div></details>${open?"":`<div class="row"><button class="btn try">Try it</button></div>`}<section class="turn" ${open?"":"hidden"}><h2 tabindex="-1">Your turn</h2><p class="lead">${s.lead}</p><div class="body k-${s.type}"></div></section>
  <footer>${i?`<a class="btn plain" href="#m${m+1}-${i}">Back</a>`:`<a class="btn plain" href="#home">Back</a>`}<button class="btn go"></button><span class="hint"></span></footer></main></div>`;
  const btn=$(".go"), hint=$(".hint");
  const ready=()=>{ btn.disabled=!stepDone(m,i); btn.textContent=i<n-1?"Continue":M.opt?"Back to the outline":"Finish mission"; if(stepDone(m,i)) hint.textContent=""; };
  const api={ done(){ if(!stepDone(m,i)){ markStep(m,i); $$(".shaft a")[i].className="case now"; $$(".track i")[i].classList.add("ok"); $$(".shaft a")[i].setAttribute("aria-label",`Step ${i+1}: ${s.t}, done`); } ready(); }, hint(t){ if(!stepDone(m,i)) hint.textContent=t; } };
  const begin=()=>{ hint.textContent="Finish the exercise to continue"; STEP[s.type]($(".body"), s, api, key); };
  if(open) begin(); else { hint.textContent="Read this first, then choose Try it";
    $(".try").onclick=e=>{ S.data["o"+key]="1"; save(); e.target.parentNode.remove(); const d=$(".learn"); d.classList.remove("fresh"); d.open=false; $(".turn").hidden=false; begin(); const h=$(".turn h2"); focusOn(h); scrollTo(0,Math.max(0,d.getBoundingClientRect().top+scrollY-70)); }; 
    $(".learn summary").onclick=e=>{ if($(".learn").classList.contains("fresh")) e.preventDefault(); }; }
  btn.onclick=()=>{ if(i<n-1) go(`m${m+1}-${i+2}`); else if(M.opt) go("home"); else missionDone(m) ? go(`done${m+1}`) : go(stepLink(m)); };
  ready();
}

function finished(m){
  const M=MISSIONS[m], n=nextMission(); document.title=`${M.t} done`;
  const nx = n<0 ? ["results","See everything you made"] : [stepLink(n),`${missionStarted(n)?"Continue":"Start"} mission ${n+1}: ${MISSIONS[n].t}`];
  app.innerHTML=`<main class="finish ${m===LAST?"dark":""}" style='--b:${ROCK[m][0]};--lit:${ROCK[m][1]}'><div class="hole"><div style="height:${(START[m]+M.min)/TOTAL*100}%">${BIT}</div></div><div><h1 tabindex="-1">${n<0?"You reached the reservoir":`${START[m]+M.min} minutes deep`}</h1><p>${M.t} is done. You now have ${lower(M.gets).replace("your data","your own data")}.</p><div class="row"><a class="btn" href="#${nx[0]}">${nx[1]}</a>${n<0?`<a class="btn plain" href="#m${EXTRA+1}-1">Optional extras</a>`:""}<a class="btn plain" href="#home">Course outline</a></div></div></main>`;
}

function results(){
  document.title="Your results";
  const where=["On this page","In your prompt library","Your Word file from Claude","Your Excel file from Claude","Your PowerPoint file from Claude","In your Claude chat","In your Claude Project and your skills list"];
  const lib=Object.keys(PROMPTS).filter(k=>k!=="weak"&&missionStarted(PROMPTS[k].m-1)&&isOpen(PROMPTS[k].m-1)).sort((a,b)=>PROMPTS[a].m-PROMPTS[b].m);
  app.innerHTML=`<main class="results"><header><a href="#home">Course outline</a></header><h1 tabindex="-1">Your results</h1>
  <ol class="made">${CORE.map((M,i)=>`<li class="${missionDone(i)?"yes":""}" style="--b:${ROCK[i][0]}"><span><b>${M.gets}</b>${missionDone(i)?where[i]:`Mission ${i+1}, ${M.min} minutes`}</span></li>`).join("")}</ol>
  ${missionDone(0)?`<section><h2>Data rules</h2><pre>${esc(rulesText())}</pre><div class="row"><button class="btn small" id="crules">Copy</button><button class="btn plain small" id="drules">Download</button></div></section>`:""}
  ${stepDone(LAST,0)?`<section><h2>Assistant instructions</h2><pre>${esc(instructionText())}</pre><button class="btn small" id="cins">Copy</button></section>`:""}
  <section><h2>Prompt library</h2>${lib.length?`<p>Change the well names, files and dates to fit your own work. Check your data rules before you attach a real file.</p>${lib.map(promptBox).join("")}<button class="btn plain" id="dlib">Download all prompts</button>`:"<p>Your prompts appear here from mission 2.</p>"}</section>
  <section><h2>Move or restart</h2><p>Progress is saved in this browser only.</p><div class="row"><button class="btn plain" data-move>Move to another device</button><button class="btn plain" id="reset">Start over</button></div></section></main>`;
  bindCopy(app);
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f;};
  on("#crules",()=>copy(rulesText())); on("#drules",()=>save_("my-data-rules.txt",rulesText())); on("#cins",()=>copy(instructionText()));
  on("#dlib",()=>save_("my-prompts.txt",lib.map(k=>PROMPTS[k].n.toUpperCase()+"\n\n"+PROMPTS[k].s).join("\n\n----------\n\n")));
  on("#reset",e=>{ const b=e.target; if(b.dataset.sure){ S=fresh(); save(); chatLog.length=0; keepChat(); go("home"); } else { b.dataset.sure=1; b.textContent="Tap again to erase all progress"; } });
}

function moveDialog(){
  dlg.innerHTML=`<h2 id="move-t">Move to another device</h2><p>Copy this code and send it to yourself. Open the course on the other device, come back to this window and paste it.</p><label for="code">Your code</label><textarea id="code" readonly rows="3">${makeCode()}</textarea><button class="btn small" id="cc">Copy code</button><label for="paste">Code from your other device</label><textarea id="paste" rows="3"></textarea><p role="status" id="ps"></p><div class="row"><button class="btn small" id="load">Load progress</button><button class="btn plain small" id="x">Close</button></div>`;
  dlg.showModal();
  $("#cc").onclick=()=>copy($("#code").value); $("#x").onclick=()=>dlg.close();
  $("#load").onclick=()=>{ if(readCode($("#paste").value)){ dlg.close(); toast("Progress loaded"); go("home"); } else $("#ps").textContent="That code isn't complete. Copy the whole code, starting with WELL, and try again."; };
}

let first=true;
function route(){
  $("#toast").className="";
  const h=location.hash.slice(1); let x;
  if((x=h.match(/^m([1-8])-(\d{1,2})$/))&&MISSIONS[x[1]-1].steps[x[2]-1]&&isOpen(x[1]-1)) player(x[1]-1,x[2]-1);
  else if((x=h.match(/^done([1-7])$/))&&missionDone(x[1]-1)) finished(x[1]-1);
  else if(h==="results") results();
  else landing();
  if(!$(".play")) stepChanged(-1,-1); scrollTo(0,0); if(!first){ const e=$("h1[tabindex]"); if(e) e.focus({preventScroll:true}); } first=false;
}
document.addEventListener("click",e=>{ if(e.target.closest("[data-move]")) moveDialog(); });
addEventListener("hashchange",route);
route();
