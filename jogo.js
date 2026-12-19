/* Tamagoshi Vinkigs Skoll - regras do jogo.
   Decay, doenca, sono, acoes da casa, loja, missoes, Wave automatica
   (7 lutas, 3 areas), upgrades, itens automaticos e som sintetizado.
   A tela (HTML) fica no ui.js; aqui so muda o estado e chama render(). */
var tela = 'capa';
var modal = null;
var fala = 'Au! Que bom te ver! \uD83D\uDC3E';
var msg = 'Cuida bem de mim, tá?';
var efeito = '';
var piscando = false;
var abaLoja = 'usaveis';
var avisoModal = '';
function clamp(v) { return Math.max(0, Math.min(100, Math.round(v * 10) / 10)); }
function noiteAgora() { var h = new Date().getHours(); return h >= 18 || h < 6; }
function diaAtual() {
  return Math.max(1, Math.floor((Date.now() - S.criadoEm) / 86400000) + 1);
}
function formaAtual() {
  var d = diaAtual(), f = FORMAS[0];
  FORMAS.forEach(function (x) { if (d >= x.dia) f = x; });
  return f;
}
function emHorarioSono(d) {
  var cur = d.getHours() * 60 + d.getMinutes();
  var ini = S.dormirAs.split(':').map(Number);
  var fim = S.acordarAs.split(':').map(Number);
  var a = ini[0] * 60 + ini[1], b = fim[0] * 60 + fim[1];
  return a <= b ? (cur >= a && cur < b) : (cur >= a || cur < b);
}
function sonoAutoAgora() {
  return emHorarioSono(new Date()) && Date.now() > S.adiadoAte;
}
function dormindoAgora() { return S.dormindoManual || sonoAutoAgora(); }
/* Decaimento pelo tempo real: Higiene 8h, Fome 10h, Diversao 12h, Energia 12h.
   Dormindo: decaimento 50% mais lento e Energia recupera. Fome ou Higiene
   abaixo de 20 por 2h seguidas sobe 1 nivel de doenca (max 3, nunca morre). */
