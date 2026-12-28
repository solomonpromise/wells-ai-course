// The Tutor panel: a course guide with prepared answers, and an AI tutor that talks to the helper in worker/.
const CUR = { m:-1, i:-1, s:null, round:0 };                       // the step on screen, set by the player
const strip = h => String(h).replace(/<[^>]+>/g,"").replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g,"$1");
const marked = h => h.replace(/\[\[([^\]]+)\]\]/g,(x,w)=>`<button class="term" data-term="${esc(w)}">${w}</button>`);

// ---- explanation at the top of every step ----
const PIECE_NOTE = {role:"Who AI should be", context:"What it needs to know", task:"What you want done", format:"What it should look like", check:"How you will trust it"};
function learnHTML(L){
  const e=L.eg;
  return `<div class="hero"><div class="pic">${drawing(L.d)}</div><div><h2>${L.q}</h2><p class="key">${L.key}</p></div></div>
  <div class="told ${L.good?"":"one"}"><p class="idea">${marked(L.what)}</p>${L.good?`<div class="goodlist"><h3>What to remember</h3><ul>${L.good.map(g=>`<li>${marked(g)}</li>`).join("")}</ul></div>`:""}</div>
  ${L.pieces?`<div><p>${L.pieces}</p></div><ol class="five">${PIECES.map(p=>`<li><b>${p.n}<small>${PIECE_NOTE[p.k]}</small></b><span>${p.s}</span></li>`).join("")}</ol>`:""}
  ${e?(e.t?`<div class="eg one"><div><h3>${e.t}</h3><p>${esc(e.s)}</p></div></div>`:`<div class="eg pair"><div class="weak"><h3>${e.l?e.l[0]:"Weak"}</h3><p>${esc(e.no)}</p></div><div class="ok"><h3>${e.l?e.l[1]:"Strong"}</h3><p>${esc(e.yes)}</p></div></div>`):""}
  <p class="why4"><b>Why it matters to you</b>${L.why}</p>`;
}

// ---- prepared answers ----
function answersOf(s){
  const L=LEARN[s.t]||{}, right=o=>o.find(x=>x[1]===1);
  if(s.type==="predict") return s.rounds.map(r=>{ const b=r.o.reduce((a,c)=>c[1]>a[1]?c:a); return `“${r.s} …” The likely word is <b>${b[0]}</b>. ${r.why}`; });
  if(s.type==="sort") return s.items.map(x=>`${x[0]}: <b>${s.buckets[x[1]]}</b>. ${x[2]}`);
  if(s.type==="quiz") return s.rounds.map(r=>`${r.q} <b>${right(r.o)[0]}.</b> ${right(r.o)[2]}`.replace(/([.?!])”\.<\/b>/,"$1”</b>"));
  if(s.type==="spot") return [`Pull out these lines:<ul>${s.lines.filter(l=>l[1]).map(l=>`<li>${l[0]} <b>${l[1]}</b></li>`).join("")}</ul>`];
  if(s.type==="pickwells") return [`Choose <b>${list(s.answer)}</b>. ${s.right}`];
  if(s.type==="order") return [`Use this order:<ol>${s.items.map(x=>`<li>${x}</li>`).join("")}</ol>${s.why}`];
  if(s.type==="lab"&&s.ask) return [`<ul>${s.ask.map(q=>`<li>${q.q} <b>${q.wells?q.wells.join(", "):q.yes?"It should be yes.":(q.num[0]===q.num[1]?q.num[0]:"Between "+q.num[0].toLocaleString()+" and "+q.num[1].toLocaleString())+" "+q.unit}</b><br>${q.no}</li>`).join("")}</ul>`];
  return L.answers||[];
}
const perRound = s => ["predict","sort","quiz","envelope","diagnose"].includes(s.type);
function stepNotes(){                                             // what the AI tutor is told about the page
  const s=CUR.s; if(!s) return "The learner is on the course outline. The missions are: "+MISSIONS.map(m=>`${m.t} (${m.does})`).join(" ");
  const L=LEARN[s.t]||{};
  return strip([`Mission: ${MISSIONS[CUR.m].t}. Step: ${s.t}. ${s.lead}`,`Explanation shown: ${L.key||""} ${L.what||""} ${(L.good||[]).join(" ")} ${L.pieces?PIECES.map(p=>p.n+": "+PIECE_NOTE[p.k]+".").join(" "):""}`,`Tasks: ${(s.tasks||[]).join(" ")}`,`Answers (hint first): ${answersOf(s).join(" | ")}`].join("\n")).slice(0,2400);
}
const STOP = new Set("a an the is are was be do does did i my me you your it its of to in on for and or with what how why when where which can could should would will this that if from at by not no have has get about tell please mean means meaning explain".split(" "));
const words = q => q.toLowerCase().replace(/[^a-z0-9&\s-]/g," ").split(/[\s-]+/).filter(w=>w.length>1&&!STOP.has(w)).map(w=>w.length>4?w.replace(/(ing|ed|es|s)$/,""):w);
function lookUp(q){
  const W=[...new Set(words(q))], low=" "+q.toLowerCase().replace(/[^a-z0-9&]+/g," ")+" ", out=[];
  const hits=(text,n)=>{ const t=new Set(words(text)); return W.filter(w=>t.has(w)).length*n; };
  GLOSSARY.forEach(([names,def])=>{ const all=names.split(","); let p=hits(names,2); if(all.some(n=>low.includes(" "+n.trim().toLowerCase().replace(/[^a-z0-9&]+/g," ")+" "))) p+=4; if(p) out.push([p,all[0],def]); });
  FAQ.forEach(([keys,question,a])=>{ const p=hits(keys+" "+question,2); if(p>=(W.length>1?4:2)) out.push([p,question,a]); });
  MISSIONS.forEach((M,m)=>M.steps.forEach((s,i)=>{ const L=LEARN[s.t], p=L?hits(s.t+" "+L.q,1.5):0; if(p>=3&&isOpen(m)) out.push([p,L.q,`${strip(L.what)} <a href="#m${m+1}-${i+1}">Open “${s.t}”</a>`]); }));
  return out.sort((a,b)=>b[0]-a[0]).slice(0,3);
}
const found = r => r.map(x=>`<div class="ans1"><h4>${x[1]}</h4><p>${x[2]}</p></div>`).join("");

