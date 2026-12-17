
// ===== SAVE (localStorage) =====
const SAVE_KEY='tamagoshi-vinkigs-skoll-v2';
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
function defaultSave(){return{name:'Skoll',coins:100,hunger:100,hygiene:100,fun:100,energy:100,disease:0,day:1,evolution:'lobo-jovem',aura:'none',purchasedAuras:[],soundOn:true,startedAt:Date.now(),lastSeen:Date.now(),sickMinutes:0,sunPoints:0,sonoAutoLigado:true,dormirAs:'22:00',acordarAs:'07:00',sonoAdiadoAte:0,sonoManual:false};}
let save=defaultSave(),hasSave=false;
function persist(){save.lastSeen=Date.now();try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));hasSave=true;}catch(e){}}
function loadSave(){
 try{const raw=localStorage.getItem(SAVE_KEY);if(!raw)return;
  const loaded={...defaultSave(),...JSON.parse(raw)};hasSave=true;
  const elapsed=Math.max(0,Date.now()-(loaded.lastSeen||Date.now()));
  const hours=elapsed/3600000,minutes=elapsed/60000,days=Math.floor(elapsed/86400000);
  let sick=loaded.sickMinutes||0,disease=loaded.disease||0;
  if(loaded.hunger<20||loaded.hygiene<20){sick+=minutes;if(sick>=120){disease=Math.min(3,disease+Math.floor(sick/120));sick%=120;}}
  const dormindo=isSleepTime(new Date(),loaded.dormirAs,loaded.acordarAs)&&(loaded.sonoAutoLigado!==false)&&(loaded.sonoAdiadoAte||0)<=Date.now();
  save={...loaded,hunger:clamp(loaded.hunger-hours*(dormindo?5:10)),hygiene:clamp(loaded.hygiene-hours*(dormindo?6.25:12.5)),fun:clamp(loaded.fun-hours*(dormindo?(100/12)*0.1:(100/12))),energy:clamp(loaded.energy+hours*(dormindo?6:-(100/12))),disease,sickMinutes:sick,day:loaded.day+days,lastSeen:Date.now(),
   sonoAdiadoAte:isSleepTime(new Date(),loaded.dormirAs,loaded.acordarAs)?(loaded.sonoAdiadoAte||0):0,
   sonoManual:isSleepTime(new Date(),loaded.dormirAs,loaded.acordarAs)?!!loaded.sonoManual:false};
 }catch(e){}
}
function parseSleepMinutes(v){if(typeof v!=='string')return null;const m=v.match(/^(\d{1,2}):(\d{2})/);if(!m)return null;const h=+m[1],min=+m[2];if(h>23||min>59)return null;return h*60+min;}
function isSleepTime(now,dormir,acordar){const s=parseSleepMinutes(dormir),e=parseSleepMinutes(acordar);if(s===null||e===null||s===e)return false;const c=now.getHours()*60+now.getMinutes();return s<e?(c>=s&&c<e):(c>=s||c<e);}
