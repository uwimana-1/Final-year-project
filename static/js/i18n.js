/* AGRISEASON RWANDA - i18n (English / Kinyarwanda)
 * LANG is persisted in localStorage so the farmer's choice survives reloads.
 */
const I18N = {
  en: {
    "nav.dashboard":"Dashboard","nav.advisor":"Season Advisor","nav.crops":"Crops",
    "nav.calendar":"Planting Calendar","nav.knowledge":"Knowledge","nav.admin":"Admin",
    "nav.logout":"Logout",
    "footer.disclaimer":"Advisory estimates only - verify with Meteo Rwanda or your extension officer.",
    "footer.source":"Weather: Open-Meteo / NASA POWER",
    "offline.banner":"No internet connection - weather data may be outdated. Reconnect for live satellite updates.",
    "land.subtitle":"Smart farming decisions for every Rwandan farmer",
    "land.weather":"Check weather — no account needed",
    "land.weatherHint":"Pick your district to see today's conditions and the 7-day forecast.",
    "land.announcements":"Announcements",
    "land.f1":"7-day forecast","land.f2":"Season advice","land.f3":"Crop recommendations",
    "land.f4":"Farming knowledge","land.next7":"Next 7 days rain",
    "land.signupForMore":"Sign up for season advice & crop tips",
    "auth.tagline":"Smart farming decisions for every Rwandan farmer",
    "auth.login":"Login","auth.register":"Register","auth.phone":"Phone number",
    "auth.password":"Password","auth.fullname":"Full name","auth.district":"District",
    "auth.sector":"Sector","auth.village":"Village / Cell","auth.location":"Farm location (optional - use GPS)",
    "auth.locate":"Locate","auth.confirm":"Confirm password","auth.selectDistrict":"Select district...",
    "auth.demo":"Demo admin login: phone admin, password admin123 (change in production!).",
    "auth.newHere":"New farmer? Tap <b>Register</b> above to create an account.",
    "auth.autoLoc":"Location is set automatically from your district — or tap Locate for GPS.",
    "auth.footer":"(c) 2026 AGRISEASON RWANDA - supporting Rwandan agriculture",
    "dash.title":"Farming Dashboard","dash.refresh":"Refresh weather",
    "dash.weatherError":"Weather service unavailable. Showing cached data if any.",
    "dash.temp":"Temperature","dash.rain":"Rain today","dash.humidity":"Humidity","dash.wind":"Wind",
    "dash.forecast7":"7-Day Forecast","dash.season":"Current Season",
    "dash.loading":"Loading...","dash.activity":"Recommended Activities","dash.map":"Your Farm Location",
    "dash.mapNote":"GPS location used for weather and advice.",
    "dash.useGps":"Use my GPS","dash.gpsSaved":"Location saved",
    "dash.gpsFail":"Could not get your location. Check GPS permissions and try again.",
    "dash.altitude":"altitude",
    "adv.title":"Agricultural Season Advisor","adv.subtitle":"Rainfall analysis, planting windows and drought risk for your location.",
    "adv.run":"Analyse my location","adv.analyzing":"Analysing weather and seasonal patterns...",
    "adv.currentPhase":"Current season phase","adv.droughtRisk":"Drought risk","adv.rainSummary":"Rain summary",
    "adv.alerts":"Weather & farming alerts","adv.windows":"Planting windows (estimated)",
    "adv.season":"Season","adv.prepare":"Land prep","adv.plant":"Plant","adv.harvest":"Harvest",
    "adv.windowsNote":"Estimated from Rwanda's bimodal rainfall pattern - always confirm with Meteo Rwanda forecasts.",
    "adv.sources":"Data sources & freshness","adv.forecast7":"7-day forecast rainfall",
    "adv.noAlerts":"No active alerts.",
    "adv.risk.low":"LOW","adv.risk.moderate":"MODERATE","adv.risk.high":"HIGH",
    "crops.title":"Crop Recommendations","crops.subtitle":"Choose a crop to see how suitable it is for your location and season.",
    "crops.selectPrompt":"Select a crop to view recommendations",
    "crops.verdict.high":"Highly suitable now","crops.verdict.good":"Suitable with care",
    "crops.verdict.risk":"Possible but risky","crops.verdict.no":"Not recommended now",
    "crops.why":"Why?","crops.requirements":"Requirements","crops.calendar":"Suggested calendar",
    "crops.rain":"Rain","crops.temp":"Temp","crops.duration":"Duration","crops.soil":"Soil",
    "cal.title":"Planting Calendar","cal.subtitle":"Seasonal activities for your selected crop.",
    "cal.chooseCrop":"Choose crop","cal.soil":"Soil type (optional)","cal.show":"Show calendar",
    "cal.placeholder":"Select a crop to view its planting calendar.",
    "cal.landPrep":"Land preparation","cal.planting":"Planting","cal.fertilizer":"Fertilizer application",
    "cal.weeding":"Weeding","cal.irrigation":"Irrigation","cal.harvest":"Harvesting",
    "know.title":"Agricultural Knowledge Centre","know.subtitle":"Practical guides for better farming.",
    "know.read":"Read more","know.tips":"Tips",
    "admin.title":"Administrator Dashboard","admin.users":"Registered farmers",
    "admin.search":"Search...","admin.announce":"Publish announcement",
    "admin.annTitle":"Title","admin.annBody":"Message to all farmers...","admin.publish":"Publish",
    "admin.account":"Admin account","admin.newPassword":"New password (leave blank to keep)",
    "admin.changePw":"Change password",
    "admin.totalUsers":"Total users","admin.farmers":"Farmers","admin.districts":"Districts covered",
    "admin.announcements":"Announcements","admin.name":"Name","admin.phone":"Phone","admin.district":"District",
    "admin.sector":"Sector","admin.joined":"Joined","admin.recentAnn":"Recent announcements",
    "act.p1":"Land preparation and planting for the long rains",
    "act.p2":"Weeding and top-dressing young crops",
    "act.p3":"Dry-season: irrigation and moisture conservation",
    "act.p4":"Land preparation for the short rains",
    "act.p5":"Harvesting and post-harvest handling",
    "act.alerts":"Alerts"
  },
  rw: {
    "nav.dashboard":"Ikibaho","nav.advisor":"Inama y'Ibihe","nav.crops":"Ibihingwa",
    "nav.calendar":"Kalendari y'Ubuhinzi","nav.knowledge":"Ubumenyi","nav.admin":"Umuyobozi",
    "nav.logout":"Sohoka",
    "footer.disclaimer":"Ibi bititegereje gusa - reba Meteo Rwanda cyangwa umuhuza w'ubuhinzi.",
    "footer.source":"Ibihe: Open-Meteo / NASA POWER",
    "offline.banner":"Nta murongo - amakuru y'ibihe ashobora kuba asa n'igihe. Ongeraho murongo.",
    "land.subtitle":"Amahuriro meza y'ubuhinzi ku bahinzi bose ba Rwanda",
    "land.weather":"Reba Ibihe —nta konti ukeneye",
    "land.weatherHint":"Hitamo akarere ubone ibihembo by'uuyu munsi n'ibya Mesi 7.",
    "land.announcements":"Amatangazo",
    "land.f1":"Ibihe bya Mesi 7","land.f2":"Inama y'Ibihe","land.f3":"Inama z'Ibihingwa",
    "land.f4":"Ubumenyi bw'Ubuhinzi","land.next7":"Imbura ya Mesi 7",
    "land.signupForMore":"Iyandikishe ubone inama n'ibihingwa",
    "auth.tagline":"Amahuriro meza y'ubuhinzi ku bahinzi bose ba Rwanda",
    "auth.login":"Injira","auth.register":"Iyandikishe","auth.phone":"Nimero ya telephone",
    "auth.password":"Ijambobanga","auth.fullname":"Amazina yose","auth.district":"Akarere",
    "auth.sector":"Umurenge","auth.village":"Umudugudu / Icyumba","auth.location":"Aho utera (ushobora gukoresha GPS)",
    "auth.locate":"Fata aho uri","auth.confirm":"Emeza ijambobanga","auth.selectDistrict":"Hitamo akarere...",
    "auth.demo":"Admin: telephone admin, ijambobanga admin123.",
    "auth.newHere":"Umuhinzi mushya? Kanda <b>Iyandikishe</b> hejuru gushyiramo konti.",
    "auth.autoLoc":"Aho uri byasetswa ako kanya uhereye ku akarere — cyangwa kanda Fata aho uri.",
    "auth.footer":"(c) 2026 AGRISEASON RWANDA - dukomeza ubuhinzi muri Rwanda",
    "dash.title":"Ikibaho cy'Ubuhinzi","dash.refresh":"Vugurura Ibihe",
    "dash.weatherError":"Serivisi y'ibihe ntayifashije. Turagaragaza amakuru aboneka.",
    "dash.temp":"Ubushyuhe","dash.rain":"Imbura uyu munsi","dash.humidity":"Ubuhehere","dash.wind":"Umuyaga",
    "dash.forecast7":"Ibihe bya Mesi 7","dash.season":"Igihe Cy'ubu",
    "dash.loading":"Birimo gufungurwa...","dash.activity":"Ibikorwa Byifuzo","dash.map":"Aho Watera",
    "dash.mapNote":"Aho uri na GPS bikoresha mu bibazo n'ubuhinzi.",
    "dash.useGps":"Fata aho uri","dash.gpsSaved":"Aho uri byabitswe",
    "dash.gpsFail":"Ntibashobotse kaptura aho uri. Reba permiso za GPS hanyuma ugerageze.",
    "dash.altitude":"m uburebure",
    "adv.title":"Inama y'Ibihe cy'Ubuhinzi","adv.subtitle":"Isuzuma ry'imbura, iby'igihe byo gutera n'ikora ry'amazi ku mwanya wawe.",
    "adv.run":"Isuzuma aho uri","adv.analyzing":"Gusuzuma ibihembo n'ibihe...",
    "adv.currentPhase":"Igihe cy'ubu","adv.droughtRisk":"Ikora ry'amazi make","adv.rainSummary":"Inyandiko y'imbura",
    "adv.alerts":"Amatangazo y'ibihembo n'ubuhinzi","adv.windows":"Ibihe byo gutera (bisobanuro)",
    "adv.season":"Igihe","adv.prepare":"Gutegura","adv.plant":"Guwera","adv.harvest":"Guturwa",
    "adv.windowsNote":"Bisobanuro bivuye ku miterere y'imbura ya Rwanda - reba Meteo Rwanda.",
    "adv.sources":"Inkomoko z'amakuru n'igihe","adv.forecast7":"Imbura ya Mesi 7",
    "adv.noAlerts":"Nta matangazo ahari.",
    "adv.risk.low":"Buke","adv.risk.moderate":"Hagande","adv.risk.high":"Ninshi",
    "crops.title":"Inama z'Ibihingwa","crops.subtitle":"Hitamo igihingwa ubone ko gishobora gutera aho uri n'igihe.",
    "crops.selectPrompt":"Hitamo igihingwa ubone inama",
    "crops.verdict.high":"Birashishikariza neza ubu","crops.verdict.good":"Birashobotoka neza",
    "crops.verdict.risk":"Birashobotoka no kwihangana","crops.verdict.no":"Ntibishoboka ubu",
    "crops.why":"Kubera iki?","crops.requirements":"Ibisabwa","crops.calendar":"Kalendari y'ibanze",
    "crops.rain":"Imbura","crops.temp":"Ubushyuhe","crops.duration":"Igihe","crops.soil":"Ubutaka",
    "cal.title":"Kalendari y'Ubuhinzi","cal.subtitle":"Ibikorwa by'igihe kuri cgihingwa wahisemo.",
    "cal.chooseCrop":"Hitamo igihingwa","cal.soil":"Ubwoko bw'ubutaka (ntegereje)","cal.show":"Erekana kalendari",
    "cal.placeholder":"Hitamo igihingwa ubone kalendari.",
    "cal.landPrep":"Gutegura umurima","cal.planting":"Guwera","cal.fertilizer":"Gushyira ifumbire",
    "cal.weeding":"Gusiba imitobe","cal.irrigation":"Amazi","cal.harvest":"Guturwa",
    "know.title":"Icumbi c'Ubumenyi bw'Ubuhinzi","know.subtitle":"Inama nziza zo guhaza ubuhinzi.",
    "know.read":"Soma ibindi","know.tips":"Inama",
    "admin.title":"Ikibaho cy'Ubuyobozi","admin.users":"Abahinzi baryanditse",
    "admin.search":"Shakisha...","admin.announce":"Ohereza Itangazo",
    "admin.annTitle":"Umutwe","admin.annBody":"Ubutumwa kuri bose...","admin.publish":"Ohereza",
    "admin.account":"Konti y'Ubuyobozi","admin.newPassword":"Ijambobanga rishya (simbuka rira)",
    "admin.changePw":"Hindura ijambobanga",
    "admin.totalUsers":"Abakoresha bose","admin.farmers":"Abahinzi","admin.districts":"Akarere gakoreshwa",
    "admin.announcements":"Amatangazo","admin.name":"Izina","admin.phone":"Telephone","admin.district":"Akarere",
    "admin.sector":"Umurenge","admin.joined":"Yandikanye","admin.recentAnn":"Amatangazo ya vuba",
    "act.p1":"Gutegura umurima no kwera ku mpera y'imbura ndende",
    "act.p2":"Gusiba imitobe no gushyira ifumbire ku bihingwa bishya",
    "act.p3":"Igihe cy'amazi make: gukoresha amazi no kubika",
    "act.p4":"Gutegura umurima ku mpera y'imbura ngufi",
    "act.p5":"Guturwa n'ibikorwa by'inyuma yo guturwa",
    "act.alerts":"Amatangazo"
  }
};

let LANG = localStorage.getItem('agr_lang') || 'en';

function t(key){ return (I18N[LANG] && I18N[LANG][key]) || I18N.en[key] || key; }

function applyI18n(){
  document.documentElement.lang = LANG==='rw' ? 'rw' : 'en';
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
  document.querySelectorAll('.lang-switch').forEach(sw=>{
    sw.addEventListener('change',e=>setLang(e.target.value));
  });
});
