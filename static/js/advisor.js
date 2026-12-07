/* Season Advisor page */
(function(){
  let chart;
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
    document.getElementById('phaseName').textContent=p.phase||'—';
    document.getElementById('phaseBasis').textContent =
      p.basis==='climatology' ? `Normal rain ~${p.normal_rain_mm} mm/mo, ~${p.normal_tmean}°C` : 'Estimated seasonal model';
    document.getElementById('droughtLevel').innerHTML=badge(r.level||'low');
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
      return `<li class="list-group-item ${cls}">${esc(al.message)}${al.date?' <span class="text-muted small">('+esc(al.date)+')</span>':''}</li>`;
    }).join('') : '<li class="list-group-item text-muted">No active alerts.</li>';

    // windows
    const wb=document.getElementById('windowsBody');
    wb.innerHTML=(a.planting_windows||[]).map(w=>
      `<tr><td>${esc(w.season)}</td><td>${esc(w.prepare)}</td><td class="fw-semibold text-success">${esc(w.plant)}</td><td>${esc(w.harvest)}</td></tr>`).join('');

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
