// Progress is kept in this browser only.
const KEY = "wells-ai-course-v3";
const fresh = () => ({v:3, done:{}, data:{}});
let S = fresh();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 3 && s.done && s.data) S = s; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } };
const stepDone = (m,i) => !!S.done[m+"."+i];
const markStep = (m,i) => { S.done[m+"."+i] = 1; save(); };
const missionDone = m => MISSIONS[m].steps.every((s,i)=>stepDone(m,i));
const missionStarted = m => MISSIONS[m].steps.some((s,i)=>stepDone(m,i));
const isOpen = m => m===0 || missionDone(0);           // nothing to copy before mission 1 is finished
const nextStep = m => { const i = MISSIONS[m].steps.findIndex((s,i)=>!stepDone(m,i)); return i<0 ? 0 : i; };
const CORE = MISSIONS.filter(M=>!M.opt), EXTRA = CORE.length;          // the optional extras come after the core missions
const nextMission = () => CORE.findIndex((x,m)=>!missionDone(m));
const TOTAL = CORE.reduce((a,m)=>a+m.min,0), LAST = CORE.length-1;
const doneCount = () => CORE.filter((x,m)=>missionDone(m)).length;
const minutesLeft = () => CORE.reduce((a,M,m)=>a+M.steps.reduce((b,s,i)=>b+(stepDone(m,i)?0:s.min),0),0);
const START = MISSIONS.map((m,i)=>MISSIONS.slice(0,i).reduce((a,b)=>a+b.min,0));
const toB64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const fromB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s), c=>c.charCodeAt(0)));
const makeCode = () => "WELL." + toB64(JSON.stringify(S));
const readCode = c => {                                  // returns true when the code was valid
  try {
    const t = c.replace(/\s/g,""); if (!t.startsWith("WELL.")) return false;
    const s = JSON.parse(fromB64(t.slice(5))); if (s.v !== 3 || !s.done || !s.data) return false;
    const n = fresh();
    for (const k in s.done) if (/^[0-7]\.\d{1,2}$/.test(k)) n.done[k] = 1;
    for (const k in s.data) if (typeof s.data[k] === "string") n.data[k.slice(0,40)] = s.data[k].slice(0,4000);
    S = n; save(); return true;
  } catch (e) { return false; }
};