function aplicarTempo() {
  var agora = Date.now();
  var horas = Math.max(0, (agora - S.ultimoTick) / 3600000);
  S.ultimoTick = agora;
  if (horas <= 0) return;
  var dorm = dormindoAgora(), f = dorm ? 0.5 : 1;
  S.stats.higiene = clamp(S.stats.higiene - (100 / 8) * horas * f);
  S.stats.fome = clamp(S.stats.fome - (100 / 10) * horas * f);
  S.stats.diversao = clamp(S.stats.diversao - (100 / 12) * horas * f);
  S.stats.energia = dorm
    ? clamp(S.stats.energia + 14 * horas)
    : clamp(S.stats.energia - (100 / 12) * horas);
  if (S.stats.fome < 20 || S.stats.higiene < 20) {
    if (!S.doenteDesde) S.doenteDesde = agora;
    else if (agora - S.doenteDesde >= 2 * 3600000 && S.doenca < 3) {
      S.doenca += 1;
      S.doenteDesde = agora;
    }
  } else S.doenteDesde = null;
}
function humorAtual() {
  if (dormindoAgora()) return 'Dormindo';
  if (S.doenca > 0) return 'Doente';
  if (S.stats.fome < 35) return 'Com fome';
  if (S.stats.higiene < 35) return 'Sujo';
  if (S.stats.diversao > 70) return 'Feliz';
  return 'Tranquilo';
}
/* Condicao da casa -> Wave: media das 4 barras. Doente cai um nivel. */
function condicaoCasa() {
  var media = (S.stats.fome + S.stats.higiene + S.stats.diversao + S.stats.energia) / 4;
  var nivel = media >= 70 ? 0 : media >= 40 ? 1 : 2;
  if (S.doenca > 0 && nivel < 2) nivel += 1;
  if (nivel === 0) return { nome: 'Bem cuidado', multAtq: 1.15, multDef: 0.9,
    selo: '❤️ Bem cuidado +15% ATQ • -10% dano recebido' };
  if (nivel === 1) return { nome: 'Normal', multAtq: 1, multDef: 1, selo: '\uD83D\uDE10 Normal' };
  return { nome: 'Mal cuidado', multAtq: 0.85, multDef: 1.1,
    selo: '\uD83D\uDC94 Mal cuidado -15% ATQ • +10% dano recebido' };
}
function missoesHoje() {
  S.missoes = normalizarMissoes(S.missoes);
  return S.missoes;
}
function missaoCompleta(id, m) {
  if (id === 'alimentar') return m.alimentar >= 2;
  if (id === 'vitorias') return m.vitorias >= 5;
  return m.banho >= 1 || m.brincar >= 2;
}
function missaoProgresso(id, m) {
  if (id === 'alimentar') return Math.min(m.alimentar, 2) + '/2';
  if (id === 'vitorias') return Math.min(m.vitorias, 5) + '/5';
  return '\uD83D\uDEC1 ' + Math.min(m.banho, 1) + '/1 ou \uD83C\uDFBE ' + Math.min(m.brincar, 2) + '/2';
}
function missaoFracao(id, m) {
  if (id === 'alimentar') return Math.min(1, m.alimentar / 2);
  if (id === 'vitorias') return Math.min(1, m.vitorias / 5);
  return Math.min(1, Math.max(m.banho, m.brincar / 2));
}
function snapshotMissoes() {
  var m = missoesHoje(), prontas = [];
  MISSOES.forEach(function (d) { if (missaoCompleta(d.id, m)) prontas.push(d.id); });
  return prontas;
}
function avisoMissao(antes) {
  var m = missoesHoje(), nova = false;
  MISSOES.forEach(function (d) {
    if (missaoCompleta(d.id, m) && antes.indexOf(d.id) < 0 &&
      m.coletadas.indexOf(d.id) < 0) nova = true;
  });
  return nova ? ' \uD83D\uDCCB Missão pronta pra coletar!' : '';
}
function dizer(f, m) { fala = f; msg = m; }
function efeitoTemp(e, ms) {
  efeito = e;
  render();
  setTimeout(function () {
    efeito = '';
    if (tela === 'jogo' && !modal) render();
  }, ms);
}
function bloqueadoSono() {
  if (!dormindoAgora()) return false;
  dizer('Zzz… \uD83D\uDCA4', 'Ele tá dormindo! Acorda ele primeiro \uD83D\uDE09');
  beep(220);
  render();
  return true;
}
function acaoComer() {
  aplicarTempo();
  if (bloqueadoSono()) return;
  var antes = snapshotMissoes();
  S.stats.fome = clamp(S.stats.fome + 18);
  S.stats.energia = clamp(S.stats.energia + 5);
  missoesHoje().alimentar += 1;
  salvarSave();
  dizer('Nhom nhom! \uD83D\uDE0B', 'Comeu tudinho! +Fome, +5 Energia' + avisoMissao(antes));
  beep(880);
  efeitoTemp('comer', 1500);
}
function acaoBanho() {
  aplicarTempo();
  if (bloqueadoSono()) return;
  var antes = snapshotMissoes();
  S.stats.higiene = clamp(S.stats.higiene + 35);
  missoesHoje().banho += 1;
  salvarSave();
  dizer('Splash! \uD83E\uDEE7', 'Banho tomado, cheirosinho! +Higiene' + avisoMissao(antes));
  beep(990);
  efeitoTemp('banho', 1800);
}
function acaoBrincar() {
  aplicarTempo();
  if (bloqueadoSono()) return;
  var antes = snapshotMissoes();
  S.stats.diversao = clamp(S.stats.diversao + 22);
  S.stats.energia = clamp(S.stats.energia + 5);
  missoesHoje().brincar += 1;
  salvarSave();
  dizer('Au au! \uD83C\uDFBE', 'Que brincadeira boa! +Diversão, +5 Energia' + avisoMissao(antes));
  jingle();
  efeitoTemp('brincar', 1600);
}
function acaoDormirAcordar() {
  aplicarTempo();
  var estava = dormindoAgora();
  S.dormindoManual = !S.dormindoManual;
  if (S.dormindoManual) S.adiadoAte = 0;
  salvarSave();
  if (estava) dizer('Bom dia! ☀️', 'Acordou cheio de energia!');
  else dizer('Boa noite… \uD83C\uDF19', 'Dormindo: energia recupera e o decaimento fica 50% mais lento.');
  beep(estava ? 784 : 392);
  render();
}
function acaoCurar() {
  aplicarTempo();
  if (S.doenca === 0) {
    dizer('Tô bem! \uD83D\uDCAA', 'Ele já tá saudável, não precisa curar.');
    beep(523);
    render();
    return;
  }
  S.doenca = Math.max(0, S.doenca - 1);
  salvarSave();
  dizer('Obrigado! ❤️', 'Curado um nível! Ele nunca morre, só precisa de cuidado.');
  jingle();
  render();
}
function acaoAcordarAuto() {
  aplicarTempo();
  S.adiadoAte = Date.now() + 3600000;
  S.dormindoManual = false;
  salvarSave();
  dizer('Já acordei! \uD83D\uDC40', 'Acordado fora do horário (sono adiado por 1h).');
  beep(784);
  render();
}
function acaoAdiarSono() {
  aplicarTempo();
  S.adiadoAte = Date.now() + 3600000;
  salvarSave();
  dizer('Só mais 1 horinha… \uD83D\uDE34', 'Sono automático adiado por +1h.');
  beep(440);
  render();
}
/* Loja da casa */
function comprarItemLoja(id) {
  aplicarTempo();
  var item = null;
  ITENS_LOJA.forEach(function (i) { if (i.id === id) item = i; });
  if (!item) return;
  if (S.moedas < item.preco) {
    avisoModal = 'Moedas insuficientes pra ' + item.nome + '! Joga Waves ⚔️';
    beep(220);
    render();
    return;
  }
  S.moedas -= item.preco;
  if (id === 'fruta') {
    S.stats.fome = clamp(S.stats.fome + 10);
    S.stats.energia = clamp(S.stats.energia + 5);
  } else if (id === 'carne') {
    S.stats.fome = clamp(S.stats.fome + 20);
    S.stats.energia = clamp(S.stats.energia + 10);
  } else if (id === 'remedio') S.doenca = Math.max(0, S.doenca - 1);
  else if (id === 'sabao') S.stats.higiene = clamp(S.stats.higiene + 30);
  salvarSave();
  avisoModal = item.nome + ' usado! Valeu! \uD83C\uDF89';
  dizer('Obrigado! \uD83D\uDECD️', 'Comprou ' + item.nome + ' por ' + item.preco + ' moedas.');
  beep(880);
  render();
}
function fundoPorId(id) {
  var achado = FUNDOS[0];
  FUNDOS.forEach(function (f) { if (f.id === id) achado = f; });
  return achado;
}
function comprarFundo(id) {
  aplicarTempo();
  var f = fundoPorId(id);
  if (S.moedas < f.preco) {
    avisoModal = 'Moedas insuficientes pro fundo ' + f.nome + '! Precisa de ' +
      f.preco + ', você tem ' + S.moedas + '. Joga Waves ⚔️';
    beep(220);
    render();
    return;
  }
  S.moedas -= f.preco;
  if (S.fundosComprados.indexOf(id) < 0) S.fundosComprados.push(id);
  salvarSave();
  avisoModal = 'Fundo ' + f.nome + ' comprado por ' + f.preco + ' moedas! Agora aperta Equipar \uD83D\uDDBC️\uD83C\uDF89';
  dizer('Fundo novo! \uD83D\uDDBC️', 'Comprou o fundo ' + f.nome + ' por ' + f.preco + ' moedas.');
  beep(990);
  render();
}
function equiparFundo(id) {
  aplicarTempo();
  var f = fundoPorId(id);
  S.fundoEquipado = id;
  salvarSave();
  avisoModal = 'Fundo ' + f.nome + ' equipado! \uD83D\uDDBC️✨';
  dizer('Que cenário lindo! \uD83D\uDDBC️', 'Fundo trocado pra ' + f.nome + '.');
  beep(880);
  render();
}
function comprarAura(id) {
  aplicarTempo();
  if (S.moedas < 100) {
    avisoModal = 'Precisa de 100 moedas! Waves ajuda ⚔️';
    beep(220);
    render();
    return;
  }
  S.moedas -= 100;
  S.aura = id;
  if (S.aurasCompradas.indexOf(id) < 0) S.aurasCompradas.push(id);
  salvarSave();
  avisoModal = AURAS[id].nome + ' comprada e equipada! ✨';
  beep(990);
  render();
}
function equiparAura(id) {
  S.aura = id;
  salvarSave();
  avisoModal = AURAS[id].nome + ' equipada! ✨';
  beep(880);
  render();
}
function removerAura() {
  S.aura = null;
  salvarSave();
  avisoModal = 'Aura removida.';
  beep(440);
  render();
}
function coletarMissao(id) {
  aplicarTempo();
  var def = null;
  MISSOES.forEach(function (d) { if (d.id === id) def = d; });
  var m = missoesHoje();
  if (!def || !missaoCompleta(id, m) || m.coletadas.indexOf(id) >= 0) {
    avisoModal = 'Essa ainda não tá pronta pra coletar!';
    beep(220);
    render();
    return;
  }
  m.coletadas.push(id);
  S.moedas += def.recompensa;
  salvarSave();
  avisoModal = '\uD83C\uDF89 +' + def.recompensa + ' moedas coletadas!';
  dizer('Missão cumprida! \uD83D\uDCCB\uD83C\uDF89', '+' + def.recompensa + ' moedas da missão diária!');
  [784, 988, 1175].forEach(function (f, i) {
    setTimeout(function () { beep(f, 0.12); }, i * 110);
  });
  render();
}
/* Som 8-bit da casa + sons da Wave, tudo sintetizado (sem arquivo) */
var audioCtx = null;
function tom(freq, dur, tipo, vol, atraso, freqFim) {
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = audioCtx || new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    var t0 = audioCtx.currentTime + (atraso || 0);
    var osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = tipo || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (freqFim) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqFim), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.06, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch (e) { /* sem som, sem travar */ }
}
function beep(freq, dur) {
  if (!S.som) return;
  tom(freq || 660, dur || 0.09, 'square', 0.05);
}
function jingle() {
  [523, 659, 784].forEach(function (f, i) {
    setTimeout(function () { beep(f, 0.12); }, i * 110);
  });
}
/* Identidade por area: Pantano grave/quente, Cemiterio agudo/oco,
   Deserto seco/curto. Respeita o botao de som da Wave. */
