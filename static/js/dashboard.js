/* Dashboard: weather, forecast chart, season info, activities, map */
(function(){
  const user = window.USER || {};
  const hasLoc = user.latitude != null && user.longitude != null;

  document.getElementById('locationLine').textContent =
    [user.district, user.sector, user.province].filter(Boolean).join(' • ') || 'Location not set';

  let chart;
  const WMO = {
    0:'Clear sky',1:'Mainly clear',2:'Partly cloudy',3:'Overcast',
    45:'Fog',48:'Depositing rime fog',51:'Light drizzle',53:'Drizzle',
    55:'Dense drizzle',61:'Slight rain',63:'Rain',65:'Heavy rain',
    71:'Slight snow',73:'Snow',75:'Heavy snow',80:'Slight showers',
    81:'Showers',82:'Violent showers',95:'Thunderstorm',96:'Tstorm+hail',
    99:'Tstorm+hail'
  };

  async function loadWeather(){
    try{
      const w = await fetchJSON('/api/weather');
      if(w.error) throw new Error(w.error);
      renderWeather(w);
      document.getElementById('weatherError').classList.add('d-none');
    }catch(e){
      document.getElementById('weatherError').classList.remove('d-none');
      document.getElementById('weatherError').textContent =
        'Weather service unavailable: ' + e.message;
    }
    loadAdvice();
  }

  function renderWeather(w){
    const c = w.current || {};
    document.getElementById('curTemp').textContent =
      c.temperature_2m!=null ? c.temperature_2m.toFixed(1)+'°C' : '—';
    document.getElementById('curRain').textContent =
      c.precipitation!=null ? c.precipitation.toFixed(1)+' mm' : '—';
    document.getElementById('curHum').textContent =
      c.relative_humidity_2m!=null ? c.relative_humidity_2m+'%' : '—';
    document.getElementById('curWind').textContent =
      c.wind_speed_10m!=null ? c.wind_speed_10m.toFixed(0)+' km/h' : '—';
    document.getElementById('forecastSource').textContent =
      (w.source||'') + (w.fetched_at ? ' • '+w.fetched_at : '');
    const el=w.location&&w.location.elevation_m;
    if(el!=null){
      const ll=document.getElementById('locationLine');
      ll.textContent=ll.textContent.replace(/ • [\d]+ m$/,'')+` • ${Math.round(el)} m altitude`;
    }

    const d = w.daily||{};
    const times=d.time||[], tmax=d.temperature_2m_max||[], tmin=d.temperature_2m_min||[],
          rain=d.precipitation_sum||[], prob=d.precipitation_probability_max||[];

    // chart
    const ctx=document.getElementById('forecastChart');
    if(chart) chart.destroy();
    chart=new Chart(ctx,{type:'line',data:{labels:times.map(x=>x.slice(5)),
      datasets:[
        {label:'Max °C',data:tmax,borderColor:'#1b7a3d',tension:.3},
        {label:'Min °C',data:tmin,borderColor:'#7fb069',tension:.3},
        {label:'Rain mm',data:rain,borderColor:'#0d6efd',tension:.3,yAxisID:'y1'}
      ]},options:{plugins:{legend:{position:'bottom'}},
        scales:{y:{title:{display:true,text:'°C'}},y1:{position:'right',grid:{drawOnChartArea:false},title:{display:true,text:'mm'}}}}});

    // table
    let html='<table class="table table-sm table-striped mb-0"><thead><tr><th>Date</th><th>Min</th><th>Max</th><th>Rain</th><th>Prob</th></tr></thead><tbody>';
    times.forEach((dt,i)=>{
      html+=`<tr><td>${esc(dt)}</td><td>${tmin[i]!=null?tmin[i].toFixed(0)+'°C':'—'}</td><td>${tmax[i]!=null?tmax[i].toFixed(0)+'°C':'—'}</td><td>${rain[i]!=null?rain[i].toFixed(1)+' mm':'—'}</td><td>${prob[i]!=null?prob[i]+'%':'—'}</td></tr>`;
    });
    document.getElementById('forecastTable').innerHTML=html+'</tbody></table>';
  }

  async function loadAdvice(){
    try{
      const a = await fetchJSON('/api/season-advice');
      renderSeason(a);
      renderActivities(a);
    }catch(e){
      document.getElementById('seasonBox').innerHTML=
        `<p class="text-danger small">${esc(e.message)}</p>`;
    }
  }

  function renderSeason(a){
    const box=document.getElementById('seasonBox');
    const p=a.current_phase||{};
    const r=a.drought_risk||{};
    box.innerHTML=`
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-semibold">${esc(p.phase||'—')}</span>
        ${badge(r.level||'low')}
      </div>
      <p class="small mb-1">${p.basis==='climatology'?'Based on long-term climate normals':'Estimated from seasonal model'}</p>
      ${r.factors&&r.factors.length?`<ul class="small text-muted mb-0">${r.factors.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:''}
      <hr>
      <p class="small text-muted mb-0">${esc(a.disclaimer||'')}</p>`;
  }

  function renderActivities(a){
    const box=document.getElementById('activityBox');
    const m=new Date().getMonth()+1;
    let key=null;
    if(m>=2&&m<=4) key='act.p1';
    else if(m>=5&&m<=6) key='act.p2';
    else if(m>=7&&m<=8) key='act.p3';
    else if(m>=9&&m<=10) key='act.p4';
    else key='act.p5';
    const acts=[t(key)];
    const alerts=(a.alerts||[]).slice(0,3);
    let html=acts.map(x=>`<div class="d-flex gap-2 mb-2"><span>✓</span><span>${esc(x)}</span></div>`).join('');
    if(alerts.length){
      html+=`<hr><div class="fw-semibold small mb-1">${esc(t('act.alerts'))}</div>`+
        alerts.map(al=>`<div class="alert alert-warning small py-1 px-2 mb-1">${esc(al.message)}</div>`).join('');
    }
    box.innerHTML=html||'<p class="text-muted small">No specific activities — see Season Advisor.</p>';
  }

  let farmMap, farmMarker, districtLayer=null;

  async function paintDistrict(name){
    if(!farmMap) return;
    try{
      const geo=await fetchJSON('/api/rwanda-map');
      if(districtLayer) farmMap.removeLayer(districtLayer);
      districtLayer=L.geoJSON(geo,{
        style:f=>({
          color: f.properties.shapeName===name ? '#f0ad4e' : '#1b7a3d',
          weight: f.properties.shapeName===name ? 3 : 1,
          fillColor: f.properties.shapeName===name ? '#fff3cd' : '#d4edda',
          fillOpacity: f.properties.shapeName===name ? .55 : .25,
        }),
        onEachFeature:(f,l)=>{
          l.bindTooltip(f.properties.shapeName,{sticky:true});
        }
      }).addTo(farmMap);
      // zoom to user's district if known
      if(name){
        districtLayer.eachLayer(l=>{
          if(l.feature&&l.feature.properties.shapeName===name)
            farmMap.fitBounds(l.getBounds(),{padding:[20,20]});
        });
      }
    }catch(e){ /* boundaries optional */ }
  }

  function moveFarmMarker(lat, lon, label){
    if(!farmMap) return;
    if(farmMarker) farmMarker.setLatLng([lat,lon]);
    else farmMarker=L.marker([lat,lon]).addTo(farmMap);
    farmMarker.bindPopup(esc(label||user.district||'Your farm')).openPopup();
    farmMap.setView([lat,lon], farmMap.getZoom()<11?12:farmMap.getZoom());
  }

  async function initMap(){
    const el=document.getElementById('map');
    if(!el||typeof L==='undefined')return;
    farmMap=L.map(el).setView([-1.94,30.06],8);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(farmMap);
    farmMap.whenReady(()=>farmMap.invalidateSize());

    if(user.latitude!=null&&user.longitude!=null){
      moveFarmMarker(user.latitude,user.longitude);
      paintDistrict((user.district||'').trim());
      farmMap.setView([user.latitude,user.longitude],12);
      return;
    }

    // No GPS saved: zoom to the farmer's address (sector/village/district)
    const addr=[user.village,user.sector,user.district,'Rwanda'].filter(Boolean).join(', ');
    paintDistrict((user.district||'').trim());
    try{
      const g=await fetchJSON('/api/geocode?q='+encodeURIComponent(addr));
      moveFarmMarker(g.lat,g.lon,g.display_name||addr);
      farmMap.setView([g.lat,g.lon],13);
    }catch(e){
      // fall back to district centre if geocoding fails
      try{
        const dc=await fetchJSON('/api/district-coords');
        const c=dc[(user.district||'')];
        if(c){ moveFarmMarker(c.lat,c.lon,user.district); farmMap.setView([c.lat,c.lon],11); }
      }catch(e2){}
    }
  }

  async function useMyGps(){
    const btn=document.getElementById('useGps');
    const status=document.getElementById('gpsStatus');
    if(!navigator.geolocation){ status.textContent=t('dash.gpsFail'); return; }
    btn.disabled=true;
    navigator.geolocation.getCurrentPosition(async p=>{
      const lat=p.coords.latitude, lon=p.coords.longitude;
      try{
        await fetchJSON('/api/profile',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({latitude:lat,longitude:lon})});
        user.latitude=lat; user.longitude=lon;
        moveFarmMarker(lat,lon,'Your farm (GPS)');
        status.textContent=`${t('dash.gpsSaved')} (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
        loadWeather(); loadAdvice();
      }catch(e){ status.textContent=t('dash.gpsFail')+' '+e.message; }
      btn.disabled=false;
    },()=>{ status.textContent=t('dash.gpsFail'); btn.disabled=false; },
      {enableHighAccuracy:true, timeout:15000});
  }

  async function loadAnnouncements(){
    try{
      const list=await fetchJSON('/api/announcements');
      const el=document.getElementById('announcements');
      el.innerHTML=list.length?
        '<div class="fw-semibold mb-1">📢 Announcements</div>'+
        list.slice(0,3).map(a=>`<div class="mb-2"><b>${esc(a.title)}</b><br><span class="text-muted">${esc(a.created_at)}</span><br>${esc(a.body).slice(0,120)}${a.body.length>120?'…':''}</div>`).join('')
        :'';
    }catch(e){}
  }

  document.addEventListener('DOMContentLoaded',()=>{
    if(!hasLoc){
      document.getElementById('weatherError').classList.remove('d-none');
      document.getElementById('weatherError').textContent=
        'No farm location set. Update your profile or register with GPS to get local weather.';
    }
    initMap(); loadWeather(); loadAnnouncements();
    document.getElementById('refreshWeather').onclick=loadWeather;
    document.getElementById('useGps').onclick=useMyGps;
  });
})();
