/* Registration page: auto location from district/geocode + GPS locate */
(function(){
  const coords = {}; // district -> {lat,lon} from /api/district-coords

  async function loadCoords(){
    try{
      const d = await fetchJSON('/api/district-coords');
      Object.assign(coords, d);
    }catch(e){ /* coords optional */ }
  }

  function setPoint(lat, lon){
    document.getElementById('latInput').value = lat.toFixed(5);
    document.getElementById('lonInput').value = lon.toFixed(5);
    document.getElementById('gpsCoords').value = lat.toFixed(4)+', '+lon.toFixed(4);
  }

  document.addEventListener('DOMContentLoaded', async ()=>{
    await loadCoords();

    const sel = document.getElementById('districtSel');
    sel.addEventListener('change', ()=>{
      const c = coords[sel.value];
      if(c) setPoint(c.lat, c.lon);
      geocodeAddress();
    });

    // Auto-locate from sector/village text as the user types
    let geoTimer=null;
    async function geocodeAddress(){
      const district=sel.value;
      const sector=document.querySelector('input[name="sector"]')?.value.trim();
      const village=document.querySelector('input[name="village"]')?.value.trim();
      if(!district||(!sector&&!village)) return;
      // keep the more precise result: only override district centre
      // when geocoding finds something; user can still tap Locate for GPS
      const addr=[village,sector,district,'Rwanda'].filter(Boolean).join(', ');
      try{
        const g=await fetchJSON('/api/geocode?q='+encodeURIComponent(addr));
        if(g&&g.lat!=null) setPoint(g.lat,g.lon);
      }catch(e){ /* keep district centre */ }
    }
    ['sector','village'].forEach(n=>{
      document.querySelector(`input[name="${n}"]`)?.addEventListener('input',()=>{
        clearTimeout(geoTimer); geoTimer=setTimeout(geocodeAddress,800);
      });
    });

    document.getElementById('locateBtn')?.addEventListener('click', ()=>{
      const out=document.getElementById('gpsCoords');
      if(!navigator.geolocation){ alert('GPS not supported on this device.'); return; }
      out.value='Locating…';
      navigator.geolocation.getCurrentPosition(
        p=>setPoint(p.coords.latitude, p.coords.longitude),
        ()=>{ out.value=''; alert('Could not get your location. Check permissions.'); },
        {enableHighAccuracy:true, timeout:15000});
    });
  });
})();
