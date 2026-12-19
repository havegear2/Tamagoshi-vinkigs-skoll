/* Tamagoshi Vinkigs Skoll - dados do jogo.
   Edite aqui: imagens, fundos, auras, evolucoes, monstros das 3 areas,
   itens, precos, upgrades e missoes. Nenhuma regra fica neste arquivo. */
var IMG = {
  fundoFlorestaDia: 'img/fundo-floresta-dia.webp',
  fundoFlorestaNoite: 'img/fundo-floresta-noite.webp',
  fundoPonteDia: 'img/fundo-ponte-dia.jpeg',
  fundoPonteNoite: 'img/fundo-ponte-noite.jpeg',
  fundoCabanaDia: 'img/fundo-cabana-dia.jpeg',
  fundoCabanaNoite: 'img/fundo-cabana-noite.jpeg',
  skollFeliz: 'img/skoll-feliz.png',
  skollBrincar: 'img/skoll-brincar.png',
  skollDoente: 'img/skoll-doente.png',
  skollDormindo: 'img/skoll-dormindo.png',
  skollPiscando: 'img/skoll-piscando.png',
  skollBravo: 'img/skoll-bravo.png',
  filhoteBase: 'img/skoll-filhote-base.png',
  filhoteFome: 'img/skoll-filhote-fome.png',
  filhoteBanho: 'img/skoll-filhote-banho.png',
  adultoBase: 'img/skoll-adulto-base.png',
  adultoFeliz: 'img/skoll-adulto-feliz.png',
  adultoFome: 'img/skoll-adulto-fome.png',
  adultoDoente: 'img/skoll-adulto-doente.png',
  adultoDormindo: 'img/skoll-adulto-dormindo.png',
  guerreiroBase: 'img/skoll-guerreiro-base.png',
  guerreiroFeliz: 'img/skoll-guerreiro-feliz.png',
  guerreiroFome: 'img/skoll-guerreiro-fome.png',
  guerreiroDoente: 'img/skoll-guerreiro-doente.png',
  guerreiroDormindo: 'img/skoll-guerreiro-dormindo.png',
  guerreiroAdultoBase: 'img/skoll-guerreiro-adulto-base.png',
  guerreiroAdultoFeliz: 'img/skoll-guerreiro-adulto-feliz.png',
  guerreiroAdultoFome: 'img/skoll-guerreiro-adulto-fome.png',
  guerreiroAdultoDoente: 'img/skoll-guerreiro-adulto-doente.png',
  guerreiroAdultoDormindo: 'img/skoll-guerreiro-adulto-dormindo.png',
  skollWaveCalmo: 'img/skoll-wave-calmo.jpeg',
  skollWaveBravo: 'img/skoll-wave-bravo.jpeg',
  arenaPantano: 'img/arena-pantano.jpeg',
  arenaCemiterio: 'img/arena-cemiterio.jpeg',
  arenaDeserto: 'img/arena-deserto.jpeg',
  mobPantano1: 'img/mob-pantano-1-slime-verde.jpeg',
  mobPantano2: 'img/mob-pantano-2-slime-azul.jpeg',
  mobPantano3: 'img/mob-pantano-3-slime-amarelo.jpeg',
  mobPantano4: 'img/mob-pantano-4-slime-vermelho.jpeg',
  mobPantano5: 'img/mob-pantano-5-slime-roxo.jpeg',
  mobPantano6: 'img/mob-pantano-6-elite-barba-de-gelo.jpeg',
  mobPantano7: 'img/mob-pantano-7-boss-armadura.jpeg',
  mobCemiterio1: 'img/mob-cemiterio-1-slime-zumbi.png',
  mobCemiterio2: 'img/mob-cemiterio-2-zumbi.png',
  mobCemiterio3: 'img/mob-cemiterio-3-goblin-zumbi.png',
  mobCemiterio4: 'img/mob-cemiterio-4-lobo-zumbi.png',
  mobCemiterio5: 'img/mob-cemiterio-5-esqueleto-guerreiro.png',
  mobCemiterio6: 'img/mob-cemiterio-6-cavaleiro-morto.png',
  mobCemiterio7: 'img/mob-cemiterio-7-rei-esqueleto.png',
  mobDeserto1: 'img/mob-deserto-1-formiga.png',
  mobDeserto2: 'img/mob-deserto-2-escorpiao-vermelho.png',
  mobDeserto3: 'img/mob-deserto-3-cascavel.png',
  mobDeserto4: 'img/mob-deserto-4-besouro-de-lava.png',
  mobDeserto5: 'img/mob-deserto-5-formiga-ignea.png',
  mobDeserto6: 'img/mob-deserto-6-abutre-ossuario.png',
  mobDeserto7: 'img/mob-deserto-7-rei-cacto.png'
};
/* Fundos da casa: versao dia (06h-18h) e noite (18h-06h) pelo relogio real */
var FUNDOS = [
  { id: 'floresta', nome: 'Floresta Viking', preco: 0, dia: IMG.fundoFlorestaDia,
    noite: IMG.fundoFlorestaNoite, desc: 'O fundo original do Skoll' },
  { id: 'ponte', nome: 'Ponte do Rio', preco: 1000, dia: IMG.fundoPonteDia,
    noite: IMG.fundoPonteNoite, desc: 'Ponte e cachoeira de dia, lua e aurora a noite' },
  { id: 'cabana', nome: 'Cabana do Lago', preco: 1500, dia: IMG.fundoCabanaDia,
    noite: IMG.fundoCabanaNoite, desc: 'Cabana e pier de dia, lago com lua a noite' }
];
var AURAS = {
  ouro: { nome: 'Aura Ouro', glow: '0 0 55px 22px rgba(245,197,66,.85)' },
  azul: { nome: 'Aura Azul', glow: '0 0 55px 22px rgba(59,130,246,.85)' },
  verde: { nome: 'Aura Verde', glow: '0 0 55px 22px rgba(34,197,94,.85)' }
};
/* Evolucao por dia de vida (so troca a forma e os sprites) */
var FORMAS = [
  { dia: 1, nome: 'Lobo Jovem', emoji: '\uD83D\uDC3A', extra: '' },
  { dia: 3, nome: 'Lobo Adulto', emoji: '\uD83D\uDC3A', extra: '\uD83C\uDF19' },
  { dia: 5, nome: 'Guerreiro Jovem', emoji: '\uD83D\uDC3A', extra: '⚔️' },
  { dia: 7, nome: 'Guerreiro Adulto', emoji: '\uD83D\uDC3A', extra: '\uD83D\uDEE1️⚔️' }
];
var SAUDE = ['Saudável', 'Levemente doente', 'Doente', 'Muito doente'];
var SAUDE_COR = ['#16a34a', '#ca8a04', '#ea580c', '#dc2626'];
var SPRITES = {
  jovem: { feliz: IMG.skollFeliz, brincar: IMG.skollBrincar, doente: IMG.skollDoente,
    dormindo: IMG.skollDormindo, piscando: IMG.skollPiscando, bravo: IMG.skollBravo },
  filhote: { base: IMG.filhoteBase, fome: IMG.filhoteFome, banho: IMG.filhoteBanho },
  adulto: { base: IMG.adultoBase, feliz: IMG.adultoFeliz, fome: IMG.adultoFome,
    doente: IMG.adultoDoente, dormindo: IMG.adultoDormindo },
  guerreiro: { base: IMG.guerreiroBase, feliz: IMG.guerreiroFeliz, fome: IMG.guerreiroFome,
    doente: IMG.guerreiroDoente, dormindo: IMG.guerreiroDormindo },
  guerreiroAdulto: { base: IMG.guerreiroAdultoBase, feliz: IMG.guerreiroAdultoFeliz,
    fome: IMG.guerreiroAdultoFome, doente: IMG.guerreiroAdultoDoente,
    dormindo: IMG.guerreiroAdultoDormindo }
};
/* Areas da Wave em ciclo de 3: wave 1 Pantano, 2 Cemiterio, 3 Deserto, 4 Pantano...
   Cada escada tem 7 lutas nesta ordem: [nome, imagem, tipo, multHP, multDano].
   transparente=false: sprite com fundo roxo, recortada no jogo.js (chroma-key). */
