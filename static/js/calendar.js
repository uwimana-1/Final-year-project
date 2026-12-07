/* Planting calendar page */
(function(){
  let crops=[], soils=[];
  async function init(){
    const d=await fetchJSON('/api/crops');
    crops=d.crops; soils=d.soil_types||[];
    const sel=document.getElementById('calCrop');
    sel.innerHTML=crops.map(c=>`<option value="${c.key}">${esc(c.name)}</option>`).join('');
    const ssel=document.getElementById('calSoil');
    ssel.innerHTML='<option value="">—</option>'+soils.map(s=>`<option value="${s.key}">${esc(s.name)}</option>`).join('');
    document.getElementById('calGo').onclick=show;
  }
  async function show(){
    const key=document.getElementById('calCrop').value;
    const soil=document.getElementById('calSoil').value;
    const crop=crops.find(c=>c.key===key);
    document.getElementById('calPlaceholder').classList.add('d-none');
    document.getElementById('calContent').classList.remove('d-none');
    document.getElementById('calCropName').textContent=crop.icon+' '+crop.name;
    document.getElementById('calTable').innerHTML='<tr><td class="text-center py-3"><div class="spinner-border spinner-border-sm text-success"></div></td></tr>';
    try{
      const a=await fetchJSON(`/api/crop-advice?crop=${encodeURIComponent(key)}&soil=${encodeURIComponent(soil)}`);
      const cal=a.planting_calendar||{};
      const MONTHS_EN=['January','February','March','April','May','June','July','August','September','October','November','December'];
      const MONTHS_RW=['Mutarama','Gashyantare','Werurwe','Mata','Gicurasi','Kamena','Nyakanga','Kanama','Nzeri','Ukwakira','Ugushyingo','Ukubo'];
      function loc(s){
        if((localStorage.getItem('agr_lang')||'en')!=='rw'||!s) return s;
        return String(s).replace(/\b[A-Z][a-z]+\b/g,m=>{const i=MONTHS_EN.indexOf(m);return i>=0?MONTHS_RW[i]:m;});
      }
      const order=[[t('cal.landPrep'),cal.land_preparation],[t('cal.planting'),cal.planting],[t('cal.fertilizer'),cal.fertilizer],[t('cal.weeding'),cal.weeding],[t('cal.irrigation'),cal.irrigation],[t('cal.harvest'),cal.harvest]];
      document.getElementById('calTable').innerHTML=order.map(([k,v])=>
        `<tr><td class="text-muted" style="width:35%">${k}</td><td>${esc(loc(v)||'—')}</td></tr>`).join('');
      document.getElementById('calTimeline').innerHTML=order.slice(0,5).map(([k,v])=>
        `<div class="col"><div class="border rounded p-2 h-100"><div class="small text-muted">${k}</div><div class="fw-semibold small">${esc(loc(v)||'—')}</div></div></div>`).join('');
      document.getElementById('calNote').textContent=cal.note||a.disclaimer||'';
    }catch(e){
      document.getElementById('calTable').innerHTML=`<tr><td class="text-danger">${esc(e.message)}</td></tr>`;
    }
  }
  document.addEventListener('DOMContentLoaded',init);
})();
