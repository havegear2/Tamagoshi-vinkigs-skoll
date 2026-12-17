
// ===== INTERFACE =====
const $=id=>document.getElementById(id);
function mostrarTela(t){screen=t;['capa','tutorial','nome','jogo'].forEach(x=>$(x).classList.toggle('hidden',x!==t));if(t==='jogo')render();}
function barColor(v){return v<25?'var(--danger)':v<50?'var(--warn)':'var(--good)';}
function diseaseLabel(d){return d===0?'Saudável':d===1?'Levemente doente':d===2?'Doente':'Muito doente';}
function estadoSprite(){return bathing?'banho':isSleepingVisual()?'dormindo':save.disease>=2?'doente':save.hunger<30?'fome':save.hygiene<30?'sujo':(save.fun>80||playing)?'feliz':'base';}
function render(){if(screen!=='jogo')return;
 const now=new Date(),hour=now.getHours(),night=hour>=18||hour<6;
 $('fundo-jogo').src=night?'fundo-noite.gif':'fundo-dia.gif';
 $('astro').textContent=night?'🌙':'☀️';$('ceu-extra').textContent=night?'⭐':'☁️';
 const hh=String(hour).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
 $('topo').innerHTML='<span>🐺 '+save.name+'</span><span>•</span><span>🪙 '+save.coins+'</span><span>•</span><span>🕐 '+hh+'</span><span>•</span><span>Dia '+save.day+'</span>';
 const bars=[['Fome','🍖',save.hunger],['Higiene','🧽',save.hygiene],['Diversão','🎮',save.fun],['Energia','⚡',save.energy]];
 $('barras').innerHTML=bars.map(b=>'<div class="status-box"><div class="barra-topo"><span>'+b[1]+' '+b[0]+'</span><span>'+b[2]+'</span></div><div class="bar-track"><div class="bar-fill" style="width:'+b[2]+'%;background:'+barColor(b[2])+'"></div></div></div>').join('');
 const m=mood(),auto=autoSleeping();
 $('balao').textContent=eating?'🍖 Nhom nhom! 😋':isSleepingVisual()?'Zzz… recarregando energia.':m==='sick'?'Estou me sentindo mal… me ajuda?':m==='hungry'?'Estou com fome! Tem um lanchinho?':m==='dirty'?'Preciso de banho!':m==='happy'?'Au au! Estou feliz!':'Vamos perseguir o sol juntos?';
 $('balao').className=eating?'eating-bubble':'';
 const estado=estadoSprite(),jovem=save.evolution==='lobo-jovem';
 const img=$('skoll'),extra=$('skoll-extra'),anim=$('skoll-anim');
 extra.className='hidden';
 if(jovem&&playing&&estado==='feliz'){img.src='skoll_brincar_1.png';extra.src='skoll_brincar_2.png';extra.className='play-frame-2';anim.className='play-run';}
 else if(jovem&&(estado==='base'||estado==='feliz')){img.src='skoll_novo_base.png';extra.src='skoll_novo_base_piscando.png';extra.className='blink-closed';anim.className='anim-base';}
 else{img.src=''+SPRITES[save.evolution][estado];
  anim.className=bathing?'floaty':estado==='feliz'?'anim-happy':estado==='doente'?'anim-sick':estado==='fome'?'anim-hungry':estado==='dormindo'?'anim-sleeping':'anim-base';}
 if(save.aura!=='none')anim.className+=' aura-'+save.aura;
 $('efeitos').innerHTML=(estado==='sujo'?'<div class="fly-orbit fly-orbit-1"><span class="fly"></span></div><div class="fly-orbit fly-orbit-2"><span class="fly"></span></div>':'')+(estado==='dormindo'?'<div class="zzz-wrap"><span class="zzz zzz-1">Z</span><span class="zzz zzz-2">z</span><span class="zzz zzz-3">z</span></div>':'');
 $('sombra').className='pet-shadow'+(estado==='feliz'&&!jovem?' shadow-happy':'');
 $('forma').textContent=EVOLUCOES[save.evolution].label+' • '+(m==='sleeping'?(auto?'Dormindo (sono automático)':'Dormindo'):m==='sick'?'Doente':m==='hungry'?'Com fome':m==='dirty'?'Sujo':m==='happy'?'Feliz':'Tranquilo');
 $('bolhas').classList.toggle('hidden',!bathing);
 const cores=['#d7f5dc|#166534','#fff1bd|#8a6100','#ffd9b8|#8a3a00','#ffd2d2|#8a1717'][save.disease].split('|');
 $('saude').style.background=cores[0];$('saude').style.color=cores[1];
 $('saude').innerHTML='<span>❤️ Saúde</span><span>'+diseaseLabel(save.disease)+(save.disease>0?' • Nível '+save.disease:'')+'</span>';
 $('msg').textContent=auto?'Skoll está dormindo (sono automático)':message;
 $('btn-acordar').classList.toggle('hidden',!auto);
 $('btn-curar').disabled=save.disease===0;$('btn-banho').disabled=bathing;$('btn-brincar').disabled=playing;$('btn-dormir').disabled=sleeping;
 $('save-notice').classList.toggle('hidden',!saveNotice);
 if(saveNotice)$('save-notice').innerHTML='<span>'+saveNotice+'</span>';
}
function abrirModal(html){$('modal-card').innerHTML=html;$('modal').classList.remove('hidden');}
function fecharModal(){$('modal').classList.add('hidden');if(screen==='jogo')render();}
function topoModal(titulo,fechar){return '<div class="modal-topo"><h2>'+titulo+'</h2><button class="fechar" onclick="'+(fechar||'fecharModal()')+'">✕ Fechar</button></div>';}
function abrirLoja(tab){tab=tab||'usables';beep(760);
 let corpo='';
 if(tab==='usables')corpo=LOJA_USAVEIS.map(i=>'<div class="item"><div><p><b>'+i.icon+' '+i.name+'</b></p><p class="efeito">'+i.effect+'</p></div><button class="gold-btn comprar" onclick="comprarUsavel(\''+i.kind+'\')">'+i.price+'🪙 Comprar</button></div>').join('');
 else corpo=AURAS.map(i=>'<div class="item"><div><p><b>'+i.color+' '+i.name+'</b></p><p class="efeito">'+(save.purchasedAuras.includes(i.aura)?'Comprada • toque para ativar':'Glow colorido ao redor do Skoll')+'</p></div><button class="gold-btn comprar" onclick="comprarAura(\''+i.aura+'\')">'+(save.purchasedAuras.includes(i.aura)?'Ativar':'100🪙')+'</button></div>').join('')
  +'<button class="largo borda" onclick="update(s=>({...s,aura:\'none\'}),\'Aura removida.\');abrirLoja(\'decoration\')">Remover aura</button>';
 abrirModal(topoModal('🛒 Loja')+'<p><b style="color:#a57100">🪙 '+save.coins+' moedas</b></p>'
  +'<div class="abas"><button class="'+(tab==='usables'?'tab-active':'tab-idle')+'" onclick="abrirLoja(\'usables\')">Usáveis</button><button class="'+(tab==='decoration'?'tab-active':'tab-idle')+'" onclick="abrirLoja(\'decoration\')">Decoração</button></div>'
  +corpo+'<p class="centro-txt"><b>'+message+'</b></p>');}
