// A working copy of Claude's screen for practice. Made-up content, nothing is sent.
const ICON = {
  plus:'<path d="M12 5v14M5 12h14"/>', menu:'<path d="M4 7h16M4 12h16M4 17h16"/>', send:'<path d="M12 19V5M6 11l6-6 6 6"/>', mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>', box:'<path d="M4 8h16v12H4zM3 4h18v4H3zM10 12h4"/>', chat:'<path d="M4 5h16v11H9l-5 4z"/>', shapes:'<circle cx="7.500" cy="16" r="4"/><path d="M13 4h7v7h-7zM4 10l4-7 4 7z"/>', down:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'
};
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
function claudeScreen(el, onDone){
  const ASK="Turn these shift notes into a one-page report for my manager. Put the wells that need action first.", MORE="Cut it to half a page and keep the table.";
  const small=()=>el.clientWidth<640;
  let at=0, st;
  const fresh_=()=>({menu:false,plus:false,file:false,text:"",log:[],project:false,got:false});
  st=fresh_();
  const all=[
    {k:"menu", phone:1, say:"This is Claude on a phone. Tap the menu to open the list on the left.", done:()=>st.menu=true},
    {k:"new", say:"Tap <b>New chat</b>. Each new job gets its own chat, so old facts can't get mixed in.", done:()=>{ st=fresh_(); }},
    {k:"plus", say:"Tap the <b>+</b> button. This is where you add files.", done:()=>st.plus=true},
    {k:"add", say:"Choose <b>Add files or photos</b>. In the real app you then pick a file from your device.", done:()=>{ st.plus=false; st.file=true; }},
    {k:"box", say:"Your file is attached. Tap the message box. We will type the prompt for you.", done:()=>st.text=ASK},
    {k:"send", say:"Read the prompt, then tap the arrow to <b>send</b> it. On a laptop you can also press Enter.", done:()=>{ st.log.push(["me",ASK,1],["ai","Here is the report. Four wells need action, so I put them first. Two figures in the notes don't agree, and I listed them at the end.","report.docx"]); st.text=""; st.file=false; }},
    {k:"box", say:"The answer is a draft. You can ask for changes in the same chat. Tap the message box.", done:()=>st.text=MORE},
    {k:"send", say:"Short and exact. <b>Send</b> it.", done:()=>{ st.log.push(["me",MORE],["ai","Done. It is now half a page, and the table is unchanged.","report-2.docx"]); st.text=""; }},
    {k:"get", say:"Tap <b>Download</b> to save the file. Always open it and check it before you pass it on.", done:()=>st.got=true},
    {k:"menu", phone:1, say:"One last thing. Open the menu again.", done:()=>st.menu=true},
    {k:"projects", say:"Tap <b>Projects</b>. A Project keeps your files and instructions together for work you repeat.", done:()=>{ st.project=true; st.menu=false; }}];
  let steps=all.filter(x=>!x.phone||small());
  const draw=()=>{
    const cur=steps[at], home=!st.log.length&&!st.project;
    el.innerHTML=`<p class="result cue" role="status">${cur?`<b>${at+1} of ${steps.length}.</b> ${cur.say}`:"<b>You have done a whole job.</b> New chat, attach, ask, change, download. That is all you need for the rest of this course."}</p>
    <div class="cl ${small()?"cl-s":""} ${st.menu?"cl-open":""}"><div class="cl-side"><b class="cl-word">Claude</b><button data-k="new">${ico("plus")}New chat</button><button data-k="chats">${ico("chat")}Chats</button><button data-k="projects">${ico("box")}Projects</button><button data-k="art">${ico("shapes")}Artifacts</button><p>Recents</p><span>Weekly well review</span><span>Gas lift questions</span></div>
    <div class="cl-main"><div class="cl-top"><button data-k="menu" aria-label="Menu">${ico("menu")}</button><span>${st.project?"Projects":st.log.length?"Shift notes to report":""}</span></div>
    ${st.project?`<div class="cl-proj"><h4>Projects</h4><div><b>Weekly well review</b><span>2 files, instructions added</span></div><p>You will make this one yourself in mission 7.</p></div>`:`
    <div class="cl-log ${home?"home":""}">${home?`<h4>What are we working on today?</h4>`:st.log.map(([w,t,f],i)=>w==="me"?`<div class="cl-me">${f?`<span class="cl-file">${ico("file")}week-8-notes.docx</span>`:""}${t}</div>`:`<div class="cl-ai"><p>${t}</p><div class="cl-card">${ico("file")}<span><b>${f}</b>Word document</span><button ${i===st.log.length-1?'data-k="get"':"disabled"}>${ico("down")}${st.got&&i===st.log.length-1?"Saved":"Download"}</button></div></div>`).join("")}</div>
    <div class="cl-box">${st.file?`<span class="cl-file">${ico("file")}week-8-notes.docx</span>`:""}<button class="cl-text ${st.text?"on":""}" data-k="box">${st.text||(home?"How can I help you today?":"Reply to Claude")}</button><div class="cl-row"><button data-k="plus" aria-label="Add files and more">${ico("plus")}</button>${st.plus?`<div class="cl-menu"><button data-k="add">${ico("file")}Add files or photos</button><span>Connectors</span><span>Research</span></div>`:""}<i></i><span class="cl-model">Model</span><button data-k="mic" aria-label="Speak">${ico("mic")}</button><button class="cl-send" data-k="send" aria-label="Send">${ico("send")}</button></div></div>`}</div></div>
    <div class="row"><button class="btn plain small" data-again>Start again</button><p class="small">A practice copy with made-up content. Claude changes its screen from time to time, so yours may look a little different.</p></div>`;
    if(cur) $$(`[data-k="${cur.k}"]`,el).forEach(b=>b.classList.add("ring"));
    const L=$(".cl-log",el); if(L) L.scrollTop=L.scrollHeight;
    $$("[data-k]",el).forEach(b=>b.onclick=()=>{ if(!cur) return; if(b.dataset.k!==cur.k) return toast("Look for the part with the ring around it"); if(cur.k!=="menu"&&cur.k!=="projects") st.menu=false; cur.done(); at++; draw(); const n=$(".ring",el); if(n) focusOn(n); if(at>=steps.length) onDone(); });
    $("[data-again]",el).onclick=()=>{ at=0; st=fresh_(); steps=all.filter(x=>!x.phone||small()); draw(); };
  };
  draw();
}
