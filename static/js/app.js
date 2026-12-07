/* Shared helpers */
async function fetchJSON(url, opts){
  const r = await fetch(url, opts);
  if(!r.ok){
    let msg = `Request failed (${r.status})`;
    try{ const j = await r.json(); if(j.error) msg = j.error; }catch(e){}
    throw new Error(msg);
  }
  return r.json();
}

function esc(s){
  return String(s??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function fmtDate(iso){
  try{ return new Date(iso).toLocaleDateString(); }catch(e){ return iso; }
}

function badge(level){
  const cls = level==='high'?'badge-risk-high':level==='moderate'?'badge-risk-moderate':'badge-risk-low';
  return `<span class="badge ${cls}">${esc(level).toUpperCase()}</span>`;
}