// ---- AI chat, used in the panel and in the first chat step ----
const mdLine = t => esc(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/`([^`]+)`/g,"$1");
function md(t){
  let out="", tag="";
  const close=()=>{ if(tag){ out+=`</${tag}>`; tag=""; } };
  t.split("\n").forEach(l=>{ const b=l.match(/^\s*[-*•]\s+(.*)/), n=l.match(/^\s*\d+[.)]\s+(.*)/), k=b?"ul":n?"ol":"";
    if(k){ if(tag!==k){ close(); out+=`<${k}>`; tag=k; } out+=`<li>${mdLine((b||n)[1])}</li>`; }
    else if(l.trim()){ close(); out+=`<p>${mdLine(l.replace(/^#+\s*/,""))}</p>`; } });
  close(); return out;
}
const privateText = t => /[\w.+-]+@[\w-]+\.\w{2,}/.test(t) ? "That looks like an email address." : /\b(password|passcode)\b\s*(is|:|=)/i.test(t) ? "That looks like a password." : "";
async function askAI(log){
  if(!TUTOR_URL) return {error:"off"};
  try {
    const r=await fetch(TUTOR_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:log.slice(-10).map(x=>({role:x.role,content:x.content})),step:stepNotes()}),signal:AbortSignal.timeout(45000)});
    const j=await r.json(); return r.ok&&j.text ? {text:j.text} : {error:j.error||"offline",wait:j.wait};
  } catch(e){ return {error:"offline"}; }
}
const WHY_NOT = {off:"The AI tutor isn't switched on yet.", busy:"You are sending messages very quickly. Wait a minute, then try again.", limit:"The AI tutor has reached its free limit for now. Try again later.", offline:"The AI tutor can't be reached right now.", setup:"The AI tutor isn't set up correctly yet.", empty:"The AI tutor gave no answer. Try asking in another way."};
function chatBox(el,{log=[],chips=[],prepared={},onAnswer=()=>{},onChange=()=>{}}){
  el.classList.add("chat");
  const agreed=()=>S.data.chatOk==="1";
  const draw=()=>{
    if(!agreed()){ el.innerHTML=`<div class="gate"><h3>Before you chat</h3><p>This AI is an open model called GPT-OSS. What you type goes to Groq, an outside company that runs it. It is not Claude.</p><ul><li>Don't type real well names, company data or anything personal.</li><li>It can be wrong. Check anything that matters.</li></ul><button class="btn agree">I understand</button></div>`;
      $(".agree",el).onclick=()=>{ S.data.chatOk="1"; save(); $$(".chat").forEach(c=>c.redraw&&c.redraw()); focusOn($("textarea",el)||$(".send1",el)); }; return; }
    el.innerHTML=`<div class="log" role="log" aria-label="Conversation"></div><div class="chips2">${chips.map((c,j)=>`<button class="send1" data-c="${j}">${c[0]}</button>`).join("")}</div><form><label class="vh">Message to the AI tutor</label><textarea rows="2" maxlength="1500" placeholder="Ask in your own words"></textarea><button class="btn small">Send</button></form>`;
    log.forEach(add); const ta=$("textarea",el); ta.setAttribute("aria-label","Message to the AI tutor");
    $$(".send1",el).forEach(b=>b.onclick=()=>{ const c=chips[b.dataset.c]; if(c[2]==="fill"){ ta.value=c[1]; ta.focus(); } else send(c[1]); });
    $("form",el).onsubmit=e=>{ e.preventDefault(); const t=ta.value.trim(); if(!t) return; const p=privateText(t); if(p) return toast(p+" Take it out first."); ta.value=""; send(t); };
    ta.onkeydown=e=>{ if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){ e.preventDefault(); $("form",el).requestSubmit(); } };
  };
  const show=L=>{ const u=$$(".msg.user",L).at(-1); if(u) L.scrollTop=u.offsetTop; };   // keep the last question and the start of its answer in view
  const add=x=>{ const d=document.createElement("div"); d.className="msg "+x.role; d.innerHTML=(x.role==="user"?`<p>${esc(x.content)}</p>`:md(x.content))+(x.note?`<p class="note1">${x.note}</p>`:""); const L=$(".log",el); L.append(d); show(L); return d; };
  let busy=false;
  const send=async t=>{
    if(busy) return; busy=true; el.classList.add("busy");
    const mine={role:"user",content:t}; log.push(mine); add(mine);
    const wait=add({role:"assistant",content:"Thinking…"});
    const r=await askAI(log); busy=false; el.classList.remove("busy"); if(!wait.isConnected) { if(!r.text) log.pop(); else log.push({role:"assistant",content:r.text}); onChange(log); return; }
    wait.remove();
    if(r.text){ const a={role:"assistant",content:r.text}; log.push(a); add(a); }
    else if(prepared[t]){ const a={role:"assistant",content:prepared[t],note:`${WHY_NOT[r.error]||WHY_NOT.offline} This answer was written in advance.`}; log.push(a); add(a); }
    else { log.pop(); const f=lookUp(t), d=document.createElement("div"); d.className="msg assistant"; d.innerHTML=`<p><b>${WHY_NOT[r.error]||WHY_NOT.offline}</b></p>${f.length?`<p>The course guide has this:</p>${found(f)}`:`<p>Try the course guide. It works without AI.</p>`}`; const L=$(".log",el); L.append(d); show(L); }
    reveal($(".log",el).lastElementChild); onChange(log); onAnswer(t,Boolean(r.text));
  };
  el.redraw=draw; draw();
  return {send,redraw:draw};
}

