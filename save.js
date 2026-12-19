/* Tamagoshi Vinkigs Skoll - save local (offline, no aparelho).
   Chaves: vinkigs_save (jogo inteiro em JSON) e vinkigs_nome (nome).
   Autosave: a cada acao e a cada 60s (timer no ui.js). */
var S = null;
var temSave = false;
function pad(n) { return (n < 10 ? '0' : '') + n; }
function hojeLocal() {
  var d = new Date();
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
function upgradesZero() {
  return { atq: 0, velocidade: 0, vida: 0, defesa: 0, ouro: 0, xp: 0 };
}
function inventarioZero() { return { fruta: 0, carne: 0, remedio: 0 }; }
function missoesZeradas() {
  return { data: hojeLocal(), alimentar: 0, vitorias: 0, banho: 0, brincar: 0, coletadas: [] };
}
/* Save antigo sem o campo (ou de outro dia) entra zerado, sem quebrar */
function normalizarMissoes(m) {
  var o = (m && typeof m === 'object') ? m : {};
  if (o.data !== hojeLocal()) return missoesZeradas();
  function qtd(v) { return Math.max(0, Math.floor(Number(v) || 0)); }
  return {
    data: o.data, alimentar: qtd(o.alimentar), vitorias: qtd(o.vitorias),
    banho: qtd(o.banho), brincar: qtd(o.brincar),
    coletadas: Array.isArray(o.coletadas)
      ? o.coletadas.filter(function (c) { return typeof c === 'string'; }) : []
  };
}
function normalizarUpgrades(u) {
  var o = (u && typeof u === 'object') ? u : {};
  function lv(v) { return Math.max(0, Math.min(99, Math.floor(Number(v) || 0))); }
  return { atq: lv(o.atq), velocidade: lv(o.velocidade), vida: lv(o.vida),
    defesa: lv(o.defesa), ouro: lv(o.ouro), xp: lv(o.xp) };
}
function normalizarInventario(inv) {
  var o = (inv && typeof inv === 'object') ? inv : {};
  function qtd(v) { return Math.max(0, Math.floor(Number(v) || 0)); }
  return { fruta: qtd(o.fruta), carne: qtd(o.carne), remedio: qtd(o.remedio) };
}
function novoSave(nome) {
  return {
    nome: String(nome || '').trim().slice(0, 24) || 'Skoll', moedas: 100,
    stats: { fome: 100, higiene: 100, diversao: 100, energia: 100 },
    doenca: 0, criadoEm: Date.now(), ultimoTick: Date.now(), doenteDesde: null,
    aura: null, aurasCompradas: [], fundoEquipado: 'floresta', fundosComprados: [],
    dormirAs: '22:00', acordarAs: '07:00',
    som: true, somWave: true, adiadoAte: 0, dormindoManual: false,
    wave: 1, battleLv: 1, battleXp: 0,
    upgrades: upgradesZero(), inventario: inventarioZero(),
    missoes: missoesZeradas()
  };
}
/* Completa campos que faltam num save antigo/importado */
function completarSave(p) {
  delete p.investidaIgnea;
  var s = novoSave(p.nome || 'Skoll');
  for (var k in p) { if (Object.prototype.hasOwnProperty.call(p, k)) s[k] = p[k]; }
  s.upgrades = normalizarUpgrades(p.upgrades);
  s.inventario = normalizarInventario(p.inventario);
  s.missoes = normalizarMissoes(p.missoes);
  if (!s.stats) s.stats = { fome: 100, higiene: 100, diversao: 100, energia: 100 };
  if (!Array.isArray(s.aurasCompradas)) s.aurasCompradas = [];
  if (!Array.isArray(s.fundosComprados)) s.fundosComprados = [];
  return s;
}
function carregarSave() {
  try {
    var bruto = localStorage.getItem('vinkigs_save');
    if (bruto) {
      S = completarSave(JSON.parse(bruto));
      temSave = true;
    }
  } catch (e) { /* save corrompido: comeca do zero sem travar */ }
  if (!S) {
    var nomeSalvo = null;
    try { nomeSalvo = localStorage.getItem('vinkigs_nome'); } catch (e) { }
    S = novoSave(nomeSalvo || 'Skoll');
  }
  S.missoes = normalizarMissoes(S.missoes);
  aplicarTempo(); /* decaimento pelo tempo que ficou fechado */
}
function salvarSave() {
  try {
    localStorage.setItem('vinkigs_save', JSON.stringify(S));
    localStorage.setItem('vinkigs_nome', S.nome);
    temSave = true;
  } catch (e) { /* sem espaco/permissao: segue jogando na memoria */ }
}