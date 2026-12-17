
// ===== DADOS DO JOGO =====
const EVOLUCOES={
 'lobo-jovem':{label:'Lobo Jovem',unlockDay:1,note:'Forma inicial',emoji:'🐺'},
 'lobo-adulto':{label:'Lobo Adulto',unlockDay:3,note:'Desbloqueia no Dia 3',emoji:'🐺'},
 'guerreiro-jovem':{label:'Guerreiro Jovem',unlockDay:5,note:'Desbloqueia no Dia 5',emoji:'🐺⚔️'},
 'guerreiro-adulto':{label:'Guerreiro Adulto',unlockDay:7,note:'Desbloqueia no Dia 7',emoji:'🐺🛡️'}};
// sprite por evolucao e estado: base/feliz/fome/sujo/doente/dormindo/banho
const SPRITES={
 'lobo-jovem':{base:'skoll_novo_base.png',feliz:'skoll_novo_base.png',fome:'skoll_bravo.png',sujo:'skoll_sujo.png',doente:'skoll_doente.png',dormindo:'skoll_dormindo.png',banho:'skoll_sujo.png'},
 'lobo-adulto':{base:'lobo_adulto_base.png',feliz:'lobo_adulto_feliz.png',fome:'lobo_adulto_fome.png',sujo:'lobo_adulto_sujo.png',doente:'lobo_adulto_doente.png',dormindo:'lobo_adulto_dormindo.png',banho:'lobo_adulto_sujo.png'},
 'guerreiro-jovem':{base:'guerreiro_jovem_base.png',feliz:'guerreiro_jovem_base.png',fome:'guerreiro_jovem_fome.png',sujo:'guerreiro_jovem_sujo.png',doente:'guerreiro_jovem_doente.png',dormindo:'guerreiro_jovem_dormindo.png',banho:'guerreiro_jovem_sujo.png'},
 'guerreiro-adulto':{base:'guerreiro_adulto_base.png',feliz:'guerreiro_adulto_base.png',fome:'guerreiro_adulto_fome_v2.png',sujo:'guerreiro_adulto_sujo.png',doente:'guerreiro_adulto_doente_v2.png',dormindo:'guerreiro_adulto_dormindo_v2.png',banho:'guerreiro_adulto_sujo.png'}};
const SOL_NIVEIS={
 easy:{label:'FÁCIL',seconds:60,cost:10,coins:2,size:68,speed:2200,desc:'Sol grande e lento'},
 medium:{label:'MÉDIO',seconds:45,cost:15,coins:3,size:54,speed:1300,desc:'Sol médio e normal'},
 hard:{label:'DIFÍCIL',seconds:30,cost:20,coins:5,size:40,speed:750,desc:'Sol pequeno e rápido'}};
const LOJA_USAVEIS=[
 {kind:'fruit',name:'Fruta',price:10,effect:'+10 Fome • +5 Energia',icon:'🍎'},
 {kind:'meat',name:'Carne',price:20,effect:'+20 Fome • +10 Energia',icon:'🥩'},
 {kind:'medicine',name:'Remédio',price:30,effect:'-1 Doença',icon:'💊'},
 {kind:'soap',name:'Sabão',price:15,effect:'+30 Higiene',icon:'🧼'}];
const AURAS=[{aura:'gold',name:'Aura Ouro',color:'🟡'},{aura:'blue',name:'Aura Azul',color:'🔵'},{aura:'green',name:'Aura Verde',color:'🟢'}];
