/* Crop recommendations page */
(function(){
  let cropsData=[], soilData=[], selected=null;
  const lang=()=>localStorage.getItem('agr_lang')||'en';

  async function init(){
    const d=await fetchJSON('/api/crops');
    cropsData=d.crops; soilData=d.soil_types||[];
    renderGrid();
    document.addEventListener('langchange',()=>{ renderGrid(); if(selected) loadAdvice(selected); });
  }

  function cropName(c){ return lang()==='rw'&&c.name_rw?c.name_rw:c.name; }
  function verdictKey(score){
    if(score>=75)return 'crops.verdict.high';
    if(score>=55)return 'crops.verdict.good';
    if(score>=35)return 'crops.verdict.risk';
    return 'crops.verdict.no';
  }

  function renderGrid(){
    const grid=document.getElementById('cropGrid');
    grid.innerHTML=cropsData.map(c=>`
      <div class="col-6 col-md-4 col-xl-3">
        <div class="card crop-card h-100 ${selected===c.key?'active':''}" data-key="${c.key}">
          <div class="card-body text-center p-3">
            <div class="crop-icon">${c.icon||'🌱'}</div>
            <div class="fw-semibold">${esc(cropName(c))}</div>
            <div class="small text-muted">${esc(c.category)}</div>
          </div>
        </div>
      </div>`).join('');
    grid.querySelectorAll('.crop-card').forEach(el=>
      el.onclick=()=>{selected=el.dataset.key;renderGrid();loadAdvice(selected);});
  }

  async function loadAdvice(key){
    const box=document.getElementById('cropDetail');
    box.innerHTML='<div class="text-center py-4"><div class="spinner-border text-success"></div></div>';
    try{
      const soil=document.getElementById('calSoil')?.value||'';
      const a=await fetchJSON(`/api/crop-advice?crop=${encodeURIComponent(key)}&soil=${encodeURIComponent(soil)}`);
      if(a.error){box.innerHTML=`<div class="card-body text-danger">${esc(a.error)}</div>`;return;}
      const req=a.requirements||{};
      const cal=a.planting_calendar||{};
      box.innerHTML=`
        <div class="card-body">
          <div class="text-center mb-3">
            <div style="font-size:2.5rem">${cropsData.find(c=>c.key===key)?.icon||'🌱'}</div>
            <h5 class="fw-bold">${esc(cropName(cropsData.find(c=>c.key===key)||{name:a.crop}))}</h5>
            <div class="fs-4 fw-bold text-success">${a.score}/100</div>
            <span class="badge bg-success">${esc(t(verdictKey(a.score)))}</span>
          </div>
          <div class="mb-3">
            <div class="progress" style="height:10px"><div class="progress-bar bg-success" style="width:${a.score}%"></div></div>
          </div>
          <h6 class="small fw-semibold">${esc(t('crops.why'))}</h6>
          <ul class="small">${(a.reasons||[]).map(r=>`<li>${esc(r)}</li>`).join('')}</ul>
          ${a.notes?`
          <h6 class="small fw-semibold">${esc(t('crops.cropGuide'))}</h6>
          <ul class="small">
            <li><b>${esc(t('crops.irrigation'))}:</b> ${esc(a.notes.irrigation||'—')}</li>
            <li><b>${esc(t('crops.intercrop'))}:</b> ${esc(a.notes.intercrop||'—')}</li>
            <li><b>${esc(t('crops.market'))}:</b> ${esc(a.notes.market||'—')}</li>
          </ul>`:''}
          ${(a.best_seasons&&a.best_seasons.length)?`
          <p class="small text-muted mb-1"><b>${esc(t('crops.bestSeasons'))}:</b> ${a.best_seasons.map(esc).join(' • ')}</p>`:''}
          <h6 class="small fw-semibold">${esc(t('crops.requirements'))}</h6>
          <ul class="small text-muted">
            <li>${esc(t('crops.rain'))}: ${req.season_mm||'—'}</li>
            <li>${esc(t('crops.temp'))}: ${req.temp_min_c}–${req.temp_max_c}°C</li>
            <li>${esc(t('crops.duration'))}: ~${req.duration_days} days</li>
            <li>${esc(t('crops.soil'))}: ${req.soil||'—'}</li>
            ${a.altitude_m?`<li>${esc(t('crops.altitude'))}: ${esc(a.altitude_m)} m${a.elevation_m!=null?` (yours: ~${Math.round(a.elevation_m)} m)`:''}</li>`:''}
          </ul>
          ${(a.pests||a.fertilizer)?`
          <ul class="small text-muted">
            ${a.pests?`<li><b>${esc(t('crops.pests'))}:</b> ${esc(a.pests)}</li>`:''}
            ${a.fertilizer?`<li><b>${esc(t('crops.fertilizer'))}:</b> ${esc(a.fertilizer)}</li>`:''}
          </ul>`:''}
          ${(a.tips&&a.tips.length)?`
          <h6 class="small fw-semibold">${esc(t('crops.tipsForCrop'))}</h6>
          <ul class="small">${a.tips.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
          <h6 class="small fw-semibold">${esc(t('crops.calendar'))}</h6>
          <table class="table table-sm small mb-0">
            ${[['Land prep',cal.land_preparation],['Planting',cal.planting],['Fertilize',cal.fertilizer],['Weeding',cal.weeding],['Harvest',cal.harvest]]
              .map(([k,v])=>`<tr><td class="text-muted">${k}</td><td>${esc(v||'—')}</td></tr>`).join('')}
          </table>
          <p class="small text-muted mt-2 mb-0">${esc(a.disclaimer||'')}</p>
        </div>`;
    }catch(e){
      box.innerHTML=`<div class="card-body text-danger small">${esc(e.message)}</div>`;
    }
  }

  document.addEventListener('DOMContentLoaded',init);
})();
