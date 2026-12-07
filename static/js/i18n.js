/* AGRISEASON RWANDA - i18n (English / Kinyarwanda) */
const I18N = {
  en: {
    "nav.dashboard":"Dashboard","nav.advisor":"Season Advisor","nav.crops":"Crops",
    "nav.calendar":"Planting Calendar","nav.knowledge":"Knowledge","nav.admin":"Admin",
    "nav.logout":"Logout",
    "footer.disclaimer":"Advisory estimates only — verify with Meteo Rwanda or your extension officer.",
    "footer.source":"Weather: Open-Meteo / NASA POWER",
    "offline.banner":"⚠ No internet connection — weather data may be outdated. Reconnect for live satellite updates.",
    "auth.tagline":"Smart farming decisions for every Rwandan farmer",
    "auth.login":"Login","auth.register":"Register","auth.phone":"Phone number",
    "auth.password":"Password","auth.fullname":"Full name","auth.district":"District",
    "auth.sector":"Sector","auth.village":"Village / Cell","auth.location":"Farm location (optional — use GPS)",
    "auth.locate":"Locate","auth.confirm":"Confirm password","auth.selectDistrict":"Select district…",
    "auth.demo":"Demo admin login: phone <b>admin</b>, password <b>admin123</b> (change in production!).",
    "auth.footer":"© 2026 AGRISEASON RWANDA — supporting Rwandan agriculture",
    "dash.title":"Farming Dashboard","dash.refresh":"↻ Refresh weather",
    "dash.weatherError":"Weather service unavailable. Showing cached data if any.",
    "dash.temp":"Temperature","dash.rain":"Rain today","dash.humidity":"Humidity","dash.wind":"Wind",
    "dash.forecast7":"7-Day Forecast","dash.season":"Current Season",
    "dash.loading":"Loading…","dash.activity":"Recommended Activities","dash.map":"Your Farm Location",
    "dash.mapNote":"GPS location used for weather and advice.",
    "adv.title":"Agricultural Season Advisor","adv.subtitle":"Rainfall analysis, planting windows and drought risk for your location.",
    "adv.run":"Analyse my location","adv.analyzing":"Analysing weather and seasonal patterns…",
    "adv.currentPhase":"Current season phase","adv.droughtRisk":"Drought risk","adv.rainSummary":"Rain summary",
    "adv.alerts":"Weather & farming alerts","adv.windows":"Planting windows (estimated)",
    "adv.season":"Season","adv.prepare":"Land prep","adv.plant":"Plant","adv.harvest":"Harvest",
    "adv.windowsNote":"Estimated from Rwanda's bimodal rainfall pattern — always confirm with Meteo Rwanda forecasts.",
    "adv.sources":"Data sources & freshness","adv.forecast7":"7-day forecast rainfall",
    "crops.title":"Crop Recommendations","crops.subtitle":"Choose a crop to see how suitable it is for your location and season.",
    "crops.selectPrompt":"Select a crop to view recommendations",
    "cal.title":"Planting Calendar","cal.subtitle":"Seasonal activities for your selected crop.",
    "cal.chooseCrop":"Choose crop","cal.soil":"Soil type (optional)","cal.show":"Show calendar",
    "cal.placeholder":"Select a crop to view its planting calendar.",
    "know.title":"Agricultural Knowledge Centre","know.subtitle":"Practical guides for better farming.",
    "admin.title":"Administrator Dashboard","admin.users":"Registered farmers",
    "admin.search":"Search…","admin.announce":"Publish announcement",
    "admin.annTitle":"Title","admin.annBody":"Message to all farmers…","admin.publish":"Publish",
    "admin.account":"Admin account","admin.newPassword":"New password (leave blank to keep)",
    "admin.changePw":"Change password"
  },
  rw: {
    "nav.dashboard":"Ikibaho","nav.advisor":"Inama y'ibihe","nav.crops":"Ibihingwa",
    "nav.calendar":"Kalendari y'ubuhinzi","nav.knowledge":"Ubumenyi","nav.admin":"Umuyobozi",
    "nav.logout":"Sohoka",
    "footer.disclaimer":"Ibi bigomba gusuzumwa n' Meteo Rwanda cyangwa umuhuza w'ubuhinzi.",
    "footer.source":"Ibihe: Open-Meteo / NASA POWER",
    "offline.banner":"⚠ Nta murongo — amakuru y'ibihe ashobora kuba asa n'igihe. Ongeraho murongo.",
    "auth.tagline":"Amahuriro meza y'ubuhinzi muri Rwanda",
    "auth.login":"Injira","auth.register":"Iyandikishe","auth.phone":"Nimero ya telephone",
    "auth.password":"Ijambobanga","auth.fullname":"Amazina yose","auth.district":"Akarere",
    "auth.sector":"Umurenge","auth.village":"Umudugudu / Icyumba","auth.location":"Aho utera (ushobora gukoresha GPS)",
    "auth.locate":"Fata aho uri","auth.confirm":"Emeza ijambobanga","auth.selectDistrict":"Hitamo akarere…",
    "auth.demo":"Admin: telephone <b>admin</b>, ijambobanga <b>admin123</b>.",
    "auth.footer":"© 2026 AGRISEASON RWANDA — dukoresha ubuhinzi muri Rwanda",
    "dash.title":"Ikibaho cy'ubuhinzi","dash.refresh":"↻ Vugurura ibihembo",
    "dash.weatherError":"Serivisi y'ibihe ntayifashije. Turagaragaza amakuru aboneka.",
    "dash.temp":"Ubushyuhe","dash.rain":"Imbura uyu munsi","dash.humidity":"Ubuhehere","dash.wind":"Umuyaga",
    "dash.forecast7":"Ibihe bya maddeni 7","dash.season":"Igihe cy'ubu",
    "dash.loading":"Birimo gufungurwa…","dash.activity":"Ibikorwa byifuzo","dash.map":"Aho watera",
    "dash.mapNote":"Aho uri n'GPS bikoresha ku bibazo n'ubuhinzi.",
    "adv.title":"Inama y'Igihe cy'Ubuhinzi","adv.subtitle":"Isuzuma ry'imbura,=formtime n'ikora ry'amazi.",
    "adv.run":"Isuzuma aho uri","adv.analyzing":"Gusuzuma ibihembo n'ibihe…",
    "adv.currentPhase":"Igihe cy'ubu","adv.droughtRisk":"Ikora ry'amazi make","adv.rainSummary":"Inyandiko y'imbura",
    "adv.alerts":"Amatangazo y'ibihembo n'ubuhinzi","adv.windows":"Ibihe byo gutera (bisobanuro)",
    "adv.season":"Igihe","adv.prepare":"Gutegura","adv.plant":"Guwera","adv.harvest":"Guturwa",
    "adv.windowsNote":"Bisobanuro bivuye ku miterere y'imbura ya Rwanda — reba Meteo Rwanda.",
    "adv.sources":"Inkomoko z'amakuru n'igihe","adv.forecast7":"Imbura ya maddeni 7",
    "crops.title":"Inama z'Ibihingwa","crops.subtitle":"Hitamo igihingwa ubone ko gishobora gutera aho uri.",
    "crops.selectPrompt":"Hitamo igihingwa ubone inama",
    "cal.title":"Kalendari y'Ubuhinzi","cal.subtitle":"Ibikorwa by'igihe kuri cgihingwa wahisemo.",
    "cal.chooseCrop":"Hitamo igihingwa","cal.soil":"Ubwoko bw'ubutaka (ntegereje)","cal.show":"Erekana kalendari",
    "cal.placeholder":"Hitamo igihingwa ubone kalendari.",
    "know.title":"Icumbi c'Ubumenyi bw'Ubuhinzi","know.subtitle":"Inama nziza zo guhaza ubuhinzi.",
    "admin.title":"Ikibaho cy'Umuyobozi","admin.users":"Abahinzi baryanditse",
    "admin.search":"Shakisha…","admin.announce":"Ohereza_itangazo",
    "admin.annTitle":"Umutwe","admin.annBody":"Ubutumwa kuri bose…","admin.publish":"Ohereza",
    "admin.account":"Konti y'umuyobozi","admin.newPassword":"Ijambobanga rishya (simbuka rira)",
    "admin.changePw":"Hindura ijambobanga"
  }
};

let LANG = localStorage.getItem('agr_lang') || 'en';

function t(key){ return (I18N[LANG] && I18N[LANG][key]) || I18N.en[key] || key; }

function applyI18n(){
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const v = t(el.getAttribute('data-i18n'));
    if(v) el.innerHTML = v;
  });
  document.querySelectorAll('[data-i18n-attr]').forEach(el=>{
    el.getAttribute('data-i18n-attr').split(';').forEach(pair=>{
      const [attr,key]=pair.split(':');
      if(attr&&key) el.setAttribute(attr,t(key));
    });
  });
  const sw=document.getElementById('langSwitch');
  if(sw) sw.value=LANG;
}

function setLang(l){
  LANG=l; localStorage.setItem('agr_lang',l); applyI18n();
  document.dispatchEvent(new CustomEvent('langchange'));
}

document.addEventListener('DOMContentLoaded',()=>{
  applyI18n();
  const sw=document.getElementById('langSwitch');
  if(sw) sw.addEventListener('change',e=>setLang(e.target.value));
});
