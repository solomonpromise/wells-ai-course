// One function per kind of exercise. Each gets its element, its content and api.done().
const esc = s => String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $ = (s,r=document) => r.querySelector(s), $$ = (s,r=document) => [...r.querySelectorAll(s)];
const lower = s => s[0].toLowerCase()+s.slice(1);
const list = a => a.slice(0,-1).join(", ")+" and "+a.at(-1);
const same = (a,b) => a.length===b.length && a.every(x=>b.includes(x));
const toast = t => { const e=$("#toast"); e.textContent=t; e.className="on"; clearTimeout(toast.t); toast.t=setTimeout(()=>e.className="",2200); };
const copy = async t => {
  try { await navigator.clipboard.writeText(t); }
  catch (e) { const a=document.createElement("textarea"); a.value=t; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); }
  toast("Copied");
};
const promptBox = k => `<div class="prompt"><div><h3>${PROMPTS[k].n}</h3><button class="btn small" data-copy="${k}">Copy</button></div><p>${esc(PROMPTS[k].s)}</p></div>`;
const bindCopy = el => $$("[data-copy]",el).forEach(b=>b.onclick=()=>copy(PROMPTS[b.dataset.copy].s));
const focusOn = e => e && e.focus({preventScroll:true});
const reveal = e => e && e.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
const save_ = (name,text) => { const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type:"text/plain"})); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),5000); };

