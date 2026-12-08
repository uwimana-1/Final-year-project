/* Registration page: district->coords autofill + GPS + mini map */
(function(){
  let map, marker;
  const coords = {}; // district -> {lat,lon} fetched from /api/locations? we need coords file

  async function loadCoords(){
    try{
      // district_coords is exposed via a dedicated endpoint? Use /api/district-coords
      const d = await fetchJSON('/api/district-coords');
      Object.assign(coords, d);
    }catch(e){ /* coords optional */ }
  }

  function setPoint(lat, lon){
    document.getElementById('latInput').value = lat.toFixed(5);
    document.getElementById('lonInput').value = lon.toFixed(5);
    document.getElementById('gpsCoords').value = lat.toFixed(4)+', '+lon.toFixed(4);
    if(map){
      if(marker) marker.setLatLng([lat,lon]);
      else marker = L.marker([lat,lon]).addTo(map);
      map.setView([lat,lon],12);
    }
  }

  let districtLayer=null;
  async function paintDistrict(name){
    if(!map) return;
    try{
      const geo=await fetchJSON('/api/rwanda-map');
      if(districtLayer) map.removeLayer(districtLayer);
      districtLayer=L.geoJSON(geo,{
        style:f=>f.properties.shapeName===name
          ? {color:'#f0ad4e',weight:3,fillColor:'#fff3cd',fillOpacity:.5}
          : {color:'#1b7a3d',weight:1,fillColor:'#d4edda',fillOpacity:.15},
        onEachFeature:(f,l)=>l.bindTooltip(f.properties.shapeName,{sticky:true})
      }).addTo(map);
      if(name){
        districtLayer.eachLayer(l=>{
          if(l.feature&&l.feature.properties.shapeName===name)
            map.fitBounds(l.getBounds(),{padding:[15,15]});
        });
      }
    }catch(e){}
  }

  function initMap(){
    const el = document.getElementById('miniMap');
    if(!el || typeof L==='undefined') return;
    map = L.map(el).setView([-1.94,30.06],8);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
      attribution:'© OpenStreetMap'}).addTo(map);
    map.on('click', e=>setPoint(e.latlng.lat, e.latlng.lng));
    paintDistrict('');
  }

  document.addEventListener('DOMContentLoaded', async ()=>{
    await loadCoords();
    initMap();

    const sel = document.getElementById('districtSel');
    sel.addEventListener('change', ()=>{
      const c = coords[sel.value];
      paintDistrict(sel.value);
      if(c && map){ map.setView([c.lat,c.lon],9);
        if(marker) marker.setLatLng([c.lat,c.lon]);
        else marker=L.marker([c.lat,c.lon]).addTo(map);
        setPoint(c.lat,c.lon);
      }
    });

    // Geocode sector/village + district to place the marker automatically
    let geoTimer=null;
    async function geocodeAddress(){
      const district=sel.value;
      const sector=document.querySelector('input[name="sector"]')?.value.trim();
      const village=document.querySelector('input[name="village"]')?.value.trim();
      if(!district||(!sector&&!village)) return;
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
      if(!navigator.geolocation){ alert('GPS not supported on this device.'); return; }
      navigator.geolocation.getCurrentPosition(
        p=>setPoint(p.coords.latitude, p.coords.longitude),
        ()=>alert('Could not get your location. Check permissions.'));
    });
  });
})();
