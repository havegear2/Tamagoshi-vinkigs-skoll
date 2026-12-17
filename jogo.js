
// ===== LOGICA DO JOGO =====
let screen='capa',message='Um novo começo na floresta.',saveNotice='';
let eating=false,bathing=false,playing=false,sleeping=false;
let lastActivity=Date.now(),promptArmed=true,sleepPromptOpen=false,lastTick=Date.now();
let audioCtx=null;
function beep(freq){if(!save.soundOn)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='square';o.frequency.value=freq||660;g.gain.value=.05;o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.12);}catch(e){}}
function update(fn,msg){save=fn(save);if(msg)message=msg;persist();render();}
['pointerdown','keydown','touchstart'].forEach(ev=>window.addEventListener(ev,()=>lastActivity=Date.now(),{passive:true}));
function autoSleeping(){const now=new Date();const inW=isSleepTime(now,save.dormirAs,save.acordarAs);const active=Date.now()-lastActivity<5*60*1000;
 return save.sonoAutoLigado&&inW&&save.sonoAdiadoAte<=Date.now()&&(save.sonoManual||(!sleepPromptOpen&&!(promptArmed&&active)));}
function isSleepingVisual(){return sleeping||autoSleeping()||save.energy<15;}
function mood(){return isSleepingVisual()?'sleeping':save.disease>=2?'sick':save.hunger<30?'hungry':save.hygiene<30?'dirty':save.fun>80?'happy':'base';}
function novoJogo(){beep(880);try{localStorage.removeItem(SAVE_KEY);}catch(e){}hasSave=false;save=defaultSave();message='Um novo começo na floresta.';document.getElementById('pet-name').value='Skoll';mostrarTela('tutorial');}
function continuarJogo(){beep(880);if(hasSave){mostrarTela('jogo');message='Bem-vindo de volta, guardião.';render();}else mostrarTela('tutorial');}
function comecarJornada(){const nome=document.getElementById('pet-name').value.trim()||'Skoll';save={...save,name:nome,startedAt:Date.now()};hasSave=true;persist();beep(880);message=nome+' entrou na jornada!';mostrarTela('jogo');render();}
function showEating(){eating=true;render();setTimeout(()=>{eating=false;render();},1500);}
function acao(tipo){
 if(tipo==='comer'){beep(520);showEating();update(s=>({...s,hunger:clamp(s.hunger+10),energy:clamp(s.energy+5)}),'Skoll comeu! +10 Fome e +5 Energia.');}
 if(tipo==='banho'&&!bathing){beep(760);bathing=true;render();setTimeout(()=>{bathing=false;update(s=>({...s,hygiene:clamp(s.hygiene+35)}),'Banho completo! Cheirinho de floresta.');},1200);}
 if(tipo==='brincar'&&!playing){beep(700);playing=true;setTimeout(()=>{playing=false;render();},1200);update(s=>({...s,fun:clamp(s.fun+15),energy:clamp(s.energy+5)}),'Brincadeira boa! +15 Diversão e +5 Energia.');}
 if(tipo==='dormir'&&!sleeping){beep(320);sleeping=true;update(s=>({...s,energy:clamp(s.energy+40)}),'Skoll tirou um cochilo rápido.');setTimeout(()=>{sleeping=false;render();},3000);}
 if(tipo==='curar'){if(save.disease===0){message='Skoll já está saudável.';render();return;}if(save.coins<30){message='Você precisa de 30 moedas para curar.';render();return;}beep(880);update(s=>({...s,disease:Math.max(0,s.disease-1),coins:s.coins-30}),'Cura feita. Skoll se sente melhor.');}
}
function dormirAgora(){beep(320);sleepPromptOpen=false;fecharModal();update(s=>({...s,sonoManual:true,sonoAdiadoAte:0}),'Skoll foi dormir. Boa noite!');}
function adiarSono(){beep(700);sleepPromptOpen=false;fecharModal();update(s=>({...s,sonoAdiadoAte:Date.now()+3600000,sonoManual:false}),'Skoll vai jogar mais um pouco. Sono adiado por 1 hora.');}
function acordarSkoll(){beep(880);update(s=>({...s,sonoManual:false,sonoAdiadoAte:Date.now()+3600000}),'Skoll acordou! Vamos jogar mais um pouco.');}
// decaimento a cada 30s + relogio/sono a cada 1s
setInterval(()=>{const now=Date.now(),deltaMin=(now-lastTick)/60000;lastTick=now;
 if(screen!=='jogo'||deltaMin<=0||deltaMin>120)return;const hours=deltaMin/60;
 let sick=save.sickMinutes||0,disease=save.disease;
 if(save.hunger<20||save.hygiene<20){sick+=deltaMin;if(sick>=120){disease=Math.min(3,disease+1);sick=0;}}else sick=0;
 const dorm=isSleepingVisual(),inW=isSleepTime(new Date(),save.dormirAs,save.acordarAs);
 save={...save,sonoAdiadoAte:inW?save.sonoAdiadoAte:0,sonoManual:inW?save.sonoManual:false,
  hunger:clamp(save.hunger-hours*(dorm?5:10)),hygiene:clamp(save.hygiene-hours*(dorm?6.25:12.5)),
  fun:clamp(save.fun-hours*(dorm?(100/12)*0.1:(100/12))),energy:clamp(save.energy+hours*(dorm?6:-(100/12))),disease,sickMinutes:sick};
 persist();render();},30000);
