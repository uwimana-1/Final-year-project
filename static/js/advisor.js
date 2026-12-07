/* Season Advisor page */
(function(){
  let chart;
  const MONTHS_RW=['Mutarama','Gashyantare','Werurwe','Mata','Gicurasi','Kamena',
    'Nyakanga','Kanama','Nzeri','Ukwakira','Ugushyingo','Ukubo'];
  const ALERT_RW={
    heavy_rain:'Imbura nyinshi izaza - ntukore umurima, reba ko amazi atagirwa.',
    drought:'Ikora ryamazi make rimaze kumara - reba ibisubizo byubuhanga bwubutaka.',
    dry_spell:'Igihe kirekire cyibirahenge kizaza mu 메시 7.',
    planting:'Igihe kirashishikariza gutera kongera n\'ingamba za Meeeteo Rwanda.'
  };
  function rwMonth(s){
    if(LANG!=='rw') return s;
    return s.replace(/\b[A-Z][a-z]+\b/g,m=>{
      const i=['January','February','March','April','May','June','July','August','September','October','November','December'].indexOf(m);
      return i>=0?MONTHS_RW[i]:m;
    });
  }
  const PHASE_RW={
    'Dry season (short dry spell)':'Igihe cy\'amazi make (igihe gito)',
    'Dry-to-rains transition':'Igihe cyo guhinduka',
    'Long rainy season begins':'Imbura ndende iramanzi',
    'Long rainy season (peak)':'Imbura ndende (iryinshi)',
    'Long rainy season (late)':'Imbura ndende (kintiganya)',
    'Early dry season':'Igihe cy\'amazi make (gitangiza)',
    'Dry season':'Igihe cy\'amazi make',
    'Short rains approach':'Imbura ngufi iraza',
    'Short rainy season begins':'Imbura ngufi iramanzi',
    'Short rainy season':'Imbura ngufi',
    'Short rains / transition':'Imbura ngufi / guhinduka',
    'Wet season':'Igihe cy\'imbura',
    'Moderate rains':'Imbura isanzwe',
    'Dry-to-wet transition':'Igihe cyo guhinduka'
  };
  function phaseText(p){
    return (LANG==='rw'&&PHASE_RW[p])?PHASE_RW[p]:(p||'—');
  }
  function alertText(al){
    if(LANG==='rw'&&ALERT_RW[al.type]){
      return ALERT_RW[al.type]+(al.date?' ('+rwMonth(al.date)+')':'');
    }
    return esc(al.message||'')+(al.date?' <span class="text-muted small">('+esc(al.date)+')</span>':'');
  }
  document.addEventListener('DOMContentLoaded',()=>{
    document.getElementById('runAdvice').onclick=run;
    run();
  });

  async function run(){
    const btn=document.getElementById('runAdvice');
    btn.disabled=true;
    document.getElementById('advLoading').classList.remove('d-none');
    document.getElementById('advResults').classList.add('d-none');
    try{
      const a=await fetchJSON('/api/season-advice');
      render(a);
    }catch(e){
      alert('Could not load advice: '+e.message);
    }finally{
      btn.disabled=false;
      document.getElementById('advLoading').classList.add('d-none');
    }
  }

  function render(a){
    document.getElementById('advResults').classList.remove('d-none');
    document.getElementById('advDisclaimer').textContent=a.disclaimer||'';

    const p=a.current_phase||{}, r=a.drought_risk||{}, h=a.recent_observed||{}, f=a.forecast_7d||{};
    document.getElementById('phaseName').textContent=phaseText(p.phase);
    document.getElementById('phaseBasis').textContent =
      p.basis==='climatology' ? `Normal rain ~${p.normal_rain_mm} mm/mo, ~${p.normal_tmean}°C` : 'Estimated seasonal model';
    const lvl=(r.level||'low').toLowerCase();
    document.getElementById('droughtLevel').innerHTML=
      `<span class="badge ${lvl==='high'?'badge-risk-high':lvl==='moderate'?'badge-risk-moderate':'badge-risk-low'}">${esc(t('adv.risk.'+lvl))}</span>`;
    document.getElementById('droughtFactors').textContent=(r.factors||[]).join(' ');
    document.getElementById('rainSummary').textContent =
      h.total_rain_mm!=null ? `${h.total_rain_mm} mm / ${h.period_days}d observed` : '—';
    document.getElementById('rainDetail').textContent =
      `Forecast next 7d: ${f.forecast_rain_mm??'—'} mm`;

    // alerts
    const ul=document.getElementById('alertsList');
    const alerts=a.alerts||[];
    ul.innerHTML = alerts.length? alerts.map(al=>{
      const cls={heavy_rain:'alert-heavy',drought:'alert-drought',dry_spell:'alert-drought',planting:'alert-plant'}[al.type]||'alert-forecast';
      return `<li class="list-group-item ${cls}">${alertText(al)}</li>`;
    }).join('') : `<li class="list-group-item text-muted">${esc(t('adv.noAlerts'))}</li>`;

    // windows
    const wb=document.getElementById('windowsBody');
    wb.innerHTML=(a.planting_windows||[]).map(w=>
      `<tr><td>${esc(w.season)}</td><td>${esc(rwMonth(w.prepare))}</td><td class="fw-semibold text-success">${esc(rwMonth(w.plant))}</td><td>${esc(rwMonth(w.harvest))}</td></tr>`).join('');

    // sources
    const s=a.sources||{}, ft=a.fetched_at||{};
    document.getElementById('sourcesBox').innerHTML=`
      <div><b>Forecast:</b> ${esc(s.forecast||'unavailable')} ${ft.forecast?`<br><span class="text-muted">fetched ${esc(ft.forecast)}</span>`:''}</div>
      <div class="mt-2"><b>Recent observations:</b> ${esc(s.history||'unavailable')} ${ft.history?`<br><span class="text-muted">fetched ${esc(ft.history)}</span>`:''}</div>
      <div class="mt-2"><b>Climatology:</b> ${esc(s.climatology||'unavailable — using estimated model')}</div>
      <div class="mt-2"><b>Season model:</b> ${esc(s.season_model||'')}</div>
      ${(a.errors||[]).length?`<div class="alert alert-warning small mt-2 mb-0">${a.errors.map(esc).join('<br>')}</div>`:''}`;

    // chart: forecast rain
    const f7=a.forecast_7d;
    const ctx=document.getElementById('advChart');
    if(chart)chart.destroy();
    if(f7&&f7.days&&f7.days.length){
      chart=new Chart(ctx,{type:'bar',data:{labels:f7.days.map(d=>d.date.slice(5)),
        datasets:[{label:'Rain mm',data:f7.days.map(d=>d.rain_mm||0),backgroundColor:'#1b7a3d'}]},
        options:{plugins:{legend:{display:false}},scales:{y:{title:{display:true,text:'mm'}}}}});
    }else{
      ctx.parentElement.innerHTML='<p class="text-muted small text-center p-3">Forecast unavailable.</p>';
    }
  }
})();