function sfxWave(tipo, atraso) {
  if (S.somWave === false || !W) return;
  var passo = (W.wave - 1) % 3;
  var mult = passo === 1 ? 1.35 : passo === 2 ? 1.12 : 0.85;
  var curto = passo === 2 ? 0.6 : 1;
  var a = atraso || 0;
  if (tipo === 'ataque') tom(320 * mult, 0.1 * curto, 'triangle', 0.05, a, 180 * mult);
  else if (tipo === 'danoMob') tom(170 * mult, 0.16 * curto, 'sine', 0.1, a, 55);
  else if (tipo === 'morte') tom(520 * mult, 0.36 * curto, 'triangle', 0.08, a, 110);
  else if (tipo === 'danoSkoll') tom(150 * mult, 0.13 * curto, 'triangle', 0.09, a, 85);
  else if (tipo === 'elite') tom(196 * mult, 0.6, 'sine', 0.09, a);
  else if (tipo === 'boss') tom(98, 0.7, 'sawtooth', 0.08, a, 49);
  else if (tipo === 'ouro') {
    tom(1568 * mult, 0.1, 'sine', 0.03, a);
    tom(2093 * mult, 0.12, 'sine', 0.025, a + 0.06);
  } else if (tipo === 'vitoria') {
    [523, 659, 784, 1047].forEach(function (f, i) {
      tom(f * mult, 0.16 * curto, 'triangle', 0.06, a + i * 0.09);
    });
  } else if (tipo === 'caiu') tom(220, 0.5, 'sawtooth', 0.08, a, 55);
}
/* Recorte de fundo das sprites da Wave (canvas, offline):
   monstros do Pantano tem fundo roxo solido (chroma-key pela cor dos cantos);
   Skoll da Wave tem fundo branco (flood-fill a partir das bordas, pra nao
   apagar dentes/olhos). Resultado fica em cache na memoria. */