function abrirCaca(){beep(900);const cfg=SOL_NIVEIS[sol.nivel];let corpo='';
 if(sol.fase==='setup')corpo='<p><b>Escolha a dificuldade. A Energia é descontada na hora ao começar.</b></p>'
  +Object.keys(SOL_NIVEIS).map(d=>{const c=SOL_NIVEIS[d],blocked=save.energy<c.cost;
   return '<div class="item"><div><p><b>'+c.label+'</b></p><p class="efeito">⏱ '+c.seconds+' segundos • ⚡ '+c.cost+' Energia</p><p class="efeito">Clique: +1 ponto e +'+c.coins+' moedas</p><p class="efeito">'+c.desc+'</p></div><button '+(blocked?'disabled':'')+' class="'+(blocked?'':'gold-btn ')+'comprar" onclick="comecarSol(\''+d+'\')">'+(blocked?'Sem energia':'Começar')+'</button></div>';}).join('')
  +'<p class="centro-txt"><b>Cada clique no sol: +1 ponto e +2 moedas no Fácil, +3 no Médio e +5 no Difícil.</b></p>';
 else if(sol.fase==='playing')corpo='<p class="tempo-sol" id="sol-tempo">'+sol.restante+'s</p><p class="centro-txt"><b>Tempo restante</b></p><div class="bar-track"><div class="bar-fill" id="sol-barra" style="width:100%;background:var(--gold)"></div></div>'
  +'<p><b>⭐ Pontos da partida: <span id="sol-pontos">'+sol.pontos+'</span> &nbsp; 🪙 Moedas ganhas: <span id="sol-moedas">+'+sol.moedas+'</span></b></p>'
  +'<div id="arena-sol"><button id="sol" class="sun-pulse" style="left:40%;top:30%;font-size:'+cfg.size+'px" onclick="clicarSol()" aria-label="Sol para capturar">☀️</button><p class="dica-sol">Toque no sol para capturar</p></div>';
 else corpo='<div class="destaque centro-txt"><h3>⏰ Tempo acabou!</h3><p><b>⭐ Pontos de cliques: '+sol.pontos+'</b></p><p><b>🪙 Moedas de cliques: +'+sol.moedas+'</b></p><div class="grade2"><button class="gold-btn largo" onclick="sol.fase=\'setup\';abrirCaca()">Jogar de novo</button><button class="largo borda" onclick="fecharSol()">Voltar</button></div></div>';
 abrirModal(topoModal('☀️ Caça ao Sol','fecharSol()')+'<p><b>⚡ Energia: '+save.energy+' &nbsp; ⭐ Pontos: '+save.sunPoints+' &nbsp; 🪙 '+save.coins+'</b></p>'+corpo);}
