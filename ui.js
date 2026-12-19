/* Tamagoshi Vinkigs Skoll - telas e eventos.
   Capa, tutorial, nome, casa (tela unica sem scroll), loja, missoes,
   opcoes e Wave. render() redesenha a tela; atualizarCasa()/atualizarWave()
   mexem so nos pedacos que mudam, sem reiniciar as animacoes. */
var confirmReset = false;
var exportadoTexto = '';
var ultimaNoite = null;
var waveMobKey = '';
function esc(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function fundoAtualSrc() {
  var f = fundoPorId(S.fundoEquipado || 'floresta');
  return noiteAgora() ? f.noite : f.dia;
}
function tituloClasse() { return noiteAgora() ? 'titulo-noite' : 'titulo-dia'; }
/* Sprite da casa por forma/estado (mesma prioridade da versao atual).
   Sujo usa a sprite base com filtro de sujeira + moscas. */
function spriteCasa() {
  var d = diaAtual();
  var dorm = dormindoAgora();
  var sujo = S.stats.higiene < 35;
  var comFome = S.stats.fome < 35;
  var felizTemp = efeito === 'brincar' || efeito === 'comer';
  var src, estado;
  if (d >= 7 || d >= 5 || d >= 3) {
    var g = d >= 7 ? SPRITES.guerreiroAdulto : d >= 5 ? SPRITES.guerreiro : SPRITES.adulto;
    var feliz = d >= 5 ? felizTemp : (felizTemp || humorAtual() === 'Feliz');
    if (dorm) { src = g.dormindo; estado = 'dormindo'; }
    else if (S.doenca > 0) { src = g.doente; estado = 'doente'; }
    else if (sujo) { src = g.base; estado = 'sujo'; }
    else if (comFome) { src = g.fome; estado = 'com fome'; }
    else if (feliz) { src = g.feliz; estado = 'feliz'; }
    else if (piscando) { src = g.dormindo; estado = 'piscando'; }
    else {
      src = g.base;
      estado = d >= 7 ? 'de armadura dourada' : d >= 5 ? 'de capa e espada' : 'em pé';
    }
  } else {
    var sujoMuito = S.stats.higiene < 25;
    var sujoLeve = S.stats.higiene >= 25 && S.stats.higiene <= 50;
    var bravo = S.stats.fome < 35 || S.stats.diversao < 35;
    if (efeito === 'banho') { src = SPRITES.filhote.banho; estado = 'na tina tomando banho'; }
    else if (dorm) { src = SPRITES.jovem.dormindo; estado = 'dormindo'; }
    else if (S.doenca > 0) { src = SPRITES.jovem.doente; estado = 'doente'; }
    else if (sujoMuito) { src = SPRITES.filhote.base; estado = 'muito sujo de lama'; }
    else if (sujoLeve) { src = SPRITES.filhote.base; estado = 'levemente sujo'; }
    else if (comFome) { src = SPRITES.filhote.fome; estado = 'com fome'; }
    else if (efeito === 'brincar') { src = SPRITES.jovem.brincar; estado = 'brincando com a bola'; }
    else if (efeito === 'comer') { src = SPRITES.jovem.feliz; estado = 'feliz comendo'; }
    else if (bravo) { src = SPRITES.jovem.bravo; estado = 'bravo'; }
    else if (piscando) { src = SPRITES.jovem.piscando; estado = 'piscando'; }
    else { src = SPRITES.filhote.base; estado = 'sentado'; }
  }
  var filtro = '';
  var mostraSujo = !dorm && S.doenca === 0 && efeito !== 'banho' &&
    (d < 3 ? S.stats.higiene <= 50 : sujo);
  if (mostraSujo) {
    filtro = (d < 3 && S.stats.higiene >= 25)
      ? 'sepia(.35) saturate(.85) brightness(.92)'
      : 'sepia(.6) saturate(.7) brightness(.8) contrast(1.05)';
  }
  return { src: src, estado: estado, filtro: filtro };
}
function render() {
  ultimaNoite = noiteAgora();
  var html = '<img class="fundo" src="' + fundoAtualSrc() + '" alt="">';
  if (tela === 'capa') html += telaCapa();
  else if (tela === 'tutorial') html += telaTutorial();
  else if (tela === 'nome') html += telaNome();
  else if (tela === 'waves') html += telaWave();
  else html += telaCasa();
  if (modal) html += modalHTML();
  document.getElementById('app').innerHTML = html;
  waveMobKey = W ? chaveMob() : '';
}
function telaCapa() {
  return '<div class="conteudo"><div class="tela-centro">' +
    '<h1 class="font-pixel titulo">VINKIGS<br><span>TAMAGOSHI</span></h1>' +
    '<p class="subtitulo">Skoll • O Lobo que Persegue o Sol</p>' +
    '<img class="capa-skoll anim-breathe" src="' + IMG.filhoteBase +
    '" alt="Skoll, o lobo filhote sentado" draggable="false">' +
    '<div class="coluna-botoes">' +
    '<button class="btn-gold" data-acao="novo-jogo">▶ NOVO JOGO</button>' +
    '<button class="btn-opaque" data-acao="continuar">⏩ CONTINUAR' +
    (temSave ? ' (' + esc(S.nome) + ')' : '') + '</button>' +
    '<button class="btn-opaque" data-acao="opcoes">⚙️ OPÇÕES</button>' +
    '</div>' +
    '<p class="rodape-capa">Seu Vinkig nunca morre • Só fica doente e pode ser curado</p>' +
    '<p class="credito">Criado por: Ewerton Barros</p>' +
    '</div></div>';
}
function linhasTutorial(itens) {
  return itens.map(function (i) {
    return '<div class="linha-tutorial"><span class="emoji">' + i[0] +
      '</span><p><b>' + i[1] + '</b> — ' + i[2] + '</p></div>';
  }).join('');
}
function telaTutorial() {
  return '<div class="conteudo"><div class="tela-centro" style="padding-top:20px">' +
    '<h1 class="font-pixel titulo-tela ' + tituloClasse() + '">Como cuidar do Skoll</h1>' +
    '<div class="anim-breathe" style="font-size:38px;line-height:1;margin:4px 0" role="img" aria-label="Skoll">\uD83D\uDC3A</div>' +
    '<div class="box3 caixa">' + linhasTutorial([
      ['\uD83C\uDF56', 'Alimente', 'quando a Fome baixar, senão adoece'],
      ['\uD83D\uDEC1', 'Banho', 'pra manter a Higiene lá em cima'],
      ['\uD83C\uDFBE', 'Brinque', 'diversão deixa ele felizão'],
      ['\uD83C\uDF19', 'Dormir', 'recupera a Energia (sono automático)'],
      ['❤️', 'Curar', 'se adoecer, cura rapidinho']
    ]) + '</div>' +
    '<div class="box3 caixa" style="margin-top:8px">' +
    '<p class="font-pixel" style="font-size:10px;margin:0 0 2px;text-align:left">⚔️ NA WAVE</p>' +
    linhasTutorial([
      ['⚔️', 'Wave', 'ele luta sozinho, você só melhora ele'],
      ['❤️', 'Bem cuidado', 'barras cheias dão +15% de dano na luta'],
      ['\uD83D\uDCB0', 'Perdeu?', 'ainda rende 30% do ouro e XP']
    ]) + '</div>' +
    '<p class="box3 caixa-verde" style="margin-top:8px">⭐ Skoll nunca morre. Ele só precisa de você.</p>' +
    '<div class="espaco"></div>' +
    '<button class="btn-gold" style="width:100%;max-width:320px;padding:12px 16px;font-size:18px" data-acao="entendi">ENTENDI ✔</button>' +
    '</div></div>';
}
function telaNome() {
  var cor = noiteAgora() ? '#fff' : '#14100a';
  return '<div class="conteudo"><div class="tela-centro" style="padding-top:40px">' +
    '<h1 class="font-pixel titulo-tela ' + tituloClasse() + '">DÊ UM NOME AO<br>SEU VINKIG</h1>' +
    '<div class="anim-sway" style="font-size:130px;line-height:1;margin:24px 0" role="img" aria-label="Skoll filhote">\uD83D\uDC3A</div>' +
    '<label class="rotulo-campo" for="nome-input" style="color:' + cor + '">Nome (máx. 24 letras)</label>' +
    '<input id="nome-input" class="box3 campo" maxlength="24" value="' +
    esc(S.nome) + '" placeholder="Skoll" style="margin-top:4px">' +
    '<button class="btn-gold" style="width:100%;max-width:320px;padding:16px;margin-top:24px" data-acao="comecar">\uD83D\uDE80 COMEÇAR A JORNADA</button>' +
    '<button class="link-voltar" style="color:' + (noiteAgora() ? '#fff' : '#14532d') +
    '" data-acao="voltar-tutorial">← voltar</button>' +
    '</div></div>';
}
function corBarra(v) { return v > 50 ? '#22c55e' : v >= 25 ? '#eab308' : '#ef4444'; }
function barrasHTML() {
  var barras = [
    ['fome', 'Fome', '\uD83C\uDF56', S.stats.fome],
    ['higiene', 'Higiene', '\uD83D\uDEC1', S.stats.higiene],
    ['diversao', 'Diversão', '\uD83C\uDFBE', S.stats.diversao],
    ['energia', 'Energia', '⚡', S.stats.energia]
  ];
  return barras.map(function (b) {
    return '<div><div class="barra-rotulo"><span>' + b[2] + ' ' + b[1] +
      '</span><span id="barra-' + b[0] + '-txt">' + Math.round(b[3]) + '%</span></div>' +
      '<div class="barra-trilho"><div class="barra-fill" id="barra-' + b[0] +
      '-fill" style="width:' + b[3] + '%;background:' + corBarra(b[3]) + '"></div></div></div>';
  }).join('');
}
function bannersHTML() {
  var critico = S.stats.fome < 20 || S.stats.higiene < 20;
  var atencao = !critico && (S.stats.fome < 35 || S.stats.higiene < 35);
  if (critico) {
    var falta = S.doenteDesde
      ? Math.max(0, 2 * 3600000 - (Date.now() - S.doenteDesde)) : 0;
    var fmt = Math.floor(falta / 3600000) + 'h ' +
      pad(Math.floor((falta % 3600000) / 60000)) + 'min';
    return '<p class="box3 banner banner-critico">\uD83D\uDEA8 ' +
      (S.stats.fome < 20 ? 'Fome' : 'Higiene') +
      ' abaixo de 20! Se ficar assim por 2h, ele adoece +1 nível. Faltam ' +
      fmt + '!</p>';
  }
  if (atencao) {
    return '<p class="box3 banner banner-atencao">⚠️ Atenção: ' +
      (S.stats.fome < 35 ? 'Fome' : 'Higiene') +
      ' tá baixa! Cuida dele antes de piorar.</p>';
  }
  return '';
}
function telaCasa() {
  var d = diaAtual();
  var forma = formaAtual();
  var dorm = dormindoAgora();
  var cond = condicaoCasa();
  var sprite = spriteCasa();
  var m = missoesHoje();
  var completas = 0, esperando = false;
  MISSOES.forEach(function (def) {
    if (missaoCompleta(def.id, m)) {
      completas += 1;
      if (m.coletadas.indexOf(def.id) < 0) esperando = true;
    }
  });
  var anim = efeito === 'brincar' ? 'anim-jump'
    : efeito === 'banho' ? 'anim-sway'
    : S.doenca >= 2 ? 'anim-shake'
    : dorm ? 'anim-sway' : 'anim-breathe';
  var agora = new Date();
  var hora = pad(agora.getHours()) + ':' + pad(agora.getMinutes());
  var botoes = [
    ['comer', '\uD83C\uDF4E', 'Comer', '+18 Fome', ''],
    ['banho', '\uD83D\uDEC1', 'Banho', '+Higiene', ''],
    ['brincar', '\uD83C\uDFAE', 'Brincar', '+22 Diversão', ''],
    ['dormir', '\uD83C\uDF19', dorm ? 'Acordar' : 'Dormir', dorm ? 'levantar' : 'descansar', ''],
    ['curar', '❤️', 'Curar', S.doenca ? 'nível ' + S.doenca : 'saudável',
      S.doenca > 0 ? 'cura-ativa' : ''],
    ['loja', '\uD83D\uDECD️', 'Loja', S.moedas + ' moedas', ''],
    ['waves', '⚔️', 'Waves', 'Wave ' + (S.wave || 1) + ' ⚔️', ''],
    ['opcoes', '⚙️', 'Opções', 'ajustes', '']
  ];
  var html = '<div class="conteudo"><div class="tela-casa">';
  html += '<div class="box3 topo"><h1>\uD83D\uDC3A ' + esc(S.nome) + '</h1>' +
    '<span class="moedas" id="moedas-casa">\uD83E\uDE99 ' + S.moedas + '</span>' +
    '<span style="font-weight:900" id="relogio">' + (noiteAgora() ? '\uD83C\uDF19' : '☀️') +
    ' ' + hora + '</span>' +
    '<span class="selo-dia">Dia ' + d + '</span></div>';
  html += '<div class="box3 barras"><div class="barras-grade">' + barrasHTML() +
    '</div><div class="saude-linha">' +
    '<span class="saude-selo" id="saude-selo" style="background:' +
    SAUDE_COR[S.doenca] + '">❤️ ' + SAUDE[S.doenca] + ' (' + S.doenca + '/3)</span>' +
    '<span class="condicao-txt" id="condicao-casa">⚔️ ' + cond.nome +
    (cond.nome === 'Bem cuidado' ? ' +15% ATQ'
      : cond.nome === 'Mal cuidado' ? ' -15% ATQ' : '') + '</span>' +
    '</div></div>';
  html += '<div class="box3 palco">' +
    '<div class="box3 balao">' + esc(efeito === 'comer' ? 'Nhom nhom! \uD83D\uDE0B' : fala) + '</div>' +
    '<button class="btn-gold btn-missoes' + (esperando ? ' esperando' : '') +
    '" data-acao="missoes" aria-label="Missões diárias, ' + completas +
    ' de 3 completadas">\uD83D\uDCCB <span id="missoes-badge">' + completas + '/3</span>' +
    (esperando ? '<span class="ponto"></span>' : '') + '</button>' +
    '<div class="palco-centro">';
  if (S.stats.higiene < 35 && !dorm && efeito !== 'banho') {
    html += '<span class="moscas" aria-hidden><span class="fly">\uD83E\uDEB0</span>' +
      '<span class="fly" style="animation-delay:.35s">\uD83E\uDEB0</span>' +
      '<span class="fly" style="animation-delay:.7s">\uD83E\uDEB0</span></span>';
  }
  if (dorm) html += '<span class="zzz-wrap" aria-hidden><span class="zzz">\uD83D\uDCA4</span></span>';
  if (efeito === 'banho') {
    html += '<span class="bolhas" aria-hidden>' +
      [0, 1, 2, 3, 4].map(function (i) {
        return '<span class="bubble" style="animation-delay:' + (i * 0.18) + 's">\uD83E\uDEE7</span>';
      }).join('') + '</span>';
  }
  if (efeito === 'brincar') html += '<span class="anim-ball bola" aria-hidden>\uD83C\uDFBE</span>';
  html += '<div class="' + anim + ' skoll-wrap"' +
    (S.aura && AURAS[S.aura] ? ' style="box-shadow:' + AURAS[S.aura].glow + '"' : '') +
    '><img id="skoll-casa" src="' + sprite.src + '" alt="' + esc(S.nome) + ', ' +
    forma.nome + ', ' + sprite.estado + '" draggable="false"' +
    (sprite.filtro ? ' style="filter:' + sprite.filtro + '"' : '') + '>';
  if (forma.extra && d < 5) {
    html += '<span class="forma-extra" aria-hidden>' + forma.extra + '</span>';
  }
  html += '</div><div class="sombra" aria-hidden></div></div>' +
    '<p class="forma-txt" id="forma-txt">' + forma.nome + ' • ' + humorAtual() +
    (sprite.estado === 'piscando' ? ' \uD83D\uDE09' : '') + '</p></div>';
  html += '<div id="banners">' + bannersHTML() + '</div>';
  html += '<p class="box3 mensagem">' + esc(msg) + '</p>';
  if (sonoAutoAgora()) {
    html += '<div class="linha-sono">' +
      '<button class="btn-gold" data-acao="acordar-auto">☀️ Acordar o ' +
      esc(S.nome) + '</button>' +
      '<button class="btn-opaque" data-acao="adiar-sono">Adiar sono +1h</button></div>';
  }
  html += '<div class="botoes-casa">' + botoes.map(function (b) {
    return '<button class="' + b[4] + '" data-acao="' + b[0] + '">' +
      '<span class="icone" aria-hidden>' + b[1] + '</span>' +
      '<span class="nome">' + b[2] + '</span>' +
      '<span class="sub">' + b[3] + '</span></button>';
  }).join('') + '</div>';
  html += '</div></div>';
  return html;
}
/* Atualiza a casa sem redesenhar (decay, relogio, piscada) */
function atualizarCasa() {
  if (tela !== 'jogo' || modal) return;
  if (noiteAgora() !== ultimaNoite) { render(); return; }
  ['fome', 'higiene', 'diversao', 'energia'].forEach(function (k) {
    var fill = document.getElementById('barra-' + k + '-fill');
    var txt = document.getElementById('barra-' + k + '-txt');
    if (fill) {
      fill.style.width = S.stats[k] + '%';
      fill.style.background = corBarra(S.stats[k]);
    }
    if (txt) txt.textContent = Math.round(S.stats[k]) + '%';
  });
  var relogio = document.getElementById('relogio');
  if (relogio) {
    var agora = new Date();
    relogio.textContent = (noiteAgora() ? '\uD83C\uDF19' : '☀️') + ' ' +
      pad(agora.getHours()) + ':' + pad(agora.getMinutes());
  }
  var img = document.getElementById('skoll-casa');
  if (img && !efeito) {
    var sprite = spriteCasa();
    if (img.getAttribute('src') !== sprite.src) img.src = sprite.src;
    img.style.filter = sprite.filtro;
  }
  var formaTxt = document.getElementById('forma-txt');
  if (formaTxt) {
    formaTxt.textContent = formaAtual().nome + ' • ' + humorAtual() +
      (spriteCasa().estado === 'piscando' ? ' \uD83D\uDE09' : '');
  }
  var banners = document.getElementById('banners');
  if (banners) banners.innerHTML = bannersHTML();
}
/* Modais */
function modalHTML() {
  var titulo = modal === 'loja' ? '\uD83D\uDECD️ LOJA'
    : modal === 'missoes' ? '\uD83D\uDCCB MISSÕES DIÁRIAS' : '⚙️ OPÇÕES';
  var corpo = modal === 'loja' ? lojaHTML()
    : modal === 'missoes' ? missoesHTML() : opcoesHTML();
  return '<div class="modal-fundo"><div class="modal-centro"><div class="modal">' +
    '<div class="modal-topo"><h2 class="font-pixel">' + titulo + '</h2>' +
    '<button class="btn-opaque btn-fechar" data-acao="fechar-modal" aria-label="Fechar">✖</button></div>' +
    corpo + '</div></div></div>';
}
function avisoHTML() {
  return avisoModal ? '<p class="box3 aviso">' + esc(avisoModal) + '</p>' : '';
}
function lojaHTML() {
  var html = '<p style="font-weight:900;margin:0 0 12px">\uD83E\uDE99 Você tem ' +
    S.moedas + ' moedas</p>';
  html += '<div class="abas">' +
    '<button class="' + (abaLoja === 'usaveis' ? 'ativa' : '') +
    '" data-acao="aba-loja" data-arg="usaveis">\uD83C\uDF4E Usáveis</button>' +
    '<button class="' + (abaLoja === 'decoracao' ? 'ativa' : '') +
    '" data-acao="aba-loja" data-arg="decoracao">✨ Decoração</button></div>';
  if (abaLoja === 'usaveis') {
    html += ITENS_LOJA.map(function (i) {
      return '<div class="box3 item-linha"><span class="emoji">' + i.emoji + '</span>' +
        '<div class="item-info"><p class="item-nome">' + i.nome + ' • ' +
        i.preco + ' moedas</p><p class="item-desc">' + i.desc + '</p></div>' +
        '<button class="btn-opaque btn-item" data-acao="comprar-loja" data-arg="' +
        i.id + '">Comprar</button></div>';
    }).join('');
  } else {
    html += '<h3 class="font-pixel" style="font-size:12px;margin:0 0 8px">\uD83D\uDDBC️ FUNDOS DO JOGO</h3>' +
      '<p class="item-desc" style="margin:0 0 8px">Cada fundo tem versão de dia ☀️ (06h–18h) e de noite \uD83C\uDF19 (18h–06h), trocando sozinho pelo relógio.</p>';
    html += FUNDOS.map(function (f) {
      var tem = f.preco === 0 || S.fundosComprados.indexOf(f.id) >= 0;
      var equipado = (S.fundoEquipado || 'floresta') === f.id;
      var botao = equipado
        ? '<button class="btn-item" style="background:var(--gold);border:3px solid #000;box-shadow:0 3px 0 #000;font-weight:900" data-acao="ja-equipado" data-arg="' + f.id + '">✔ Equipado</button>'
        : tem
          ? '<button class="btn-opaque btn-item" data-acao="equipar-fundo" data-arg="' + f.id + '">Equipar</button>'
          : '<button class="btn-opaque btn-item" data-acao="comprar-fundo" data-arg="' + f.id + '">Comprar</button>';
      return '<div class="box3 fundo-card' + (equipado ? ' equipado' : '') + '">' +
        '<div class="fundo-previews">' +
        '<div class="fundo-preview"><img src="' + f.dia + '" alt="' + f.nome +
        ' — Dia" draggable="false"><span>☀️ Dia</span></div>' +
        '<div class="fundo-preview"><img src="' + f.noite + '" alt="' + f.nome +
        ' — Noite" draggable="false"><span>\uD83C\uDF19 Noite</span></div></div>' +
        '<div class="fundo-linha"><div class="item-info">' +
        '<p class="item-nome">' + f.nome + ' • ' +
        (f.preco === 0 ? 'Grátis' : f.preco + ' moedas') + '</p>' +
        '<p class="item-desc">' + (equipado ? 'Equipado agora ✨'
          : tem && f.preco > 0 ? 'Comprado' : f.desc) + '</p></div>' +
        botao + '</div></div>';
    }).join('');
    html += '<h3 class="font-pixel" style="font-size:12px;margin:16px 0 8px">✨ AURAS</h3>';
    html += Object.keys(AURAS).map(function (id) {
      var a = AURAS[id];
      var tem = S.aurasCompradas.indexOf(id) >= 0;
      var ativa = S.aura === id;
      var botao = ativa
        ? '<button class="btn-item" style="background:#dc2626;color:#fff;border:3px solid #000;box-shadow:0 3px 0 #000;font-weight:900" data-acao="remover-aura">Remover</button>'
        : tem
          ? '<button class="btn-opaque btn-item" data-acao="equipar-aura" data-arg="' + id + '">Equipar</button>'
          : '<button class="btn-opaque btn-item" data-acao="comprar-aura" data-arg="' + id + '">Comprar</button>';
      return '<div class="box3 item-linha">' +
        '<span class="aura-icone" style="box-shadow:' + a.glow + '">\uD83D\uDC3A</span>' +
        '<div class="item-info"><p class="item-nome">' + a.nome + '</p>' +
        '<p class="item-desc">' + (ativa ? 'Equipada ✨' : tem ? 'Comprada' : '100 moedas') +
        '</p></div>' + botao + '</div>';
    }).join('');
    html += '<p class="item-desc">A aura brilha ao redor do Skoll no palco. Dá pra remover quando quiser.</p>';
  }
  return html + avisoHTML();
}
function missoesHTML() {
  var m = missoesHoje();
  var html = '<p style="font-weight:900;margin:0 0 12px">\uD83E\uDE99 Você tem ' +
    S.moedas + ' moedas</p>';
  html += MISSOES.map(function (def) {
    var pronta = missaoCompleta(def.id, m);
    var coletada = m.coletadas.indexOf(def.id) >= 0;
    var botao = coletada
      ? '<span class="selo-coletada">✓ Coletada</span>'
      : pronta
        ? '<button class="btn-gold btn-item" data-acao="coletar-missao" data-arg="' +
          def.id + '">COLETAR</button>'
        : '<span class="selo-preco">\uD83E\uDE99 ' + def.recompensa + '</span>';
    return '<div class="box3 item-linha"' +
      (pronta && !coletada ? ' style="outline:3px solid var(--gold);outline-offset:-6px"' : '') +
      '><span class="emoji">' + def.emoji + '</span>' +
      '<div class="item-info"><p class="item-nome">' + def.texto + '</p>' +
      '<p class="item-desc">Progresso ' + missaoProgresso(def.id, m) +
      ' • \uD83E\uDE99 ' + def.recompensa + ' moedas</p>' +
      '<div class="missao-barra"><div class="missao-fill" style="width:' +
      (missaoFracao(def.id, m) * 100) + '%;background:' +
      (pronta ? '#22c55e' : 'var(--gold)') + '"></div></div></div>' +
      botao + '</div>';
  }).join('');
  html += avisoHTML();
  html += '<p class="item-desc" style="text-align:center;margin-top:12px">' +
    'Total do dia: 220 moedas • resetam à meia-noite, sem punição se perder o dia \uD83C\uDF19</p>';
  return html;
}
function opcoesHTML() {
  var d = diaAtual();
  var forma = formaAtual();
  var html = '<div class="modal-corpo">';
  html += '<section><label style="font-weight:900" for="renomear-input">✏️ Renomear</label>' +
    '<div class="linha-flex"><input id="renomear-input" class="box3 campo-texto" maxlength="24" value="' +
    esc(S.nome) + '">' +
    '<button class="btn-opaque btn-item" data-acao="salvar-nome">Salvar nome</button></div></section>';
  html += '<section class="opcao-linha"><span style="font-weight:900">\uD83D\uDD0A Som 8-bit</span>' +
    '<button class="btn-opaque" data-acao="alternar-som">' +
    (S.som ? '\uD83D\uDD0A Ligado' : '\uD83D\uDD07 Desligado') + '</button></section>';
  html += '<section><p style="font-weight:900;margin:0">\uD83C\uDF19 Sono automático</p>' +
    '<div class="grade-sono">' +
    '<label>Dormir às<input type="time" class="box3" value="' + S.dormirAs +
    '" data-mudanca="dormir-as" aria-label="Dormir às"></label>' +
    '<label>Acordar às<input type="time" class="box3" value="' + S.acordarAs +
    '" data-mudanca="acordar-as" aria-label="Acordar às"></label></div>' +
    '<p class="nota">☀️ Dia / \uD83C\uDF19 Noite pelo relógio real • sono automático ' +
    S.dormirAs + '–' + S.acordarAs + '</p></section>';
  html += '<section><p style="font-weight:900;margin:0">\uD83C\uDF1F Evolução (só troca a forma)</p>' +
    '<div class="grade-evolucao">' + FORMAS.map(function (f) {
      return '<div class="box3 evolucao-card' +
        (forma.nome === f.nome ? ' atual' : '') +
        (d >= f.dia ? '' : ' bloqueada') + '">' +
        '<div class="emoji">' + f.emoji +
        (f.extra ? '<span style="font-size:16px">' + f.extra + '</span>' : '') + '</div>' +
        '<p>' + f.nome + '</p><p>Dia ' + f.dia + '</p></div>';
    }).join('') + '</div>' +
    '<p class="item-desc" style="margin-top:4px">Hoje é o Dia ' + d + ': ' +
    forma.nome + '.</p></section>';
  html += '<section style="display:flex;flex-direction:column;gap:8px">' +
    '<button class="btn-gold btn-largo" data-acao="salvar-agora">\uD83D\uDCBE Salvar agora</button>' +
    '<button class="btn-opaque btn-largo" data-acao="exportar">\uD83D\uDCE4 Exportar save</button>';
  if (exportadoTexto) {
    html += '<textarea id="exportado-txt" class="box3 area-texto" rows="3" readonly aria-label="Save exportado">' +
      esc(exportadoTexto) + '</textarea>' +
      '<button class="btn-opaque btn-largo" data-acao="copiar-save">Copiar save</button>';
  }
  html += '<label style="font-weight:900" for="importar-txt">\uD83D\uDCE5 Importar save</label>' +
    '<textarea id="importar-txt" class="box3 area-texto" rows="3" placeholder="Cola o save exportado aqui…"></textarea>' +
    '<button class="btn-opaque btn-largo" data-acao="importar">Importar</button></section>';
  html += '<section>';
  if (!confirmReset) {
    html += '<button class="btn-reset" data-acao="resetar">\uD83D\uDDD1️ Resetar jogo</button>';
  } else {
    html += '<div class="box3 confirm-reset"><p style="font-weight:900;margin:0">' +
      'Tem certeza? Volta tudo pro começo!</p><div class="linha-flex">' +
      '<button class="btn-sim-reset" data-acao="confirmar-reset">Sim, resetar</button>' +
      '<button class="btn-opaque" data-acao="cancelar-reset">Cancelar</button>' +
      '</div></div>';
  }
  html += '</section>';
  html += avisoHTML();
  html += '<p class="nota" style="text-align:center">✨ Criado por: Ewerton Barros</p>';
  html += '</div>';
  return html;
}
/* Wave */
function chaveMob() {
  if (!W) return '';
  return W.spawnId + '-' + (W.mob ? 'vivo' : W.mobMorto ? 'morto' : 'vazio') +
    '-' + W.wave + '-' + W.mobIndex;
}
function mobBoxHTML() {
  var mob = W.mob || W.mobMorto;
  if (!mob) return '';
  var morrendo = !W.mob && !!W.mobMorto;
  var largura = mob.tipo === 'boss' ? '56%' : mob.tipo === 'elite' ? '50%' : '42%';
  return '<div class="mob-box' + (morrendo ? ' morto' : ' entrando') +
    '" id="mob-box" style="width:' + largura + '">' +
    '<p class="mob-nome">' + esc(mob.nome) + '</p>' +
    '<div class="mob-hp-trilho"><div class="mob-hp-fill" id="mob-hp-fill" style="width:' +
    Math.max(0, mob.hp / mob.maxHp * 100) + '%"></div></div>' +
    '<p class="mob-hp-txt" id="mob-hp-txt">HP ' + Math.max(0, Math.ceil(mob.hp)) +
    '/' + mob.maxHp + '</p>' +
    '<div class="mob-sprite" id="mob-sprite"><div class="' +
    (morrendo ? 'mob-die' : 'mob-idle') + '"' +
    (morrendo ? ' style="animation-delay:' + W.mobMortoAtraso + 'ms"' : '') +
    '><img src="' + srcFinal(mob.sprite) + '" alt="' + esc(mob.nome) +
    (morrendo ? ' derrotado' : '') + '" draggable="false"></div></div>' +
    '<div class="sombra-wave" aria-hidden></div></div>';
}
function telaWave() {
  var area = areaDaWave(W.wave);
  var maxHp = skollMaxHp(W.lv, S.upgrades.vida);
  var xpAlvo = xpProximo(W.lv);
  var cond = condicaoCasa();
  var corCond = cond.nome === 'Bem cuidado' ? '#4ade80'
    : cond.nome === 'Mal cuidado' ? '#fca5a5' : '#d6d3d1';
  var html = '<div class="conteudo" style="max-width:none"><div class="wave-col">';
  html += '<div class="wave-topo">' +
    '<button class="btn-opaque btn-voltar" data-acao="voltar-casa">← Voltar</button>' +
    '<h1><span class="num" id="wave-titulo">⚔️ Wave ' + W.wave + '</span>' +
    '<span class="area" id="wave-area">' + area.emoji + ' ' + area.nome + '</span></h1>' +
    '<span class="selo-lv" id="lv-badge">LV ' + W.lv + '</span>' +
    '<span class="moedas" id="moedas-wave">\uD83E\uDE99 ' + S.moedas + '</span>' +
    '<button class="btn-som-wave" data-acao="som-wave" aria-label="' +
    (S.somWave === false ? 'Ligar som da Wave' : 'Desligar som da Wave') +
    '" style="background:' + (S.somWave === false ? '#44403c' : 'var(--gold)') +
    ';color:' + (S.somWave === false ? '#d6d3d1' : '#3a2703') + '">' +
    (S.somWave === false ? '\uD83D\uDD07' : '\uD83D\uDD0A') + '</button></div>';
  html += '<div class="wave-status">' +
    '<div class="status-rotulo"><span>\uD83D\uDC3A ' + esc(S.nome) + ' • HP</span>' +
    '<span id="skoll-hp-txt">' + Math.max(0, Math.ceil(W.skollHp)) + '/' + maxHp + '</span></div>' +
    '<p class="condicao-selo" style="color:' + corCond + '">' + cond.selo + '</p>' +
    '<div class="hp-trilho"><div class="hp-fill" id="skoll-hp-fill" style="width:' +
    Math.max(0, W.skollHp / maxHp * 100) + '%;background:' +
    (W.skollHp / maxHp > 0.3 ? '#22c55e' : '#ef4444') + '"></div></div>' +
    '<div class="status-rotulo" style="margin-top:8px"><span id="xp-rotulo">⭐ XP • LV de Batalha ' +
    W.lv + ' (dano ' + Math.round(skollDano(W.lv, S.upgrades.atq) * cond.multAtq) +
    ')</span><span id="xp-txt">' + W.xp + '/' + xpAlvo + '</span></div>' +
    '<div class="xp-trilho"><div class="xp-fill" id="xp-fill" style="width:' +
    Math.min(100, W.xp / xpAlvo * 100) + '%"></div></div>' +
    '<div class="chips"><span aria-hidden>\uD83C\uDF92</span>' +
    ITENS_WAVE.map(function (def) {
      var qtd = S.inventario[def.id];
      return '<button class="chip' + (qtd > 0 ? '' : ' vazio') +
        '" id="chip-' + def.id + '" data-acao="usar-item" data-arg="' + def.id +
        '" aria-label="Usar ' + def.nome + ', estoque ' + qtd + '">' +
        def.emoji + 'x' + qtd + '</button>';
    }).join('') +
    '<span class="dica">toca pra usar</span></div></div>';
  html += '<div class="arena' + (pausado || painelWave ? ' wave-pausado' : '') +
    '" id="arena">' +
    '<img class="arena-fundo" id="arena-fundo" src="' + area.arena + '" alt="" draggable="false">' +
    '<span class="arena-selo esq" id="luta-label">' + lutaLabel() + '</span>' +
    '<span class="arena-selo dir" id="arena-nome">' + area.nome + ' ' + area.emoji + '</span>' +
    '<div class="skoll-wave" id="skoll-wave-box" role="img" aria-label="' +
    esc(S.nome) + ' em quatro patas de perfil">' +
    '<div class="skoll-wave-imgs">' +
    '<img class="calmo" id="skoll-wave-calmo" src="' + srcFinal(IMG.skollWaveCalmo) +
    '" alt="" draggable="false">' +
    '<img class="bravo" id="skoll-wave-bravo" src="' + srcFinal(IMG.skollWaveBravo) +
    '" alt="" draggable="false"></div>' +
    '<div class="sombra-wave" aria-hidden></div></div>' +
    '<span id="mob-slot">' + mobBoxHTML() + '</span>' +
    '<span id="floaters"></span>' +
    (pausado && !painelWave ? '<p class="pausado-selo">⏸️ Pausado</p>' : '') +
    '<p class="wave-msg" id="wave-msg">' + esc(W.msg) + '</p></div>';
  html += '<div class="wave-botoes">' +
    '<button class="btn-gold" data-acao="pausar">' +
    (pausado ? '▶ Continuar' : '⏸ Pausar') + '</button>' +
    '<button class="btn-opaque" data-acao="reiniciar-wave">↻ Reiniciar</button>' +
    '<button class="btn-gold" data-acao="abrir-upgrade">⬆️ Upgrade</button>' +
    '<button class="btn-opaque" data-acao="abrir-itens">\uD83C\uDF92 Itens</button></div>';
  if (painelWave) html += painelWaveHTML();
  html += '</div></div>';
  return html;
}
function lutaLabel() {
  var area = areaDaWave(W.wave);
  if (W.mob && W.mob.tipo === 'boss') {
    return '\uD83D\uDC51 BOSS DA WAVE • Luta ' + W.mobIndex + '/' + TOTAL_LUTAS;
  }
  if (W.mob && W.mob.tipo === 'elite') {
    return area.eliteEmoji + ' Elite • Luta ' + W.mobIndex + '/' + TOTAL_LUTAS;
  }
  return 'Luta ' + W.mobIndex + '/' + TOTAL_LUTAS;
}
function painelWaveHTML() {
  var maxHp = skollMaxHp(W.lv, S.upgrades.vida);
  var html = '<div class="painel-fundo"><div class="painel-centro"><div class="painel">';
  if (painelWave === 'upgrade') {
    html += '<div class="painel-topo"><h2 class="font-pixel">⬆️ UPGRADE</h2>' +
      '<span style="font-weight:900">\uD83E\uDE99 ' + S.moedas + '</span>' +
      '<button class="btn-opaque btn-fechar" data-acao="fechar-painel" aria-label="Fechar upgrade">✖</button></div>' +
      '<p class="nota" style="margin-bottom:8px">⏸️ A luta tá pausada enquanto o painel tá aberto.</p>';
    html += UPGRADES.map(function (def) {
      var lv = S.upgrades[def.id];
      var max = lv >= 99;
      var custo = custoUpgrade(def.base, lv);
      var semMoeda = !max && S.moedas < custo;
      return '<div class="box3 upgrade-linha"><span class="emoji">' + def.emoji + '</span>' +
        '<div class="upgrade-info"><p style="font-size:14px;font-weight:900">' +
        def.nome + ' <span class="selo-lv-mini">LV ' + lv + '/99</span></p>' +
        '<p class="item-desc" style="font-size:12px">' +
        (max ? efeitoUpgrade(def.id, lv) + ' • MAX'
          : efeitoUpgrade(def.id, lv) + ' → ' + efeitoUpgrade(def.id, lv + 1)) +
        '</p></div>' +
        '<button class="btn-comprar' + (max ? ' max' : semMoeda ? ' sem-moeda' : '') +
        '"' + (max ? ' disabled' : '') + ' data-acao="comprar-upgrade" data-arg="' +
        def.id + '">' + (max ? 'MAX' : '⬆️ ' + custo + ' \uD83E\uDE99') + '</button></div>';
    }).join('');
  } else {
    html += '<div class="painel-topo"><h2 class="font-pixel">\uD83C\uDF92 ITENS</h2>' +
      '<span style="font-weight:900">\uD83E\uDE99 ' + S.moedas + '</span>' +
      '<button class="btn-opaque btn-fechar" data-acao="fechar-painel" aria-label="Fechar itens">✖</button></div>' +
      '<p class="nota" style="margin-bottom:8px">⏸️ A luta tá pausada enquanto o painel tá aberto. ❤️ HP ' +
      Math.max(0, Math.ceil(W.skollHp)) + '/' + maxHp +
      '. Uso automático: HP em 25% ou menos usa \uD83C\uDF4E → \uD83C\uDF56 → \uD83D\uDC8A sozinho (cooldown de 3s).</p>';
    html += ITENS_WAVE.map(function (def) {
      var qtd = S.inventario[def.id];
      var semMoeda = S.moedas < def.preco;
      var podeUsar = qtd > 0 && W.skollHp < maxHp;
      return '<div class="box3 upgrade-linha"><span class="emoji">' + def.emoji + '</span>' +
        '<div class="upgrade-info"><p style="font-size:14px;font-weight:900">' +
        def.nome + ' <span class="selo-lv-mini">x' + qtd + '</span></p>' +
        '<p class="item-desc" style="font-size:12px">Cura ' +
        Math.round(def.curaPct * 100) + '% do HP máx. (+' +
        Math.round(maxHp * def.curaPct) + ' HP) • ' + def.preco + ' moedas</p></div>' +
        '<div class="botoes-item">' +
        '<button class="btn-comprar' + (semMoeda ? ' sem-moeda' : '') +
        '" data-acao="comprar-item" data-arg="' + def.id + '">Comprar ' +
        def.preco + ' \uD83E\uDE99</button>' +
        '<button class="btn-comprar btn-usar' + (podeUsar ? '' : ' inativo') +
        '" data-acao="usar-item" data-arg="' + def.id + '">Usar</button>' +
        '</div></div>';
    }).join('');
  }
  if (avisoPainel) {
    html += '<p class="box3 aviso">' + esc(avisoPainel) + '</p>';
  }
  return html + '</div></div></div>';
}
/* Atualiza a Wave sem redesenhar (HP, XP, moedas, mob, mensagem) */
function atualizarWave() {
  if (tela !== 'waves' || !W) return;
  var maxHp = skollMaxHp(W.lv, S.upgrades.vida);
  var xpAlvo = xpProximo(W.lv);
  function setTxt(id, txt) {
    var el = document.getElementById(id);
    if (el) el.textContent = txt;
  }
  function setLargura(id, pct) {
    var el = document.getElementById(id);
    if (el) el.style.width = pct + '%';
  }
  setTxt('wave-titulo', '⚔️ Wave ' + W.wave);
  var area = areaDaWave(W.wave);
  setTxt('wave-area', area.emoji + ' ' + area.nome);
  setTxt('arena-nome', area.nome + ' ' + area.emoji);
  setTxt('lv-badge', 'LV ' + W.lv);
  setTxt('moedas-wave', '\uD83E\uDE99 ' + S.moedas);
  setTxt('skoll-hp-txt', Math.max(0, Math.ceil(W.skollHp)) + '/' + maxHp);
  setLargura('skoll-hp-fill', Math.max(0, W.skollHp / maxHp * 100));
  var hpFill = document.getElementById('skoll-hp-fill');
  if (hpFill) hpFill.style.background = W.skollHp / maxHp > 0.3 ? '#22c55e' : '#ef4444';
  var cond = condicaoCasa();
  setTxt('xp-rotulo', '⭐ XP • LV de Batalha ' + W.lv + ' (dano ' +
    Math.round(skollDano(W.lv, S.upgrades.atq) * cond.multAtq) + ')');
  setTxt('xp-txt', W.xp + '/' + xpAlvo);
  setLargura('xp-fill', Math.min(100, W.xp / xpAlvo * 100));
  setTxt('luta-label', lutaLabel());
  setTxt('wave-msg', W.msg);
  ITENS_WAVE.forEach(function (def) {
    var chip = document.getElementById('chip-' + def.id);
    if (chip) {
      chip.textContent = def.emoji + 'x' + S.inventario[def.id];
      chip.className = 'chip' + (S.inventario[def.id] > 0 ? '' : ' vazio');
    }
  });
  var fundo = document.getElementById('arena-fundo');
  if (fundo && fundo.getAttribute('src') !== area.arena) fundo.src = area.arena;
  var chave = chaveMob();
  if (chave !== waveMobKey) {
    waveMobKey = chave;
    var slot = document.getElementById('mob-slot');
    if (slot) slot.innerHTML = mobBoxHTML();
  } else if (W.mob) {
    setLargura('mob-hp-fill', Math.max(0, W.mob.hp / W.mob.maxHp * 100));
    setTxt('mob-hp-txt', 'HP ' + Math.max(0, Math.ceil(W.mob.hp)) + '/' + W.mob.maxHp);
  }
  atualizarSpritesWave();
}
function atualizarSpritesWave() {
  var calmo = document.getElementById('skoll-wave-calmo');
  var bravo = document.getElementById('skoll-wave-bravo');
  if (calmo && imgProcessada[IMG.skollWaveCalmo] &&
    calmo.getAttribute('src') !== imgProcessada[IMG.skollWaveCalmo]) {
    calmo.src = imgProcessada[IMG.skollWaveCalmo];
  }
  if (bravo && imgProcessada[IMG.skollWaveBravo] &&
    bravo.getAttribute('src') !== imgProcessada[IMG.skollWaveBravo]) {
    bravo.src = imgProcessada[IMG.skollWaveBravo];
  }
}
function mostrarFloater(texto, lado, cor, grande, atraso) {
  var camada = document.getElementById('floaters');
  if (!camada) return;
  var el = document.createElement('span');
  el.className = 'floater';
  el.textContent = texto;
  el.style.left = 'calc(' + (lado === 'skoll' ? '16%' : '64%') + ' + ' +
    Math.round(Math.random() * 36 - 18) + 'px)';
  el.style.color = cor;
  el.style.fontSize = grande ? '24px' : '19px';
  el.style.animationDelay = (atraso || 0) + 'ms';
  camada.appendChild(el);
  setTimeout(function () { el.remove(); }, 1000 + (atraso || 0));
}
function reiniciarClasse(el, classe, ms) {
  if (!el) return;
  el.classList.remove(classe);
  void el.offsetWidth;
  el.classList.add(classe);
  setTimeout(function () { el.classList.remove(classe); }, ms);
}
function animarAtaqueSkoll() {
  reiniciarClasse(document.getElementById('skoll-wave-box'), 'atk', 470);
}
function animarSkollHit() {
  reiniciarClasse(document.getElementById('skoll-wave-box'), 'hit', 340);
}
function animarMobHit() {
  reiniciarClasse(document.getElementById('mob-sprite'), 'mob-hit', 340);
}
function animarMobAtaque() {
  reiniciarClasse(document.getElementById('mob-sprite'), 'mob-atk', 440);
}
/* Eventos: um clique central, botoes com data-acao */
function abrirModal(nome) {
  modal = nome;
  avisoModal = '';
  confirmReset = false;
  render();
}
document.addEventListener('click', function (e) {
  var el = e.target.closest ? e.target.closest('[data-acao]') : null;
  if (!el) return;
  var acao = el.getAttribute('data-acao');
  var arg = el.getAttribute('data-arg');
  if (acao === 'novo-jogo') { beep(784); tela = 'tutorial'; render(); }
  else if (acao === 'continuar') {
    beep(659);
    tela = 'jogo';
    dizer('Oi! Sou o ' + S.nome + '! \uD83D\uDC3E',
      temSave ? 'Save carregado, que saudade!' : 'Começando do zero, bora!');
    render();
  }
  else if (acao === 'entendi') { jingle(); tela = 'nome'; render(); }
  else if (acao === 'voltar-tutorial') { tela = 'tutorial'; render(); }
  else if (acao === 'comecar') {
    var input = document.getElementById('nome-input');
    var antigo = S;
    S = novoSave(input ? input.value : 'Skoll');
    S.som = antigo.som;
    S.somWave = antigo.somWave;
    S.dormirAs = antigo.dormirAs;
    S.acordarAs = antigo.acordarAs;
    salvarSave();
    dizer('Oi! Sou o ' + S.nome + '! \uD83D\uDC3E', 'A jornada começou! Dia 1, tudo no máximo \uD83C\uDF89');
    jingle();
    tela = 'jogo';
    render();
  }
  else if (acao === 'comer') acaoComer();
  else if (acao === 'banho') acaoBanho();
  else if (acao === 'brincar') acaoBrincar();
  else if (acao === 'dormir') acaoDormirAcordar();
  else if (acao === 'curar') acaoCurar();
  else if (acao === 'acordar-auto') acaoAcordarAuto();
  else if (acao === 'adiar-sono') acaoAdiarSono();
  else if (acao === 'loja') { beep(659); abrirModal('loja'); }
  else if (acao === 'missoes') { beep(784); abrirModal('missoes'); }
  else if (acao === 'opcoes') { beep(523); abrirModal('opcoes'); }
  else if (acao === 'fechar-modal') { modal = null; render(); }
  else if (acao === 'aba-loja') { abaLoja = arg; beep(659); render(); }
  else if (acao === 'comprar-loja') comprarItemLoja(arg);
  else if (acao === 'comprar-fundo') comprarFundo(arg);
  else if (acao === 'equipar-fundo') equiparFundo(arg);
  else if (acao === 'ja-equipado') {
    avisoModal = fundoPorId(arg).nome + ' já tá equipado! \uD83D\uDDBC️';
    beep(659);
    render();
  }
  else if (acao === 'comprar-aura') comprarAura(arg);
  else if (acao === 'equipar-aura') equiparAura(arg);
  else if (acao === 'remover-aura') removerAura();
  else if (acao === 'coletar-missao') coletarMissao(arg);
  else if (acao === 'waves') {
    beep(784);
    aplicarTempo();
    iniciarWave();
    tela = 'waves';
    render();
  }
  else if (acao === 'voltar-casa') {
    salvarProgressoWave(0, false);
    dizer('Voltei das Waves! ⚔️', 'Parou na Wave ' + W.wave + ' (luta ' +
      W.mobIndex + '/' + TOTAL_LUTAS + '), LV de Batalha ' + W.lv +
      '. Ao voltar, recomeça na luta 1/' + TOTAL_LUTAS + '.');
    beepWave(659);
    tela = 'jogo';
    render();
  }
  else if (acao === 'som-wave') {
    S.somWave = S.somWave === false ? true : false;
    salvarSave();
    render();
    if (S.somWave) sfxWave('ouro', 0.07);
  }
  else if (acao === 'pausar') {
    pausado = !pausado;
    beepWave(pausado ? 440 : 784);
    render();
  }
  else if (acao === 'reiniciar-wave') reiniciarWave();
  else if (acao === 'abrir-upgrade') {
    painelWave = 'upgrade'; avisoPainel = ''; beepWave(784); render();
  }
  else if (acao === 'abrir-itens') {
    painelWave = 'itens'; avisoPainel = ''; beepWave(784); render();
  }
  else if (acao === 'fechar-painel') {
    painelWave = null; beepWave(659); render();
  }
  else if (acao === 'comprar-upgrade') comprarUpgrade(arg);
  else if (acao === 'comprar-item') comprarItemWave(arg);
  else if (acao === 'usar-item') usarItemManual(arg);
  else if (acao === 'salvar-nome') {
    var campo = document.getElementById('renomear-input');
    var nome = campo ? campo.value.trim().slice(0, 24) || 'Skoll' : 'Skoll';
    S.nome = nome;
    salvarSave();
    avisoModal = 'Agora ele se chama ' + nome + '! \uD83D\uDC3A';
    dizer('Sou o ' + nome + '! \uD83D\uDC3E', 'Nome trocado pra ' + nome + '.');
    beep(880);
    render();
  }
  else if (acao === 'alternar-som') {
    S.som = !S.som;
    salvarSave();
    avisoModal = S.som ? 'Som ligado! \uD83C\uDFB5' : 'Som desligado \uD83D\uDD07';
    render();
    if (S.som) setTimeout(function () { beep(880); }, 50);
  }
  else if (acao === 'salvar-agora') {
    aplicarTempo();
    salvarSave();
    avisoModal = 'Save salvo agora! \uD83D\uDCBE (autosave a cada ação e a cada 60s)';
    beep(880);
    render();
  }
  else if (acao === 'exportar') {
    exportadoTexto = JSON.stringify(S);
    avisoModal = 'Save exportado aqui embaixo — copia e guarda! \uD83D\uDCCB';
    beep(659);
    render();
  }
  else if (acao === 'copiar-save') {
    var area = document.getElementById('exportado-txt');
    if (area) {
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { }
      avisoModal = ok ? 'Copiado! \uD83D\uDCCB' : 'Selecionado — usa Ctrl+C pra copiar.';
      render();
    }
  }
  else if (acao === 'importar') {
    var campoImportar = document.getElementById('importar-txt');
    try {
      var parsed = JSON.parse(campoImportar ? campoImportar.value : '');
      if (!parsed || typeof parsed !== 'object' || !parsed.stats) {
        throw new Error('invalido');
      }
      S = completarSave(parsed);
      S.ultimoTick = Date.now();
      salvarSave();
      avisoModal = 'Save do ' + S.nome + ' importado! \uD83C\uDF89';
      dizer('Voltei! \uD83D\uDC3E', 'Save importado: ' + S.nome + '.');
      beep(990);
    } catch (err) {
      avisoModal = 'Esse save não rolou \uD83D\uDE05 Confere o texto colado.';
      beep(220);
    }
    render();
  }
  else if (acao === 'resetar') { confirmReset = true; beep(220); render(); }
  else if (acao === 'cancelar-reset') { confirmReset = false; render(); }
  else if (acao === 'confirmar-reset') {
    S = novoSave('Skoll');
    salvarSave();
    modal = null;
    confirmReset = false;
    exportadoTexto = '';
    dizer('Oi de novo! \uD83D\uDC3E', 'Jogo resetado.');
    tela = 'tutorial';
    render();
  }
});
document.addEventListener('change', function (e) {
  var tipo = e.target.getAttribute ? e.target.getAttribute('data-mudanca') : null;
  if (!tipo || !e.target.value) return;
  if (tipo === 'dormir-as') {
    S.dormirAs = e.target.value;
    avisoModal = 'Vai dormir às ' + e.target.value + ' \uD83D\uDE34';
    beep(659);
  } else if (tipo === 'acordar-as') {
    S.acordarAs = e.target.value;
    avisoModal = 'Vai acordar às ' + e.target.value + ' ☀️';
    beep(784);
  }
  salvarSave();
  render();
});
/* Inicio + timers: relogio/decay, piscada, autosave e loop da Wave */
carregarSave();
preloadImagens();
render();
var segundos = 0;
setInterval(function () {
  segundos += 1;
  if (tela === 'jogo' && !modal) {
    if (segundos % 15 === 0) aplicarTempo();
    atualizarCasa();
  }
  if (segundos % 60 === 0 && (tela === 'jogo' || tela === 'waves')) {
    if (tela === 'jogo') aplicarTempo();
    salvarSave();
  }
}, 1000);
setInterval(function () {
  piscando = true;
  atualizarCasa();
  setTimeout(function () {
    piscando = false;
    atualizarCasa();
  }, 200);
}, 3400);
setInterval(tickWave, 100);