const STEP = {
  // Goes through a list of single-choice rounds
  rounds(el, n, draw, end, api){
    let i=0;
    const go = () => { CUR.round=i; draw(i, ()=>{ const b=document.createElement("button"); b.className="btn next"; b.textContent = i<n-1 ? "Next" : "Finish"; el.append(b); focusOn(b); reveal(b); b.onclick=()=>{ i++; if(i<n) go(); else { el.innerHTML=`<p class="result">${end()}</p>`; api.done(); reveal(el); } }; }); };
    go();
  },
  predict(el, s, api){
    let hit=0;
    STEP.rounds(el, s.rounds.length, (i,next)=>{
      const r=s.rounds[i], best=r.o.reduce((a,b)=>b[1]>a[1]?b:a)[0];
      el.innerHTML=`<div class="card"><p class="count">${i+1} of ${s.rounds.length}</p><p class="big">${r.s} <span class="gap">?</span></p><div class="opts">${r.o.map((o,j)=>`<button class="bar" data-j="${j}"><i style="width:0"></i><span>${o[0]}</span><b></b></button>`).join("")}</div><p class="why" hidden></p></div>`;
      $$(".bar",el).forEach(b=>b.onclick=()=>{ const pick=r.o[b.dataset.j][0]; if(pick===best) hit++;
        $$(".bar",el).forEach((x,j)=>{ x.disabled=true; $("i",x).style.width=r.o[j][1]+"%"; $("b",x).textContent=r.o[j][1]+"%"; if(r.o[j][0]===best) x.classList.add("best"); });
        $(".gap",el).textContent=best; const w=$(".why",el); w.hidden=false; w.textContent=r.why; next(); });
    }, ()=>`You thought like the AI ${hit} of ${s.rounds.length} times. It picks what is likely, and likely is not the same as true. The percentages here are for illustration.`, api);
  },
  sort(el, s, api){
    let hit=0;
    STEP.rounds(el, s.items.length, (i,next)=>{
      const [t,a,why]=s.items[i];
      el.innerHTML=`<div class="card"><p class="count">${i+1} of ${s.items.length}</p><p class="big">${t}</p></div><div class="buckets">${s.buckets.map((b,j)=>`<button class="bucket" data-j="${j}">${b}</button>`).join("")}</div><p class="why" hidden></p>`;
      $$(".bucket",el).forEach(b=>b.onclick=()=>{ const ok=+b.dataset.j===a; if(ok) hit++; $$(".bucket",el).forEach((x,j)=>{x.disabled=true; if(j===a) x.classList.add("good"); else if(x===b) x.classList.add("bad");}); const w=$(".why",el); w.hidden=false; w.innerHTML=`<b>${ok?"Agreed.":`Better in “${s.buckets[a]}”.`}</b> ${why}`; next(); });
    }, ()=>`You matched ${hit} of ${s.items.length}.`, api);
  },
  quiz(el, s, api){
    let hit=0;
    STEP.rounds(el, s.rounds.length, (i,next)=>{
      const r=s.rounds[i];
      el.innerHTML=`<div class="card"><p class="count">${i+1} of ${s.rounds.length}</p>${r.ctx?`<div class="ctx">${r.ctx.map(c=>`<p><b>${c[0]}</b>${c[1]}</p>`).join("")}</div>`:""}<p class="big">${r.q}</p></div><div class="choices">${r.o.map((o,j)=>`<button class="choice" data-j="${j}">${o[0]}<span class="why" hidden></span></button>`).join("")}</div>`;
      $$(".choice",el).forEach((b,k)=>b.onclick=()=>{ if(r.o[k][1]) hit++; $$(".choice",el).forEach((x,j)=>{ x.disabled=true; if(r.o[j][1]||j===k){ x.classList.add(r.o[j][1]?"good":"bad"); const w=$(".why",x); w.hidden=false; w.textContent=r.o[j][2]; } }); next(); });
    }, ()=>`${hit} of ${s.rounds.length} on the first try.`, api);
  },
  spot(el, s, api){
    const flags=new Set(); let checked=false;
    el.innerHTML=`<div class="${s.note?"cols":""}">${s.note?`<div class="note"><h3>Field note</h3><p>${s.note}</p></div>`:""}<div><ol class="cores"></ol><div class="row"><button class="btn check">Check my answers</button><p role="status"></p></div></div></div>`;
    const ol=$(".cores",el), btn=$(".check",el), st=$("[role=status]",el), bad=s.lines.filter(l=>l[1]).length;
    const draw=()=>{ ol.innerHTML=s.lines.map(([t,why],i)=>{ const f=flags.has(i), c=checked?(why?(f?"hit":"miss"):f?"wrong":""):f?"flag":""; return `<li class="${c}"><button data-i="${i}" aria-pressed="${f}" ${checked?"disabled":""}>${t}${checked&&why?`<span class="why"><b>${f?"Caught.":"Missed."}</b> ${why}</span>`:checked&&f?`<span class="why"><b>This one is fine.</b></span>`:""}</button></li>`; }).join("");
      btn.disabled=!checked&&flags.size!==bad; st.textContent = checked ? "" : `${flags.size} of ${bad} pulled out`; };
    ol.onclick=e=>{ const b=e.target.closest("button"); if(!b||checked) return; const i=+b.dataset.i; if(flags.has(i)) flags.delete(i); else if(flags.size<bad) flags.add(i); else toast(`Put one back first. You can pull out ${bad}.`); draw(); focusOn($(`[data-i="${i}"]`,ol)); };
    btn.onclick=()=>{ checked=true; draw(); btn.hidden=true; const n=s.lines.filter((l,i)=>l[1]&&flags.has(i)).length; st.innerHTML=`<b>You caught ${n} of ${bad}.</b> ${s.done}`; api.done(); };
    draw();
  },
  start(el, s, api){
    const seen=new Set(); let opened=false;
    const test=()=>{ if(seen.size===s.cards.length&&opened) api.done(); else api.hint(seen.size<s.cards.length?"Open each card to continue":"Open the Tutor at the bottom right to continue"); };
    el.innerHTML=`<div class="tools">${s.cards.map((t,i)=>`<div><button aria-expanded="false" data-i="${i}">${t[0]}</button><p hidden>${t[1]}</p></div>`).join("")}</div>`;
    $$("[data-i]",el).forEach(b=>b.onclick=()=>{ const p=b.nextElementSibling; p.hidden=!p.hidden; b.setAttribute("aria-expanded",!p.hidden); seen.add(b.dataset.i); test(); });
    document.addEventListener("tutor-open",()=>{ if(el.isConnected){ opened=true; test(); } }); test();
  },
  chat(el, s, api){
    const sent=new Set(), prepared=Object.fromEntries(s.sends.map(x=>[x[1],x[2]]));
    el.innerHTML=`<div class="first"></div><p class="result" role="status" hidden></p>`;
    chatBox($(".first",el),{chips:s.sends.map(x=>[x[0],x[1]]),prepared,onAnswer:t=>{ sent.add(t); const n=s.sends.filter(x=>sent.has(x[1])).length; if(n===s.sends.length){ const r=$(".result",el); if(r.hidden){ r.hidden=false; r.textContent=s.end; } api.done(); } else api.hint(n?"Now send the other question":"Send both questions to continue"); }});
    api.hint("Send both questions to continue");
  },
  tour(el, s, api){ claudeScreen(el, ()=>api.done()); },
  tools(el, s, api){
    const seen=new Set();
    el.innerHTML=`<div class="tools">${s.items.map((t,i)=>`<div><button aria-expanded="false" data-i="${i}">${t[0]}</button><p hidden>${t[1]} ${t[2]}</p></div>`).join("")}</div><p class="result" hidden>${s.end}</p>`;
    $$("[data-i]",el).forEach(b=>b.onclick=()=>{ const p=b.nextElementSibling; p.hidden=!p.hidden; b.setAttribute("aria-expanded",!p.hidden); seen.add(b.dataset.i); if(seen.size===s.items.length){ $(".result",el).hidden=false; api.done(); } });
  },
  rules(el, s, api){
    const src=MISSIONS[0].steps.find(x=>x.t==="What to keep out");
    el.innerHTML=`<div class="rules">${src.buckets.map((b,j)=>`<div><h3>${b}</h3><ul>${src.items.filter(x=>x[1]===j).map(x=>`<li>${x[0]}</li>`).join("")}</ul></div>`).join("")}</div><div class="field"><label for="who">Who do I ask at my company?</label><input id="who" maxlength="80" placeholder="For example, IT security" value="${esc(S.data.who||"")}"></div><div class="row"><button class="btn" id="keep">Save my card</button><button class="btn plain" id="dl">Download as text</button></div>`;
    $("#who").oninput=e=>{ S.data.who=e.target.value; save(); };
    $("#keep").onclick=()=>{ toast("Card saved to your results"); api.done(); };
    $("#dl").onclick=()=>{ save_("my-data-rules.txt",rulesText()); api.done(); };
  },
  builder(el, s, api){
    const on=new Set();
    el.innerHTML=`<div class="cols even"><div><h3>Your prompt</h3><div class="ptext"></div><div class="pieces">${PIECES.map(p=>`<button data-k="${p.k}" aria-pressed="false">${p.n}</button>`).join("")}</div></div><div><h3>AI's answer</h3><div class="answer"></div><p class="result" role="status">Add a piece. You can take it out again to see what you lose.</p></div></div><p class="small">These answers were written in advance. In a few minutes you will run it for real.</p>`;
    const ans=()=>{ const h=k=>on.has(k); let o=[];
      if(!h("context")) o.push(`<p>${h("task")?"To say how far W-07 is below target, I would need its latest test and its target. Wells usually decline because of rising water, sand, scale or low lift gas.":"W-07 is an important asset that plays a key role in overall field performance. Regular monitoring is essential to optimise production and maximise long-term value."}</p>`);
      else if(!h("task")) o.push(`<p>W-07 made 1,180 bbl/d gross this week with 62% BS&W. Water is up and pressure is down compared with last week.</p>`);
      else o.push(`<p><b>W-07 is 172 bbl/d below its target of 620.</b></p>`, h("format")?`<table><tr><th>Likely cause</th><th>Evidence</th></tr><tr><td>Water breaking through</td><td>BS&W 48% to 62%</td></tr><tr><td>Heavier fluid in the tubing</td><td>FTHP 240 to 210 psig</td></tr><tr><td>Bad well test</td><td>One test only</td></tr></table>`:`<p>The most likely cause is water breaking through, since BS&W rose from 48% to 62%. Heavier fluid in the tubing would also explain why FTHP fell from 240 to 210 psig. A poor well test is possible too, because there is only one.</p>`);
      if(!h("format")) o.push(`<p>Many factors can influence well performance, including reservoir pressure, fluid properties, equipment condition and operating practice, and each of these should be considered carefully before any conclusion is drawn.</p>`);
      if(h("role")) o.push(h("context")?`<p>I would repeat the test before changing the bean.</p>`:`<p>As a first step, I would look at the last two well tests side by side.</p>`);
      if(h("check")) o.push(h("context")?`<p>Oil: 1,180 × (1 − 0.62) = 448 bbl/d. Not known: where the water comes from.</p>`:`<p>I have no data for W-07, so I can't calculate its oil rate.</p>`);
      return o.join(""); };
    const draw=k=>{ $(".ptext",el).innerHTML=on.size?PIECES.filter(p=>on.has(p.k)).map(p=>`<p class="${p.k===k?"new":""}">${p.s}</p>`).join(""):`<p>${PROMPTS.weak.s}</p>`; $(".answer",el).innerHTML=ans(); $$(".pieces button",el).forEach(b=>b.setAttribute("aria-pressed",on.has(b.dataset.k))); };
    $$(".pieces button",el).forEach(b=>b.onclick=()=>{ const k=b.dataset.k, add=!on.has(k); add?on.add(k):on.delete(k); draw(k); const all=on.size===5; $(".result",el).innerHTML = all ? "<b>All five pieces are in.</b> Role, facts, task, format, checks. Use this order for any serious question." : add ? PIECES.find(p=>p.k===k).did : "Taken out. See what the answer lost."; if(all) api.done(); });
    draw();
  },
  wellPicker(el, answer, onCheck){
    const on=new Set();
    el.innerHTML=`<div class="chips">${WELLS.map(w=>`<button data-w="${w.well}" aria-pressed="false">${w.well}</button>`).join("")}</div><button class="btn check" disabled>Check</button>`;
    $$("[data-w]",el).forEach(b=>b.onclick=()=>{ const w=b.dataset.w; on.has(w)?on.delete(w):on.add(w); b.setAttribute("aria-pressed",on.has(w)); $(".check",el).disabled=!on.size; });
    $(".check",el).onclick=()=>{ const ok=same([...on],answer); $$("[data-w]",el).forEach(b=>{ const r=answer.includes(b.dataset.w); b.classList.toggle("good",r); b.classList.toggle("bad",!r&&on.has(b.dataset.w)); }); onCheck(ok); };
  },
  pickwells(el, s, api){
    el.innerHTML=`<div class="note days">${FIELD_NOTES.map(([d,t])=>`<p><b>${d}</b>${t}</p>`).join("")}</div><div class="pick"></div><p class="result" role="status" hidden></p>`;
    STEP.wellPicker($(".pick",el), s.answer, ok=>{ const r=$(".result",el); r.hidden=false; r.innerHTML=`<b>${ok?"All four.":"Not quite."}</b> ${ok?s.right:s.wrong}`; api.done(); reveal(r); });
  },
  envelope(el, s, api){
    const ids=["W-01","W-03","W-07","W-05","W-09","W-11"], W=720, H=470, L=66, B=62;
    const why={"W-01":"Between min and max rate, and well above critical flow.","W-03":"It makes 980 bbl/d and needs 1,100 to flow steadily. Look at the last five tests sliding left.","W-07":"The rate is fine, but FTHP has dropped below 1.7 × FLP. The flow is no longer critical.","W-05":"Inside, but at 1,980 of 2,050 bbl/d it is close to the edge. Watch it.","W-09":"640 bbl/d is below its min rate of 800, so it surges.","W-11":"The latest point sits below the flowline curve. Can that be true in a flowing well? Keep it in mind."};
    let hit=0;
    STEP.rounds(el, ids.length, (i,next)=>{
      const w=WELLS.find(x=>x.well===ids[i]), out=w.why.length>0, X=q=>L+q/2300*(W-L-16), top=Math.ceil(Math.max(...w.curve.map(c=>c[1]))/100)*100+20, Y=p=>H-B-p/top*(H-B-34);
      const path=(f)=>w.curve.map((c,k)=>(k?"L":"M")+X(c[0]).toFixed(1)+" "+Y(f(c)).toFixed(1)).join(""), t=w.tests, last=t.at(-1), e=w.curve.at(-1);
      const v=(q,n,a)=>`<path d="M${X(q)} ${Y(0)}V34" stroke="#d9412f" stroke-width="3" stroke-dasharray="${a}"/><text x="${X(q)}" y="24" text-anchor="middle">${n}</text>`;
      el.innerHTML=`<div class="env"><p class="count">${i+1} of ${ids.length}</p><p class="big">${w.well}</p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${w.well}: latest test ${w.gross} barrels a day at ${w.fthp} psig. Min rate ${w.gmin}, max rate ${w.gmax}, flowline ${w.flp} psig."><rect x="${X(w.gmin)}" y="34" width="${X(w.gmax)-X(w.gmin)}" height="${Y(0)-34}" fill="#dff1f7"/>${[0,100,200,300,400,500,600].filter(p=>p<top).map(p=>`<text x="${L-10}" y="${Y(p)+6}" text-anchor="end">${p}</text>`).join("")}${[0,500,1000,1500,2000].map(q=>`<text x="${X(q)}" y="${Y(0)+24}" text-anchor="middle">${q.toLocaleString()}</text>`).join("")}<path d="M${L} 34V${Y(0)}H${W-10}" fill="none" stroke="#1d1712" stroke-width="3"/>${v(w.gmin,"Min rate","7 6")}${v(w.gmax,"Max rate","none")}<path d="${path(c=>c[2])}" fill="none" stroke="#38755a" stroke-width="3.5"/><path d="${path(c=>1.7*c[2])}" fill="none" stroke="#38755a" stroke-width="3" stroke-dasharray="9 7"/><path d="${path(c=>c[1])}" fill="none" stroke="#1d1712" stroke-width="4.5"/>
      ${t.slice(0,-1).map(p=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="8" fill="#7db7dc" stroke="#1d1712" stroke-width="2.5"/>`).join("")}<circle cx="${X(last[0])}" cy="${Y(last[1])}" r="13" fill="#d9412f" stroke="#1d1712" stroke-width="3.5"/><text class="ax" x="${X(1150)}" y="${H-8}" text-anchor="middle">Gross rate (bbl/d)</text><text class="ax" transform="translate(16 ${Y(200)}) rotate(-90)" text-anchor="middle">FTHP (psig)</text></svg>
      <ul class="key"><li class="k1">FTHP curve</li><li class="k2">Flowline (FLP)</li><li class="k3">Critical flow, 1.7 × FLP</li><li class="k4">Earlier tests</li><li class="k5">Latest test</li></ul></div><div class="buckets two"><button class="bucket">Inside</button><button class="bucket">Outside</button></div><p class="why" hidden></p>`;
      $$(".bucket",el).forEach((b,j)=>b.onclick=()=>{ const ok=(j===1)===out; if(ok) hit++; $$(".bucket",el).forEach((x,k)=>{ x.disabled=true; if((k===1)===out) x.classList.add("good"); else if(x===b) x.classList.add("bad"); }); const p=$(".why",el); p.hidden=false; p.innerHTML=`<b>${out?"Outside.":"Inside."}</b> ${why[w.well]}`; next(); });
    }, ()=>`${hit} of ${ids.length}. Four wells are outside: W-03, W-07, W-09 and W-11. You will ask Claude to build this chart for all 12.`, api);
  },
  diagnose(el, s, api){
    const causes=["Sand is building up","Water has broken through","Lift gas is half of design","The gauge is wrong"], ans={"W-03":0,"W-07":1,"W-09":2,"W-11":3}, ids=Object.keys(ans);
    const why={"W-03":"Sand is 28 pptb against a limit of 10, and the rate keeps falling.","W-07":"BS&W went from 48% to 62% in a week. Water is heavier, so FTHP dropped too.","W-09":"0.45 of 0.90 MMscf/d. The well can't lift its fluid steadily.","W-11":"FTHP is lower than FLP, which can't happen in a flowing well. Oil is on target. The well is fine."};
    let hit=0;
    STEP.rounds(el, 4, (i,next)=>{ const w=WELLS.find(x=>x.well===ids[i]), a=ans[w.well], gap=w.target-w.oil;
      const rows=[["Oil against target",`${w.oil} of ${w.target} bbl/d`],["FTHP",`${w.fthp} psig, needs ${Math.round(1.7*w.flp)}`],["FLP",`${w.flp} psig`],["Gross rate",`${w.gross.toLocaleString()} bbl/d, min rate ${w.gmin.toLocaleString()}`],["BS&W",`${w.wc}%${w.well==="W-07"?", was 48%":", steady"}`],["Sand",`${w.sand} pptb, limit 10`],["Lift gas",w.lg==null?"None, flows naturally":`${w.lg.toFixed(2)} of ${w.lgd.toFixed(2)} MMscf/d`]];
      el.innerHTML=`<div class="card"><p class="count">${i+1} of 4</p><p class="big">${w.well}</p><dl>${rows.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join("")}</dl></div><div class="buckets four">${causes.map((c,j)=>`<button class="bucket" data-j="${j}">${c}</button>`).join("")}</div><p class="why" hidden></p>`;
      $$(".bucket",el).forEach(b=>b.onclick=()=>{ const ok=+b.dataset.j===a; if(ok) hit++; $$(".bucket",el).forEach((x,j)=>{x.disabled=true; if(j===a) x.classList.add("good"); else if(x===b) x.classList.add("bad");}); const p=$(".why",el); p.hidden=false; p.innerHTML=`<b>${ok?"Yes.":causes[a]+"."}</b> ${why[w.well]}`; next(); });
    }, ()=>`${hit} of 4. The three real problems cost 550 bbl/d. The other nine wells are 21 above target together, which leaves the field 529 short.`, api);
  },
  order(el, s, api){
    let seq=[];
    const draw=()=>{ const full=seq.length===s.items.length; el.innerHTML=`<ol class="deck">${s.items.map((_,i)=>`<li>${seq[i]==null?"":`<button data-u="${i}" aria-label="Take back: ${s.items[seq[i]]}">${s.items[seq[i]]}</button>`}</li>`).join("")}</ol><div class="choices">${s.start.filter(i=>!seq.includes(i)).map(i=>`<button class="choice" data-a="${i}">${s.items[i]}</button>`).join("")}</div>${full?`<div class="row"><button class="btn check">Check the order</button></div>`:""}<p class="result" role="status" hidden></p>`;
      $$("[data-a]",el).forEach(b=>b.onclick=()=>{seq.push(+b.dataset.a);draw();focusOn($("[data-a],.check",el));}); $$("[data-u]",el).forEach(b=>b.onclick=()=>{seq.splice(+b.dataset.u,1);draw();focusOn($("[data-a]",el));});
      if(full) $(".check",el).onclick=()=>{ const ok=seq.join()==="0,1,2,3,4"; $$(".deck li",el).forEach((li,i)=>li.classList.add(seq[i]===i?"good":"bad")); const r=$(".result",el); r.hidden=false; r.innerHTML=`<b>${ok?"A strong order.":"Close. I would show them in this order:"}</b> ${ok?"":s.items.map((x,i)=>`${i+1}. ${x}`).join(". ")+". "}${s.why}`; $(".check",el).hidden=true; api.done(); reveal(r); }; };
    draw();
  },
  instruct(el, s, api){
    const Q=[["reader","Who reads your work?",["Senior management","My asset team","Both"]],["len","How long should answers be?",["Half a page","One page","Short bullets"]],["tone","What tone do you want?",["Direct and plain","Formal","Warm and brief"]]];
    STEP.brief(el, api, Q, "extra", ["Anything else it should always do?","For example, always give rates in bbl/d"], "Your instructions", instructionText, "Save my instructions");
  },
  skillbrief(el, s, api){
    const Q=[["sfirst","What do you look at first?",["Wells outside their limits","Wells below their oil target","What changed since last week"]],["slook","What should the result look like?",["A short table and three actions","One page in Word","Five short bullets"]],["sodd","What about readings that look wrong?",["Put them at the top","List them at the end"]]];
    STEP.brief(el, api, Q, "sextra", ["Anything else about how you do it?","For example, gas lift wells last"], "Your message to Claude", skillText, "Save my message");
  },
  brief(el, api, Q, extra, ask, title, text, label){                 // a few choices that build one text
    Q.forEach(([k,,o])=>{ if(!o.includes(S.data[k])) S.data[k]=o[0]; });
    el.innerHTML=`${Q.map(([k,q,o])=>`<fieldset><legend>${q}</legend>${o.map(x=>`<label><input type="radio" name="${k}" value="${x}" ${S.data[k]===x?"checked":""}><span>${x}</span></label>`).join("")}</fieldset>`).join("")}<div class="field"><label for="extra">${ask[0]}</label><input id="extra" maxlength="200" placeholder="${ask[1]}" value="${esc(S.data[extra]||"")}"></div><div class="prompt"><div><h3>${title}</h3></div><p id="ins"></p></div><button class="btn" id="keep">${label}</button>`;
    const up=()=>$("#ins").textContent=text(); up(); save();
    $$("input[type=radio]",el).forEach(r=>r.onchange=()=>{S.data[r.name]=r.value;save();up();}); $("#extra").oninput=e=>{S.data[extra]=e.target.value;save();up();};
    $("#keep").onclick=()=>{toast("Saved to your results");api.done();};
  },
  lab(el, s, api, key){
    const ticks=new Set((S.data["t"+key]||"").split(",").filter(Boolean)), right=new Set(); let answered=0; const need=(s.ask||[]).length;
    el.innerHTML=`<div class="row"><a class="btn" href="${NOTE_LINK}" target="_blank" rel="noopener">Open Claude</a><button class="btn plain" data-move>Continue on another device</button></div>
    ${s.files?`<div class="files"><h3>Files you need</h3>${s.files.map(f=>`<a href="files/${f[0]}" download>${f[1]}<span>${f[0]}</span></a>`).join("")}</div>`:""}
    ${s.view?`<img class="view" src="files/${s.view[0]}" alt="${s.view[1]}" width="1350" height="1290" loading="lazy">`:""}
    <ol class="tasks">${s.tasks.map((t,i)=>`<li><label><input type="checkbox" id="t${i}" ${ticks.has(""+i)?"checked":""}><span>${t}</span></label></li>`).join("")}</ol>
    ${s.instructions?`<div class="prompt"><div><h3>Your instructions</h3><button class="btn small" id="cins">Copy</button></div><p>${esc(instructionText())}</p></div>`:""}
    ${(s.prompts||[]).map(promptBox).join("")}
    ${s.script?`<div class="note"><h3>Voice note to read aloud</h3><p>${s.script}</p></div>`:""}
    ${need?`<div class="asks"><h2>Check your result</h2>${s.ask.map((q,i)=>`<div class="ask" data-q="${i}"><p>${q.q}</p><div class="in"></div><p class="result" role="status" hidden></p></div>`).join("")}</div>`:""}
    ${s.rescue?`<p class="rescue">Out of time or out of free use? <a href="files/${s.rescue[0]}" download>Download a ${s.rescue[1]}</a> and carry on with that.</p>`:""}${s.after?`<p class="small">${s.after}</p>`:""}`;
    bindCopy(el); if(s.instructions) $("#cins").onclick=()=>copy(instructionText());
    const test=()=>{ if(ticks.size===s.tasks.length && right.size===need) api.done(); else api.hint(ticks.size<s.tasks.length?"Tick off each step to continue":"Answer the check to continue"); };
    $$(".tasks input",el).forEach((c,i)=>c.onchange=()=>{ c.checked?ticks.add(""+i):ticks.delete(""+i); S.data["t"+key]=[...ticks].join(); save(); test(); });
    $$(".ask",el).forEach((d,i)=>{ const q=s.ask[i], box=$(".in",d), say=ok=>{ const r=$(".result",d); r.hidden=false; r.className="result "+(ok?"yes":"no"); r.textContent=ok?q.ok:q.no; right.add(i); test(); };
      if(q.wells) STEP.wellPicker(box,q.wells,say);
      else if(q.yes){ box.innerHTML=`<div class="row"><button class="btn">Yes</button><button class="btn plain">No</button></div>`; $$("button",box).forEach((b,j)=>b.onclick=()=>say(j===0)); }
      else { box.innerHTML=`<form class="num"><label class="vh" for="n${i}">${q.q}</label><input id="n${i}" inputmode="decimal" autocomplete="off"><span>${q.unit}</span><button class="btn">Check</button></form>`; $("form",box).onsubmit=e=>{ e.preventDefault(); const v=parseFloat($("input",box).value.replace(/[,\s]/g,"")); if(isNaN(v)) return toast("Type a number first"); say(Math.abs(v)>=q.num[0]&&Math.abs(v)<=q.num[1]); }; } });
    test();
  }
};
const rulesText = () => { const s=MISSIONS[0].steps.find(x=>x.t==="What to keep out"); return "MY DATA RULES FOR AI\nCompany policy always comes first.\n\n"+s.buckets.map((b,j)=>b+"\n"+s.items.filter(x=>x[1]===j).map(x=>"- "+x[0]).join("\n")).join("\n\n")+"\n\nA person always decides\n- Shutting in or restarting a well\n- Bean changes and rate limits\n- Permits, isolations and alarms\n\nWho I ask: "+(S.data.who||"(add a name)")+"\n"; };
const skillText = () => { const d=S.data, first={"Wells below their oil target":"the wells below their oil target, largest gap first","What changed since last week":"what has changed since the last test of each well"}[d.sfirst]||"the wells outside their limits, with the limit, the reading and the difference", look={"One page in Word":"a one-page Word document with one table","Five short bullets":"five short bullets, no table"}[d.slook]||"a short table, then the three most important actions";
  return `Create a skill called weekly-well-review. It should do my weekly well review the way I do it, whenever I attach a well workbook and ask for my review.

How I do it:
1. Read the Well tests and Limits sheets. If something is missing, tell me before you go on.
2. Compare each well with its own limits: gross rate between min and max, sand at or below max, FTHP at least 1.7 x FLP. Call each well Inside or Outside.
3. Net oil = gross rate x (1 - BS&W). Work out the gap to the oil target.
4. Start with ${first}.
5. Readings that can't be true, such as FTHP below FLP in a flowing well: ${d.sodd==="List them at the end"?"list them at the end":"put them at the top"} and ask for a gauge check.${d.sextra?.trim()?`\n6. ${d.sextra.trim()}`:""}

The result should be ${look}. Show the sum behind any number I might present.

Never guess a cause. Never tell anyone to shut in, restart or bean a well. Say what a person should check or decide.

Ask me up to three questions if something is unclear. Then give me the skill so I can save it.`; };
const instructionText = () => { const d=S.data, who={"Senior management":"senior management","My asset team":"my asset team","Both":"senior management and my asset team"}[d.reader]||"senior management", len={"Half a page":"Keep answers to half a page unless I ask for more.","One page":"Keep answers to one page unless I ask for more.","Short bullets":"Answer in short bullet points."}[d.len]||"Keep answers to half a page unless I ask for more.", tone={"Direct and plain":"Write in a direct, plain style.","Formal":"Write in a formal style.","Warm and brief":"Write in a warm, brief style."}[d.tone]||"Write in a direct, plain style.";
  return `I lead Well, Reservoir and Facilities Management for an oil field. You help me review wells, write reports and prepare slides for ${who}.\n\n${tone} ${len} Put the main point first.\n\nWhen you work with well data:\n- Compare each well with its own limits, and call it Inside or Outside.\n- Net oil = gross rate x (1 - BS&W). Show the sum behind any number I might present.\n- If FTHP is below FLP in a flowing well, tell me to check the gauge first.\n- Keep facts from my files apart from your own suggestions.\n- Say what you don't know. Never guess a cause, a date or a source.\n- Never tell anyone to shut in, restart or bean a well. Lay out the options and name who should decide.\n- Label anything you generate as an estimate, never as measured data.${d.extra?.trim()?`\n- ${d.extra.trim()}`:""}\n\nIf I share something that looks confidential, warn me before you continue.`; };