function abrirAvisoSono(){abrirModal('<div class="centro-txt"><p style="font-size:48px;margin:0">🌙</p><h2>Hora de dormir do Skoll. O que fazer?</h2><p><b>O horário de dormir chegou, mas você está jogando. O Skoll só vai dormir se você escolher.</b></p><button class="gold-btn largo" onclick="dormirAgora()">💤 Dormir agora</button><button class="largo borda" onclick="adiarSono()">🎮 Jogar mais um pouco (+1h)</button></div>');}
let confirmReset=false;
function abrirOpcoes(){beep(700);confirmReset=false;renderOpcoes();}
function renderOpcoes(){
 const evos=Object.keys(EVOLUCOES).map(f=>{const meta=EVOLUCOES[f],unlocked=save.day>=meta.unlockDay;
  return '<button class="evo'+(save.evolution===f?' ativo':'')+'" '+(unlocked?'':'disabled')+' onclick="evoluir(\''+f+'\')">'+meta.emoji+'<br>'+meta.label+'<br><span style="font-size:12px">'+(unlocked?'Evoluir':meta.note)+'</span></button>';}).join('');
 abrirModal(topoModal('⚙️ Opções')
 +'<label class="rotulo">Nome do Vinkig</label><input class="name-input" style="font-size:16px;text-align:left" maxlength="24" value="'+save.name.replace(/"/g,'&quot;')+'" onchange="renomear(this.value)">'
 +'<button class="largo borda" onclick="update(s=>({...s,soundOn:!s.soundOn}),save.soundOn?\'Som desligado.\':\'Som ligado.\');renderOpcoes()">🔊 Som 8-bit &mdash; '+(save.soundOn?'Ligado ✓':'Desligado')+'</button>'
 +'<h3>🌙 Sono automático</h3><p style="font-size:14px"><b>Quando ligado, Skoll dorme sozinho no horário escolhido e acorda sozinho no horário de acordar. Dormindo, Fome, Higiene e Diversão caem mais devagar e Energia recupera devagar.</b></p>'
 +'<button class="largo borda" onclick="toggleSonoAuto()">🌙 Sono automático &mdash; '+(save.sonoAutoLigado?'Ligado ✓':'Desligado')+'</button>'
 +'<div class="grade2"><div><label class="rotulo">Dormir às</label><input type="time" class="name-input" value="'+save.dormirAs+'" onchange="mudarHorario(\'dormirAs\',this.value)"></div>'
 +'<div><label class="rotulo">Acordar às</label><input type="time" class="name-input" value="'+save.acordarAs+'" onchange="mudarHorario(\'acordarAs\',this.value)"></div></div>'
 +'<p style="font-size:14px"><b>Atual: dormir às '+save.dormirAs+' • acordar às '+save.acordarAs+(autoSleeping()?' • dormindo agora':'')+'</b></p>'
 +'<h3>✨ Evolução</h3><p><b>Forma atual: '+EVOLUCOES[save.evolution].label+'</b></p><div class="grade2">'+evos+'</div>'
 +'<button class="gold-btn largo" onclick="persist();saveNotice=\'Progresso salvo.\';message=\'Progresso salvo.\';renderOpcoes()">💾 Salvar agora</button>'
 +'<div class="grade2"><button class="largo borda" onclick="exportarSave()">📋 Exportar save</button><button class="largo borda" onclick="document.getElementById(\'import-box\').classList.toggle(\'hidden\')">📥 Importar save</button></div>'
 +'<div id="export-box"></div>'
 +'<div id="import-box" class="hidden"><label class="rotulo">Cole o código do save</label><textarea id="import-code" rows="4" placeholder="Cole aqui o código exportado"></textarea><p id="import-erro" style="color:#a33;font-weight:900"></p><button class="gold-btn largo" onclick="importarSave()">Importar</button></div>'
 +(confirmReset?'<div class="destaque centro-txt"><p><b>Limpar todo o progresso?</b></p><div class="grade2"><button class="largo borda" onclick="confirmReset=false;renderOpcoes()">Cancelar</button><button class="largo" style="background:#a33;color:#fff;border:0" onclick="resetarTudo()">Confirmar reset</button></div></div>'
  :'<button class="largo" style="background:#fff;border:2px solid #a33;color:#a33" onclick="confirmReset=true;renderOpcoes()">🗑️ Resetar</button>')
 +'<p class="centro-txt"><b>'+(saveNotice||message)+'</b></p>');}
function renomear(v){update(s=>({...s,name:v.slice(0,24)}),'Nome atualizado.');}
function toggleSonoAuto(){sleepPromptOpen=false;update(s=>({...s,sonoAutoLigado:!s.sonoAutoLigado,sonoAdiadoAte:0,sonoManual:false}),save.sonoAutoLigado?'Sono automático desligado.':'Sono automático ligado.');renderOpcoes();}
function mudarHorario(campo,v){if(!v)return;sleepPromptOpen=false;const o={sonoAdiadoAte:0,sonoManual:false};o[campo]=v;update(s=>({...s,...o}),campo==='dormirAs'?'Horário de dormir atualizado.':'Horário de acordar atualizado.');renderOpcoes();}
function evoluir(f){update(s=>({...s,evolution:f}),'Skoll evoluiu para '+EVOLUCOES[f].label+'!');renderOpcoes();}
function exportarSave(){const code=JSON.stringify(save);let copied=false;
 try{const a=document.createElement('textarea');a.value=code;document.body.appendChild(a);a.select();copied=document.execCommand('copy');document.body.removeChild(a);}catch(e){}
 beep(880);saveNotice=copied?'Save copiado! Cole no app novo.':'Save pronto abaixo. Selecione o código e copie.';message=saveNotice;renderOpcoes();
 $('export-box').innerHTML='<div class="destaque"><p><b>Código do save &mdash; selecione e copie:</b></p><textarea readonly rows="4" onfocus="this.select()">'+code+'</textarea><p style="font-size:12px"><b>Funciona offline, sem internet.</b></p></div>';}
function importarSave(){let parsed;try{parsed=JSON.parse($('import-code').value.trim());}catch(e){$('import-erro').textContent='Código inválido. Cole o código completo exportado pelo jogo.';return;}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)){$('import-erro').textContent='Código inválido.';return;}
 const d=defaultSave();save={...d,...parsed,
  name:typeof parsed.name==='string'&&parsed.name.trim()?parsed.name.slice(0,24):'Skoll',
  coins:typeof parsed.coins==='number'?Math.max(0,Math.floor(parsed.coins)):100,
  hunger:clamp(parsed.hunger??100),hygiene:clamp(parsed.hygiene??100),fun:clamp(parsed.fun??100),energy:clamp(parsed.energy??100),
  disease:Math.max(0,Math.min(3,Math.floor(parsed.disease||0))),day:Math.max(1,Math.floor(parsed.day||1)),
  evolution:EVOLUCOES[parsed.evolution]?parsed.evolution:'lobo-jovem',
  aura:['none','gold','blue','green'].includes(parsed.aura)?parsed.aura:'none',
  purchasedAuras:Array.isArray(parsed.purchasedAuras)?parsed.purchasedAuras.filter(a=>['gold','blue','green'].includes(a)):[],
  lastSeen:Date.now()};
 hasSave=true;persist();beep(880);message='Save importado! Bem-vindo de volta.';saveNotice='Save importado.';fecharModal();mostrarTela('jogo');}
function resetarTudo(){try{localStorage.removeItem(SAVE_KEY);}catch(e){}hasSave=false;save=defaultSave();confirmReset=false;message='Um novo começo na floresta.';fecharModal();mostrarTela('capa');}
loadSave();