setInterval(()=>{if(screen!=='jogo')return;
 const inW=isSleepTime(new Date(),save.dormirAs,save.acordarAs);
 if(!inW||!save.sonoAutoLigado||save.sonoAdiadoAte>Date.now())promptArmed=true;
 else if(save.sonoManual)promptArmed=false;
 else if(promptArmed){const active=Date.now()-lastActivity<5*60*1000;promptArmed=false;if(active&&!sleepPromptOpen){sleepPromptOpen=true;abrirAvisoSono();}}
 render();},1000);
setInterval(()=>{if(screen==='jogo')persist();},60000);
// ===== LOJA =====
function comprarUsavel(kind){const item=LOJA_USAVEIS.find(i=>i.kind===kind);
 if(save.coins<item.price){message='Moedas insuficientes para essa compra.';abrirLoja();return;}
 beep(920);if(kind==='fruit'||kind==='meat')showEating();
 update(s=>({...s,coins:s.coins-item.price,
  hunger:kind==='fruit'?clamp(s.hunger+10):kind==='meat'?clamp(s.hunger+20):s.hunger,
  energy:kind==='fruit'?clamp(s.energy+5):kind==='meat'?clamp(s.energy+10):s.energy,
  disease:kind==='medicine'?Math.max(0,s.disease-1):s.disease,
  hygiene:kind==='soap'?clamp(s.hygiene+30):s.hygiene}),
  kind==='fruit'?'Fruta comida! +10 Fome e +5 Energia.':kind==='meat'?'Carne comida! +20 Fome e +10 Energia.':kind==='medicine'?'Remédio aplicado. Doença aliviada.':'Item usado na hora. Skoll agradece!');
 abrirLoja();}
function comprarAura(aura){if(save.purchasedAuras.includes(aura)){update(s=>({...s,aura}),'Aura ativada.');abrirLoja('decoration');return;}
 if(save.coins<100){message='A Aura de Proteção custa 100 moedas.';abrirLoja('decoration');return;}
 beep(980);update(s=>({...s,coins:s.coins-100,purchasedAuras:[...s.purchasedAuras,aura],aura}),'Aura de Proteção comprada e ativada.');abrirLoja('decoration');}
// ===== CACA AO SOL =====
let sol={fase:'setup',nivel:'easy',pontos:0,moedas:0,restante:0,fim:0,timerMove:null,timerTempo:null};
function comecarSol(nivel){const cfg=SOL_NIVEIS[nivel];if(save.energy<cfg.cost){message='Energia insuficiente para essa partida.';abrirCaca();return;}
 sol={fase:'playing',nivel,pontos:0,moedas:0,restante:cfg.seconds,fim:Date.now()+cfg.seconds*1000,timerMove:null,timerTempo:null};
 beep(900);update(s=>({...s,energy:clamp(s.energy-cfg.cost)}),'Partida iniciada! -'+cfg.cost+' Energia.');abrirCaca();
 sol.timerMove=setInterval(moverSol,cfg.speed);
 sol.timerTempo=setInterval(()=>{sol.restante=Math.max(0,Math.ceil((sol.fim-Date.now())/1000));
  const el=document.getElementById('sol-tempo');if(el)el.textContent=sol.restante+'s';
  const bar=document.getElementById('sol-barra');if(bar)bar.style.width=(sol.restante/cfg.seconds*100)+'%';
  if(sol.restante<=0){clearInterval(sol.timerMove);clearInterval(sol.timerTempo);sol.fase='finished';abrirCaca();}},200);}
function moverSol(){const el=document.getElementById('sol');if(!el)return;el.style.left=(8+Math.random()*76)+'%';el.style.top=(10+Math.random()*66)+'%';}
function clicarSol(){if(sol.fase!=='playing')return;const reward=SOL_NIVEIS[sol.nivel].coins;beep(1050);moverSol();sol.pontos++;sol.moedas+=reward;
 update(s=>({...s,sunPoints:s.sunPoints+1,coins:s.coins+reward}),'Sol capturado! +1 ponto e +'+reward+' moedas.');
 const p=document.getElementById('sol-pontos');if(p)p.textContent=sol.pontos;const m=document.getElementById('sol-moedas');if(m)m.textContent='+'+sol.moedas;}
function fecharSol(){clearInterval(sol.timerMove);clearInterval(sol.timerTempo);sol.fase='setup';fecharModal();}