var AREAS = [
  { nome: 'Pântano', emoji: '\uD83C\uDF3F', eliteEmoji: '❄️', arena: IMG.arenaPantano, transparente: false,
    monstros: [
      ['Slime Verde', IMG.mobPantano1, 'comum', 1, 0.9],
      ['Slime Azul', IMG.mobPantano2, 'comum', 1.25, 1],
      ['Slime Amarelo', IMG.mobPantano3, 'comum', 1.55, 1.1],
      ['Slime Vermelho', IMG.mobPantano4, 'comum', 1.9, 1.25],
      ['Slime Roxo', IMG.mobPantano5, 'comum', 2.3, 1.4],
      ['Elite Barba de Gelo', IMG.mobPantano6, 'elite', 3.2, 1.6],
      ['Boss da Armadura', IMG.mobPantano7, 'boss', 4.5, 1.8]
    ] },
  { nome: 'Cemitério', emoji: '\uD83E\uDEA6', eliteEmoji: '⚔️', arena: IMG.arenaCemiterio, transparente: true,
    monstros: [
      ['Slime Zumbi', IMG.mobCemiterio1, 'comum', 1, 0.9],
      ['Zumbi', IMG.mobCemiterio2, 'comum', 1.25, 1],
      ['Goblin Zumbi', IMG.mobCemiterio3, 'comum', 1.55, 1.1],
      ['Lobo Zumbi', IMG.mobCemiterio4, 'comum', 1.9, 1.25],
      ['Esqueleto Guerreiro', IMG.mobCemiterio5, 'comum', 2.3, 1.4],
      ['Cavaleiro Morto', IMG.mobCemiterio6, 'elite', 3.2, 1.6],
      ['Rei Esqueleto', IMG.mobCemiterio7, 'boss', 4.5, 1.8]
    ] },
  { nome: 'Deserto', emoji: '\uD83C\uDFDC️', eliteEmoji: '\uD83E\uDD85', arena: IMG.arenaDeserto, transparente: true,
    monstros: [
      ['Formiga do Deserto', IMG.mobDeserto1, 'comum', 1, 0.9],
      ['Escorpião Vermelho', IMG.mobDeserto2, 'comum', 1.25, 1],
      ['Cascavel', IMG.mobDeserto3, 'comum', 1.55, 1.1],
      ['Besouro de Lava', IMG.mobDeserto4, 'comum', 1.9, 1.25],
      ['Formiga Ígnea', IMG.mobDeserto5, 'comum', 2.3, 1.4],
      ['Abutre Ossuário', IMG.mobDeserto6, 'elite', 3.2, 1.6],
      ['Rei Cacto', IMG.mobDeserto7, 'boss', 4.5, 1.8]
    ] }
];
var TOTAL_LUTAS = 7;
/* Usaveis da loja da casa (usam na hora ao comprar) */
var ITENS_LOJA = [
  { id: 'fruta', emoji: '\uD83C\uDF4E', nome: 'Fruta', preco: 10, desc: '+10 Fome, +5 Energia' },
  { id: 'carne', emoji: '\uD83C\uDF56', nome: 'Carne', preco: 20, desc: '+20 Fome, +10 Energia' },
  { id: 'remedio', emoji: '\uD83D\uDC8A', nome: 'Remédio', preco: 30, desc: '-1 nível de Doença' },
  { id: 'sabao', emoji: '\uD83E\uDDFC', nome: 'Sabão', preco: 15, desc: '+30 Higiene' }
];
/* Consumiveis da Wave: a ordem e a prioridade do uso automatico */
var ITENS_WAVE = [
  { id: 'fruta', emoji: '\uD83C\uDF4E', nome: 'Fruta', automatico: 'Fruta automática', preco: 10, curaPct: 0.15 },
  { id: 'carne', emoji: '\uD83C\uDF56', nome: 'Carne', automatico: 'Carne automática', preco: 20, curaPct: 0.35 },
  { id: 'remedio', emoji: '\uD83D\uDC8A', nome: 'Remédio', automatico: 'Remédio automático', preco: 30, curaPct: 0.6 }
];
/* Upgrades da Wave: custo do proximo LV = arredondar(base x 1,35^LV atual) */
var UPGRADES = [
  { id: 'atq', emoji: '⚔️', nome: 'ATQ', base: 25 },
  { id: 'velocidade', emoji: '\uD83D\uDCA8', nome: 'Velocidade de ATQ', base: 40 },
  { id: 'vida', emoji: '❤️', nome: 'Vida', base: 25 },
  { id: 'defesa', emoji: '\uD83D\uDEE1️', nome: 'Defesa', base: 35 },
  { id: 'ouro', emoji: '\uD83E\uDE99', nome: 'Ouro', base: 60 },
  { id: 'xp', emoji: '⭐', nome: 'XP', base: 60 }
];
/* Missoes diarias (total 220 moedas, resetam a meia-noite) */
var MISSOES = [
  { id: 'alimentar', emoji: '\uD83C\uDF56', texto: 'Alimentar o Skoll 2x', recompensa: 60 },
  { id: 'vitorias', emoji: '⚔️', texto: 'Vencer 5 lutas na Wave', recompensa: 100 },
  { id: 'cuidar', emoji: '\uD83D\uDEC1', texto: 'Cuidar: banho 1x ou brincar 2x', recompensa: 60 }
];