var imgProcessada = {};
function srcFinal(src) { return imgProcessada[src] || src; }
function processarChroma(src) {
  if (imgProcessada[src]) return;
  var img = new Image();
  img.onload = function () {
    try {
      var escala = Math.min(1, 560 / Math.max(img.naturalWidth, img.naturalHeight));
      var w = Math.max(1, Math.round(img.naturalWidth * escala));
      var h = Math.max(1, Math.round(img.naturalHeight * escala));
      var canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      var dados = ctx.getImageData(0, 0, w, h), px = dados.data;
      var cantos = [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]];
      var fr = 0, fg = 0, fb = 0;
      cantos.forEach(function (c) {
        var i = (c[1] * w + c[0]) * 4;
        fr += px[i] / 4; fg += px[i + 1] / 4; fb += px[i + 2] / 4;
      });
      for (var i = 0; i < px.length; i += 4) {
        var dr = px[i] - fr, dg = px[i + 1] - fg, db = px[i + 2] - fb;
        var dist = Math.sqrt(dr * dr + dg * dg + db * db);
        var alpha = Math.max(0, Math.min(1, (dist - 35) / 45));
        px[i + 3] = Math.round(px[i + 3] * alpha);
        if (alpha < 1 && px[i + 2] > px[i] + 30) px[i + 2] = px[i] + 30;
      }
      ctx.putImageData(dados, 0, 0);
      imgProcessada[src] = canvas.toDataURL('image/png');
    } catch (e) { /* usa a imagem original */ }
  };
  img.src = src;
}
function processarBranco(src) {
  if (imgProcessada[src]) return;
  var img = new Image();
  img.onload = function () {
    try {
      var escala = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight));
      var w = Math.max(1, Math.round(img.naturalWidth * escala));
      var h = Math.max(1, Math.round(img.naturalHeight * escala));
      var canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      var dados = ctx.getImageData(0, 0, w, h), px = dados.data;
      function ehFundo(p) {
        var i = p * 4;
        var min = Math.min(px[i], px[i + 1], px[i + 2]);
        var max = Math.max(px[i], px[i + 1], px[i + 2]);
        return min > 218 && max - min < 28;
      }
      var fundo = new Uint8Array(w * h), pilha = [], x, y;
      for (x = 0; x < w; x++) { pilha.push(x); pilha.push((h - 1) * w + x); }
      for (y = 0; y < h; y++) { pilha.push(y * w); pilha.push(y * w + w - 1); }
      while (pilha.length) {
        var p = pilha.pop();
        if (fundo[p] || !ehFundo(p)) continue;
        fundo[p] = 1;
        x = p % w; y = Math.floor(p / w);
        if (x > 0) pilha.push(p - 1);
        if (x < w - 1) pilha.push(p + 1);
        if (y > 0) pilha.push(p - w);
        if (y < h - 1) pilha.push(p + w);
      }
      var minX = w, minY = h, maxX = -1, maxY = -1;
      for (var q = 0; q < w * h; q++) {
        var j = q * 4;
        if (fundo[q]) { px[j + 3] = 0; continue; }
        x = q % w; y = Math.floor(q / w);
        var encosta = (x > 0 && fundo[q - 1]) || (x < w - 1 && fundo[q + 1]) ||
          (y > 0 && fundo[q - w]) || (y < h - 1 && fundo[q + w]);
        if (encosta) {
          var mn = Math.min(px[j], px[j + 1], px[j + 2]);
          var mx = Math.max(px[j], px[j + 1], px[j + 2]);
          if (mn > 165 && mx - mn < 45) {
            px[j + 3] = Math.round(px[j + 3] *
              Math.max(0.12, Math.min(1, (245 - mn) / 80)));
          }
        }
        if (px[j + 3] > 12) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      ctx.putImageData(dados, 0, 0);
      if (maxX < 0) return;
      var bw = maxX - minX + 1, bh = maxY - minY + 1;
      var caixa = document.createElement('canvas');
      caixa.width = 600; caixa.height = 520;
      var cctx = caixa.getContext('2d');
      var s = Math.min(584 / bw, 504 / bh);
      cctx.drawImage(canvas, minX, minY, bw, bh,
        (600 - bw * s) / 2, 520 - 8 - bh * s, bw * s, bh * s);
      imgProcessada[src] = caixa.toDataURL('image/png');
      if (tela === 'waves') atualizarSpritesWave();
    } catch (e) { /* usa a imagem original */ }
  };
  img.src = src;
}
function preloadImagens() {
  AREAS[0].monstros.forEach(function (m) { processarChroma(m[1]); });
  processarBranco(IMG.skollWaveCalmo);
  processarBranco(IMG.skollWaveBravo);
  Object.keys(IMG).forEach(function (k) {
    var i = new Image();
    i.src = IMG[k];
  });
}
/* Wave: luta 100% automatica, escada fixa de 7 lutas por wave, infinita */
var W = null;
var pausado = false;
var painelWave = null;
var avisoPainel = '';
function areaDaWave(wave) { return AREAS[(wave - 1) % 3]; }
function skollMaxHp(lv, vidaLv) { return 100 + (lv - 1) * 25 + (vidaLv || 0) * 20; }
function skollDano(lv, atqLv) { return 8 + (lv - 1) * 3 + (atqLv || 0) * 2; }
function xpProximo(lv) { return Math.round(30 * Math.pow(1.28, lv - 1)); }
function custoUpgrade(base, lvAtual) {
  return Math.round(base * Math.pow(1.35, lvAtual));
}
function intervaloAtaque(velLv) { return Math.max(400, 1000 - 6 * velLv); }
function efeitoUpgrade(id, lv) {
  if (id === 'atq') return '+' + lv * 2 + ' de dano';
  if (id === 'velocidade') return '1 ataque a cada ' + intervaloAtaque(lv) + 'ms';
  if (id === 'vida') return '+' + lv * 20 + ' de HP máximo';
  if (id === 'defesa') {
    return '-' + Math.min(60, lv * 0.6).toFixed(1).replace('.', ',') + '% de dano recebido';
  }
  if (id === 'ouro') return '+' + lv * 2 + '% de moedas';
  return '+' + lv * 2 + '% de XP';
}
function gerarMob(wave, posicao) {
  var pos = Math.max(1, Math.min(TOTAL_LUTAS, posicao));
  var area = areaDaWave(wave);
  var d = area.monstros[pos - 1];
  var hp = Math.round(30 * Math.pow(1.22, wave - 1) * d[3]);
  return {
    nome: d[0], sprite: d[1], tipo: d[2], posicao: pos,
    transparente: area.transparente, hp: hp, maxHp: hp,
    dano: Math.max(1, Math.round(3 * Math.pow(1.14, wave - 1) * d[4])),
    xp: d[2] === 'boss' ? 50 + wave * 5
      : d[2] === 'elite' ? 30 + wave * 3
      : 6 + pos * 2 + wave * 2,
    moedas: d[2] === 'boss' ? 15 + wave * 2
      : d[2] === 'elite' ? 8 + wave
      : 1 + (pos > 2 ? 1 : 0) + (pos > 4 ? 1 : 0)
  };
}
function iniciarWave() {
  var wave = Math.max(1, S.wave || 1);
  var lv = Math.max(1, S.battleLv || 1);
  var agora = Date.now();
  var primeiro = gerarMob(wave, 1);
  var area = areaDaWave(wave);
  W = {
    wave: wave, lv: lv, xp: Math.max(0, S.battleXp || 0),
    skollHp: skollMaxHp(lv, S.upgrades.vida),
    mob: primeiro, mobIndex: 1, spawnId: 1, mobMorto: null, mobMortoAtraso: 0,
    msg: area.emoji + ' ' + area.nome + ' • Luta 1/' + TOTAL_LUTAS + ': ' +
      primeiro.nome + '! Skoll luta sozinho ⚔️',
    proximoSkoll: agora + 700, proximoMob: agora + 1200,
    spawnEm: 0, proximoUsoAuto: 0
  };
  pausado = false;
  painelWave = null;
  avisoPainel = '';
}
function salvarProgressoWave(moedasGanhas, vitoria) {
  S.moedas += moedasGanhas || 0;
  S.wave = W.wave;
  S.battleLv = W.lv;
  S.battleXp = W.xp;
  if (vitoria) missoesHoje().vitorias += 1;
  salvarSave();
}
function recompensaComBonus(base, lvBonus) {
  return Math.max(base, Math.ceil(base * (1 + lvBonus * 0.02)));
}
function ganharXp(xpGanho) {
  W.xp += xpGanho;
  var upou = false;
  while (W.xp >= xpProximo(W.lv)) {
    W.xp -= xpProximo(W.lv);
    W.lv += 1;
    upou = true;
  }
  return upou;
}
function derrotarMob(mob, agora, atrasoMorte) {
  var completouWave = W.mobIndex >= TOTAL_LUTAS;
  var moedas = recompensaComBonus(mob.moedas, S.upgrades.ouro);
  var xpGanho = recompensaComBonus(mob.xp, S.upgrades.xp);
  mostrarFloater('+' + moedas + ' \uD83E\uDE99', 'mob', '#ffe08a', true, 190);
  mostrarFloater('+' + xpGanho + ' XP', 'skoll', '#93c5fd', false, 0);
  var upou = ganharXp(xpGanho);
  sfxWave('morte', atrasoMorte / 1000);
  sfxWave('ouro', atrasoMorte / 1000 + 0.3);
  if (upou) {
    W.skollHp = skollMaxHp(W.lv, S.upgrades.vida);
    mostrarFloater('LV ' + W.lv + '! ⭐', 'skoll', '#ffe08a', true, 0);
    W.msg = '⭐ Level up! LV de Batalha ' + W.lv + ', HP cheio!';
  }
  if (upou || completouWave) sfxWave('vitoria', atrasoMorte / 1000 + 0.42);
  if (completouWave) {
    W.wave += 1;
    W.mobIndex = 1;
    W.msg = '\uD83C\uDF89 Wave ' + (W.wave - 1) + ' completa! Bora pra Wave ' + W.wave +
      ' (' + areaDaWave(W.wave).nome + ') — luta 1/' + TOTAL_LUTAS + '!';
  } else {
    W.mobIndex += 1;
    if (!upou) {
      W.msg = mob.nome + ' caiu! +' + moedas + ' moedas \uD83E\uDE99 Próxima: luta ' +
        W.mobIndex + '/' + TOTAL_LUTAS;
    }
  }
  W.mobMorto = mob;
  W.mobMortoAtraso = atrasoMorte;
  W.mob = null;
  W.spawnEm = agora + 650;
  salvarProgressoWave(moedas, true);
}
function entrarMob(agora) {
  W.mob = gerarMob(W.wave, W.mobIndex);
  W.mobMorto = null;
  W.spawnId += 1;
  W.proximoSkoll = agora + 650;
  W.proximoMob = agora + 1150;
  if (W.mob.tipo === 'boss') {
    W.msg = '\uD83D\uDC51 ' + W.mob.nome + ', boss da Wave! Luta ' + TOTAL_LUTAS + '/' +
      TOTAL_LUTAS + ' — boa sorte, Skoll!';
    sfxWave('boss');
  } else if (W.mob.tipo === 'elite') {
    W.msg = '⚔️ Elite ' + W.mob.nome + ' na área! Luta ' + W.mobIndex + '/' + TOTAL_LUTAS;
    sfxWave('elite');
  }
}
function consumirItem(id) {
  if (S.inventario[id] <= 0) return false;
  S.inventario[id] -= 1;
  salvarSave();
  return true;
}
function curarComItem(def) {
  var max = skollMaxHp(W.lv, S.upgrades.vida);
  var cura = Math.min(max - W.skollHp, Math.max(1, Math.round(max * def.curaPct)));
  W.skollHp += cura;
  return cura;
}
function tickWave() {
  if (!W || tela !== 'waves') return;
  var agora = Date.now();
  if (pausado || painelWave) {
    W.proximoSkoll += 100;
    W.proximoMob += 100;
    W.spawnEm += 100;
    if (W.proximoUsoAuto > agora) W.proximoUsoAuto += 100;
    return;
  }
  if (!W.mob) {
    if (agora >= W.spawnEm) entrarMob(agora);
    atualizarWave();
    return;
  }
  var mob = W.mob;
  var cond = condicaoCasa();
  if (agora >= W.proximoSkoll) {
    W.proximoSkoll = agora + intervaloAtaque(S.upgrades.velocidade);
    animarAtaqueSkoll();
    var dmg = Math.max(1, Math.round(
      skollDano(W.lv, S.upgrades.atq) * cond.multAtq * (0.85 + Math.random() * 0.3)));
    mob.hp -= dmg;
    mostrarFloater('-' + dmg, 'mob', '#fff', false, 190);
    setTimeout(animarMobHit, 190);
    sfxWave('ataque');
    sfxWave('danoMob', 0.19);
    if (mob.hp <= 0) {
      derrotarMob(mob, agora, 190);
      atualizarWave();
      return;
    }
  }
  if (W.mob && agora >= W.proximoMob) {
    W.proximoMob = agora + 1400;
    animarMobAtaque();
    var reducao = Math.min(0.6, S.upgrades.defesa * 0.006);
    var danoMob = Math.max(1, Math.round(
      mob.dano * cond.multDef * (0.85 + Math.random() * 0.3) * (1 - reducao)));
    W.skollHp -= danoMob;
    mostrarFloater('-' + danoMob, 'skoll', '#fca5a5', false, 170);
    setTimeout(animarSkollHit, 170);
    sfxWave('danoSkoll', 0.17);
    if (W.skollHp <= 0) {
      /* Derrota rende 30% do ouro/XP da vitoria, minimo 1 */
      var moedas = Math.max(1, Math.ceil(
        recompensaComBonus(mob.moedas, S.upgrades.ouro) * 0.3));
      var xpGanho = Math.max(1, Math.ceil(
        recompensaComBonus(mob.xp, S.upgrades.xp) * 0.3));
      mostrarFloater('+' + moedas + ' \uD83E\uDE99', 'mob', '#ffe08a', true, 320);
      mostrarFloater('+' + xpGanho + ' XP', 'skoll', '#93c5fd', false, 320);
      var upou = ganharXp(xpGanho);
      if (upou) mostrarFloater('LV ' + W.lv + '! ⭐', 'skoll', '#ffe08a', true, 420);
      W.msg = '\uD83D\uDC80 Skoll caiu na luta ' + W.mobIndex + '/' + TOTAL_LUTAS +
        ' da Wave ' + W.wave + '! Derrota... mas rendeu +' + moedas +
        ' ouro e +' + xpGanho + ' XP. Recomeça a wave na luta 1/' +
        TOTAL_LUTAS + ' com HP cheio.';
      W.mobIndex = 1;
      W.skollHp = skollMaxHp(W.lv, S.upgrades.vida);
      W.mob = null;
      W.mobMorto = null;
      W.spawnEm = agora + 1400;
      mostrarFloater('\uD83D\uDC80', 'skoll', '#fff', true, 0);
      sfxWave('caiu', 0.32);
      sfxWave('ouro', 0.55);
      if (upou) sfxWave('vitoria', 0.7);
      salvarProgressoWave(moedas, false);
    } else if (W.skollHp <= skollMaxHp(W.lv, S.upgrades.vida) * 0.25 &&
      agora >= W.proximoUsoAuto) {
      /* Uso automatico: HP em 25% ou menos, Fruta -> Carne -> Remedio, 3s */
      var def = null;
      ITENS_WAVE.forEach(function (d) {
        if (!def && S.inventario[d.id] > 0) def = d;
      });
      if (def && consumirItem(def.id)) {
        var cura = curarComItem(def);
        W.proximoUsoAuto = agora + 3000;
        mostrarFloater('+' + cura + ' HP', 'skoll', '#4ade80', true, 220);
        W.msg = def.emoji + ' ' + def.automatico + '! +' + cura + ' HP';
        if (S.somWave !== false) tom(990, 0.1, 'square', 0.05);
      }
    }
  }
  atualizarWave();
}
function comprarUpgrade(id) {
  var def = null;
  UPGRADES.forEach(function (d) { if (d.id === id) def = d; });
  var lv = S.upgrades[id];
  if (lv >= 99) {
    avisoPainel = def.nome + ' já tá no MAX (LV 99)!';
    beepWave(220);
    render();
    return;
  }
  var custo = custoUpgrade(def.base, lv);
  if (S.moedas < custo) {
    avisoPainel = 'Moedas insuficientes pra ' + def.nome + ' LV ' + (lv + 1) +
      ': precisa de ' + custo + ' \uD83E\uDE99, você tem ' + S.moedas + '.';
    beepWave(220);
    render();
    return;
  }
  S.moedas -= custo;
  S.upgrades[id] = lv + 1;
  if (id === 'vida') {
    W.skollHp = Math.min(skollMaxHp(W.lv, S.upgrades.vida), W.skollHp + 20);
  }
  salvarSave();
  avisoPainel = def.nome + ' subiu pro LV ' + S.upgrades[id] + '! (-' + custo + ' \uD83E\uDE99)';
  beepWave(880);
  render();
}
function beepWave(freq) {
  if (S.somWave === false) return;
  tom(freq, 0.09, 'square', 0.05);
}
function comprarItemWave(id) {
  var def = null;
  ITENS_WAVE.forEach(function (d) { if (d.id === id) def = d; });
  if (S.moedas < def.preco) {
    avisoPainel = 'Moedas insuficientes pra ' + def.nome + ': precisa de ' +
      def.preco + ' \uD83E\uDE99, você tem ' + S.moedas + '.';
    beepWave(220);
    render();
    return;
  }
  S.moedas -= def.preco;
  S.inventario[id] += 1;
  salvarSave();
  avisoPainel = def.emoji + ' ' + def.nome + ' no estoque: x' +
    S.inventario[id] + ' (-' + def.preco + ' \uD83E\uDE99)';
  beepWave(880);
  render();
}
function usarItemManual(id) {
  var def = null;
  ITENS_WAVE.forEach(function (d) { if (d.id === id) def = d; });
  var max = skollMaxHp(W.lv, S.upgrades.vida);
  if (W.skollHp >= max) {
    avisoPainel = 'HP já tá cheio! Não precisa de ' + def.nome + ' agora.';
    W.msg = '❤️ ' + avisoPainel;
    beepWave(220);
  } else if (S.inventario[id] <= 0 || !consumirItem(id)) {
    avisoPainel = 'Sem ' + def.nome + ' no estoque! Compra no \uD83C\uDF92 Itens.';
    W.msg = '\uD83C\uDF92 ' + avisoPainel;
    beepWave(220);
  } else {
    var cura = curarComItem(def);
    mostrarFloater('+' + cura + ' HP', 'skoll', '#4ade80', true, 0);
    W.msg = def.emoji + ' ' + def.nome + '! +' + cura + ' HP';
    avisoPainel = def.emoji + ' ' + def.nome + ': +' + cura +
      ' HP (estoque x' + S.inventario[id] + ')';
    beepWave(880);
  }
  if (painelWave) render();
  else atualizarWave();
}
function reiniciarWave() {
  W.mobIndex = 1;
  W.skollHp = skollMaxHp(W.lv, S.upgrades.vida);
  W.mob = null;
  W.mobMorto = null;
  W.spawnEm = Date.now() + 300;
  W.proximoUsoAuto = 0;
  W.msg = '\uD83D\uDD04 Wave ' + W.wave + ' reiniciada na luta 1/' + TOTAL_LUTAS + ', HP cheio!';
  pausado = false;
  beepWave(659);
  render();
}