// ---- the panel ----
const panel=$("#tutor"), opener=$("#tutor-open");
const CHATKEY="wells-ai-chat"; let chatLog=[]; try{ const c=JSON.parse(localStorage.getItem(CHATKEY)); if(Array.isArray(c)) chatLog=c.filter(x=>x&&typeof x.content==="string"&&(x.role==="user"||x.role==="assistant")).slice(-20); }catch(e){}
const keepChat=()=>{ try{ localStorage.setItem(CHATKEY,JSON.stringify(chatLog.slice(-20))); }catch(e){} };
let tab="guide", hintAt=0;
function drawPanel(){
  panel.innerHTML=`<header><h2 tabindex="-1">Tutor</h2><button class="btn plain small" id="t-close">Close</button></header><div class="tabs" role="tablist"><button role="tab" data-tab="guide" aria-selected="${tab==="guide"}">Course guide</button><button role="tab" data-tab="ai" aria-selected="${tab==="ai"}">AI tutor</button></div><div class="pane" role="tabpanel"></div>`;
  $("#t-close").onclick=()=>showTutor(false);
  $$("[data-tab]",panel).forEach(b=>b.onclick=()=>{ tab=b.dataset.tab; drawPanel(); focusOn($(`[data-tab="${tab}"]`,panel)); });
  $(".pane",panel).classList.toggle("pane-ai",tab==="ai");
  tab==="guide"?guidePane($(".pane",panel)):aiPane($(".pane",panel));
}
function guidePane(el){
  const s=CUR.s, L=s&&LEARN[s.t]||{}, ans=s?answersOf(s):[];
  el.innerHTML=`<p class="small">Answers written in advance. No AI, so it always works.</p>
  ${s?`<h3>${s.t}</h3><div class="acts"><button data-do="explain">Explain this step</button>${L.hints?`<button data-do="hint">Give me a hint</button>`:""}${ans.length?`<button data-do="answer">Show me the answer</button>`:""}${s.type==="lab"?`<button data-do="stuck">I'm stuck in Claude</button>`:""}</div>`:""}
  <div class="out" role="status"></div>
  <form class="find"><label for="find">Look up a word or ask a question</label><div><input id="find" autocomplete="off" placeholder="For example, prompt or attach a file"><button class="btn small">Look up</button></div></form>
  <h3>Common questions</h3><div class="faq">${FAQ.map(f=>`<details><summary>${f[1]}</summary><p>${f[2]}</p></details>`).join("")}</div>
  <h3>Words</h3><div class="faq">${GLOSSARY.map(g=>`<details><summary>${g[0].split(",")[0]}</summary><p>${g[1]}</p></details>`).join("")}</div>`;
  const out=$(".out",el), say=h=>{ out.innerHTML=h; out.scrollIntoView({block:"nearest"}); };
  const DO={ explain:()=>say(`<div class="ans1"><h4>${L.q}</h4><p><b>${L.key}</b> ${strip(L.what)}</p>${L.good?`<ul>${L.good.map(g=>`<li>${strip(g)}</li>`).join("")}</ul>`:""}<p><b>What to do now.</b> ${s.lead}</p></div>`),
    hint:()=>{ const h=L.hints; hintAt=Math.min(hintAt+1,h.length); say(`<div class="ans1"><h4>Hint ${hintAt} of ${h.length}</h4>${h.slice(0,hintAt).map(x=>`<p>${x}</p>`).join("")}</div>`); const b=$('[data-do="hint"]',el); b.textContent=hintAt<h.length?"Another hint":"Show the hints again"; },
    answer:()=>{ const r=perRound(s)?ans[Math.min(CUR.round,ans.length-1)]:ans[0]; say(`<div class="ans1"><h4>${perRound(s)?`Answer to question ${Math.min(CUR.round,ans.length-1)+1}`:"The answer"}</h4><div>${r}</div></div>`); },
    stuck:()=>say(found([2,3,7,5,9,16].map(i=>[0,FAQ[i][1],FAQ[i][2]]))) };
  $$("[data-do]",el).forEach(b=>b.onclick=DO[b.dataset.do]);
  $(".find",el).onsubmit=e=>{ e.preventDefault(); const q=$("#find").value.trim(); if(!q) return; const r=lookUp(q); say(r.length?found(r):`<div class="ans1"><h4>No prepared answer for that</h4><p>Try a single word, such as “prompt” or “download”. The AI tutor can answer questions in your own words.</p></div>`); };
  el.look=q=>{ $("#find").value=q; $(".find",el).requestSubmit(); };
}
function aiPane(el){
  el.innerHTML=`<div class="mychat"></div><button class="linkish" id="t-clear">Clear this chat</button>`;
  const s=CUR.s;
  chatBox($(".mychat",el),{log:chatLog,chips:[...(s?[["Explain this step another way",`Explain the step “${s.t}” in another way, with a simple example.`],["Give me a hint",`Give me one hint for the step “${s.t}”. Don't give me the answer.`]]:[["Where should I start?","I'm new to AI. Where should I start in this course?"]]),["Check my prompt","Is this a strong prompt? Tell me what is missing: ","fill"]],onChange:keepChat});
  $("#t-clear").onclick=()=>{ chatLog.length=0; keepChat(); drawPanel(); };
}
function showTutor(on,to){
  if(to) tab=to; panel.hidden=!on; opener.setAttribute("aria-expanded",on); document.body.classList.toggle("with-tutor",on);
  if(on){ drawPanel(); $("h2",panel).focus({preventScroll:true}); document.dispatchEvent(new Event("tutor-open")); } else opener.focus({preventScroll:true});
}
opener.onclick=()=>showTutor(panel.hidden);
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&!panel.hidden&&!dlg.open) showTutor(false); });
document.addEventListener("click",e=>{ const t=e.target.closest("[data-term]"); if(t){ showTutor(true,"guide"); $(".pane",panel).look(t.dataset.term); } if(e.target.closest("#tutor .ans1 a")&&innerWidth<900) showTutor(false); });
function stepChanged(m,i){ CUR.m=m; CUR.i=i; CUR.s=m<0?null:MISSIONS[m].steps[i]; CUR.round=0; hintAt=0; if(!panel.hidden) drawPanel(); }
