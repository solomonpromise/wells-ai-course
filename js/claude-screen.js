// A working copy of Claude's screen for practice, redrawn from the desktop and Android apps in December 2026. Made-up content, nothing is sent.
const ICON = {
  plus:'<path d="M12 5v14M5 12h14"/>', menu:'<path d="M4 7h16M4 12h16M4 17h16"/>', send:'<path d="M12 19V5M6 11l6-6 6 6"/>', mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  two:'<path d="M4 9h16M4 15h10"/>', pen:'<path d="M12 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6M10 14l1-3.500 7.500-7.500 2.500 2.500-7.500 7.500z"/>', sq:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 9l-3 3 3 3M14 9l3 3-3 3"/>', cards:'<rect x="11" y="4" width="9" height="14" rx="2"/><path d="M11 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2"/>',
  file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>', box:'<path d="M7 3h10M5.500 6.500h13M4 10h16v8a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 18z"/>', search:'<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>', lib:'<path d="M4 4h4v16H4zM8 4h5v16H8zM14 5l3.500-1 4 15.500-3.500 1z"/>', plug:'<path d="M3 21l4-4M14 3l-3 3M21 10l-3 3M9 6l9 9-3 3a5.500 5.500 0 0 1-8 0l-1-1a5.500 5.500 0 0 1 0-8z"/>', more:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>', code:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>', side:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v6"/>', back:'<path d="M14 6l-6 6 6 6"/>', fwd:'<path d="M10 6l6 6-6 6"/>', ghost:'<path d="M5 20V11a7 7 0 0 1 14 0v9l-2.500-1.500L14 20l-2-1.500L10 20l-2.500-1.500zM9.500 11h.01M14.500 11h.01"/>', wave:'<path d="M3 11v2M7.500 8v8M12 5v14M16.500 8v8M21 11v2"/>', chev:'<path d="M7 10l5 5 5-5"/>', chat:'<path d="M20 11.500a8 7.500 0 0 1-8 7.500H4.500l1.700-2.600A7.500 7.500 0 1 1 20 11.500z"/>', down:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'
};
const BURST = `<svg class="cl-burst" viewBox="-12 -12 24 24" aria-hidden="true">${Array.from({length:12},(_,i)=>`<path d="M0-2V-11" transform="rotate(${i*30+4})"/>`).join("")}</svg>`;
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
function claudeScreen(el, onDone){
  const ASK="Turn these shift notes into a one-page report for my manager. Put the wells that need action first.", MORE="Cut it to half a page and keep the table.";
  const small=()=>el.clientWidth<640;
  let at=0, st;
  const fresh_=()=>({menu:false,plus:false,file:false,text:"",log:[],project:false,got:false});
  st=fresh_();
  const all=[
    {k:"tab", phone:1, say:"This is Claude on a phone. The tabs at the bottom are chats, projects, code and artifacts. Tap the first one, <b>chats</b>.", done:()=>{}},
    {k:"menu", phone:1, say:"Tap the <b>two lines</b> at the top left. Your earlier chats are in this menu.", done:()=>st.menu=true},
    {k:"new", phone:1, say:"Tap the <b>pencil</b> to start a new chat. Each new job gets its own chat, so old facts can't get mixed in.", done:()=>{ st=fresh_(); }},
    {k:"side", desk:1, say:"There are two sides at the top. The speech bubble is for chats, and the other is for programmers. Tap the <b>speech bubble</b>.", done:()=>{}},
    {k:"new", desk:1, say:"Tap <b>New</b>. Each new job gets its own chat, so old facts can't get mixed in.", done:()=>{ st=fresh_(); }},
    {k:"plus", say:"Tap the <b>+</b> button. This is where you add files.", done:()=>st.plus=true},
    {k:"add", say:"Choose <b>Add files or photos</b>. In the real app you then pick a file from your device.", done:()=>{ st.plus=false; st.file=true; }},
    {k:"box", say:"Your file is attached. Tap the message box. We will type the prompt for you.", done:()=>st.text=ASK},
    {k:"send", say:"Read the prompt, then tap the arrow to <b>send</b> it. On a laptop you can also press Enter.", done:()=>{ st.log.push(["me",ASK,1],["ai","Here is the report. Four wells need action, so I put them first. Two figures in the notes don't agree, and I listed them at the end.","report.docx"]); st.text=""; st.file=false; }},
    {k:"box", say:"The answer is a draft. You can ask for changes in the same chat. Tap the message box.", done:()=>st.text=MORE},
    {k:"send", say:"Short and exact. <b>Send</b> it.", done:()=>{ st.log.push(["me",MORE],["ai","Done. It is now half a page, and the table is unchanged.","report-2.docx"]); st.text=""; }},
    {k:"get", say:"Tap <b>Download</b> to save the file. Always open it and check it before you pass it on.", done:()=>st.got=true},
    {k:"projects", say:"One last thing. Tap <b>Projects</b>. A Project keeps your files and instructions together for work you repeat.", done:()=>{ st.project=true; st.menu=false; }}];
  const pick=()=>all.filter(x=>small()?!x.desk:!x.phone);
  let steps=pick();
  const PROJ=`<div class="cl-proj"><h4>Projects</h4><div><b>Weekly well review</b><span>2 files, instructions added</span></div><p>You will make this one yourself in mission 7.</p></div>`;
  const log=()=>st.log.map(([w,t,f],i)=>w==="me"?`<div class="cl-me">${f?`<span class="cl-file">${ico("file")}week-8-notes.docx</span>`:""}${t}</div>`:`<div class="cl-ai"><p>${t}</p><div class="cl-card">${ico("file")}<span><b>${f}</b>Word document</span><button ${i===st.log.length-1?'data-k="get"':"disabled"}>${ico("down")}${st.got&&i===st.log.length-1?"Saved":"Download"}</button></div></div>`).join("");
  const plusMenu=()=>st.plus?`<div class="cl-menu"><button data-k="add">${ico("file")}Add files or photos</button><span>Connectors</span><span>Research</span></div>`:"";
  const phone=home=>`<div class="cl cl-s ${st.menu?"cl-open":""}"><div class="cl-side"><strong>Claude</strong><p>Pinned</p><span>${ico("box")}Weekly well review</span><p>Recents</p><span>Gas lift questions</span><span>Toolbox talk notes</span><div class="cl-foot"><b>W</b><span>Search</span><button class="cl-white" data-k="new" aria-label="New chat">${ico("pen")}</button></div></div>
    <div class="cl-top"><button data-k="menu" aria-label="Menu">${ico("two")}</button><span>${!home&&!st.project?"Shift notes to report":""}</span><i></i>${home||st.project?`<button data-k="search" aria-label="Search">${ico("search")}</button>`:""}${home?`<button data-k="ghost" aria-label="Private chat">${ico("ghost")}</button>`:""}</div>
    <div class="cl-main">${st.project?PROJ:`<div class="cl-log ${home?"home":""}">${home?`<h4>${BURST}Ready when you are</h4>`:log()}</div>
    <div class="cl-pill">${st.file?`<span class="cl-file">${ico("file")}week-8-notes.docx</span>`:""}<button data-k="plus" aria-label="Add files and more">${ico("plus")}</button>${plusMenu()}<button class="cl-text ${st.text?"on":""}" data-k="box">${st.text||(home?"Ask Claude":"Reply to Claude")}</button><button data-k="mic" aria-label="Speak instead of typing">${ico("mic")}</button>${st.text?`<button class="cl-send" data-k="send" aria-label="Send">${ico("send")}</button>`:`<button class="cl-white" data-k="voice" aria-label="Voice conversation">${ico("wave")}</button>`}</div>`}</div>
    <div class="cl-tabs">${[["tab","chat","Chats"],["projects","box","Projects"],["code","sq","Code"],["art","cards","Artifacts"]].map(([k,i,n])=>`<button class="${(k==="projects")===st.project&&(k==="tab"||k==="projects")?"on":""}" data-k="${k}" aria-label="${n}">${ico(i)}</button>`).join("")}</div></div>`;
  const draw=()=>{
    const cur=steps[at], home=!st.log.length&&!st.project;
    el.innerHTML=`<p class="result cue" role="status">${cur?`<b>${at+1} of ${steps.length}.</b> ${cur.say}`:"<b>You have done a whole job.</b> New, attach, ask, change, download. That is all you need for the rest of this course."}</p>
    ${small()?phone(home):`<div class="cl"><div class="cl-side"><div class="cl-bar"><i>${ico("side")}</i><i>${ico("back")}</i><i class="dim">${ico("fwd")}</i><div class="cl-switch"><button class="on" data-k="side" aria-label="Chats">${ico("chat")}</button><button data-k="code" aria-label="Code, for programmers">${ico("code")}</button></div></div><button class="${home?"on":""}" data-k="new">${ico("plus")}New</button><button data-k="search">${ico("search")}Search</button><button class="${st.project?"on":""}" data-k="projects">${ico("box")}Projects</button><button data-k="lib">${ico("lib")}Your library</button><button data-k="plug">${ico("plug")}Plugins</button><button data-k="more">${ico("more")}More</button><p>Pinned ${ico("chev")}</p><span>${ico("box")}Weekly well review</span><p>Recents ${ico("chev")}</p><span>${ico("chat")}Gas lift questions</span><div class="cl-user"><b>W</b>WRFM Lead<small>· Free</small>${ico("chev")}</div></div>
    <div class="cl-main"><div class="cl-top"><span>${st.project?"Projects":st.log.length?"Shift notes to report":""}</span><i></i>${home?ico("ghost"):""}</div>
    ${st.project?PROJ:`
    <div class="cl-log ${home?"home":""}">${home?`<h4>${BURST}Ready when you are</h4>`:log()}</div>
    <div class="cl-box">${st.file?`<span class="cl-file">${ico("file")}week-8-notes.docx</span>`:""}<button class="cl-text ${st.text?"on":""}" data-k="box">${st.text||(home?"Type / for skills":"Reply")}</button><div class="cl-row"><button data-k="plus" aria-label="Add files and more">${ico("plus")}</button>${plusMenu()}<i></i><button data-k="mic" aria-label="Speak instead of typing">${ico("mic")}</button>${st.text?`<button class="cl-send" data-k="send" aria-label="Send">${ico("send")}</button>`:`<button data-k="voice" aria-label="Voice conversation">${ico("wave")}</button>`}</div></div><div class="cl-under"><span>Project or folder ${ico("chev")}</span><i></i><span>Model <small>Medium</small></span><span>Auto</span></div>${home?`<div class="cl-recent"><p>Recent artifacts<span>View all</span></p><div>${["Well review slides","Sand trend chart","Weekly report"].map((n,i)=>`<div class="th${i}"><u></u><span>${n}<small>yesterday</small></span></div>`).join("")}</div></div>`:""}`}</div></div>`}
    <div class="row"><button class="btn plain small" data-again>Start again</button><p class="small">A practice copy with made-up content. ${small()?"The Android app looks like this in dark mode. An iPhone may differ a little,":"The desktop app looks like this. The browser is close to it,"} and Claude changes its screen from time to time.</p></div>`;
    if(cur) $$(`[data-k="${cur.k}"]`,el).forEach(b=>b.classList.add("ring"));
    const L=$(".cl-log",el); if(L) L.scrollTop=L.scrollHeight;
    $$("[data-k]",el).forEach(b=>b.onclick=()=>{ if(!cur) return; if(b.dataset.k!==cur.k) return toast("Look for the part with the ring around it"); if(!cur.k!=="menu") st.menu=false; cur.done(); at++; draw(); const n=$(".ring",el); if(n) focusOn(n); if(at>=steps.length) onDone(); });
    $("[data-again]",el).onclick=()=>{ at=0; st=fresh_(); steps=pick(); draw(); };
  };
  draw();
}
