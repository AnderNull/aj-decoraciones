// Contenido editable de la página: paletas, trabajos y servicios.
// latex = globos mate, metal = globos cromados, bg/ink/acc/on = colores de la página.
const PALETAS = [
  { id:'pastel', n:'Pastel y dorado', bg:'#0a4646', ink:'#fff3ea', acc:'#f5b0a6', on:'#0a3535', latex:['#e58573','#efc081','#a04f78','#7fa596','#e9988a','#f3d5b3'], metal:'#d9a441' },
  { id:'cromo', n:'Azul y plata', bg:'#f4c22b', ink:'#0d1747', acc:'#1b36cf', on:'#ffffff', latex:['#1c3be0','#0f1f5c','#2f57f0','#0b1540'], metal:'#d4d8de' },
  { id:'noche', n:'Azul noche y dorado', bg:'#9c3d20', ink:'#fff3e3', acc:'#ffd27a', on:'#3a1306', latex:['#14235e','#0c1745','#1c3179'], metal:'#d6a24a' },
  { id:'negro', n:'Negro y dorado', bg:'#d9b680', ink:'#1b1209', acc:'#1b1209', on:'#f4d9a6', latex:['#0c0b0c','#161416','#0c0b0c'], metal:'#c98f3c' },
  { id:'amor', n:'Rojo, rosado y plata', bg:'#f9b7c3', ink:'#4c0718', acc:'#c4102c', on:'#ffffff', latex:['#d3122e','#f39db0','#fbe6df','#a80c26'], metal:'#dcdde2' },
  { id:'futbol', n:'Azul, amarillo y negro', bg:'#0b5636', ink:'#fffbe6', acc:'#ffd91a', on:'#0a2a1b', latex:['#1f55d8','#ffd800','#101010','#ffffff'], metal:'#e2b53e' },
  { id:'halloween', n:'Naranja, verde y morado', bg:'#341a5e', ink:'#f8f0ff', acc:'#ff9330', on:'#200d40', latex:['#ff7a12','#6fd61f','#121015','#ff7a12'], metal:'#8a6ab8' },
];
const TRABAJOS = [
  { img:'azuloro', p:'noche', que:'Arco o guirnalda', t:'Mesa principal con luz LED', d:'Azul noche, dorado cromado y esferas transparentes', alt:'Guirnalda de globos azul noche y dorados con manguera LED sobre una mesa con torta' },
  { img:'corazones', p:'amor', que:'Globos colgantes', t:'Corazones sobre la mesa', d:'Corazones metalizados con cinta de tela', alt:'Corazones rojos, rosados y plateados colgando con cintas sobre una mesa negra' },
  { img:'futbol', p:'futbol', que:'Columnas', t:'Seis años y mucho fútbol', d:'Columnas, balones y globos largos disparados', alt:'Columnas de globos azules, amarillos y negros con balones de fútbol' },
  { img:'negrooro', p:'negro', que:'Arco o guirnalda', t:'La sala, de negro y dorado', d:'Guirnalda orgánica con esferas transparentes', alt:'Guirnalda negra y dorada sobre un sofá negro en una sala' },
  { img:'halloween', p:'halloween', que:'Arco o guirnalda', t:'Arañas de globo en Halloween', d:'Arco con telaraña, calabazas y arañas gigantes', alt:'Arco naranja, verde, negro y morado con telaraña y dos arañas de globos' },
  { img:'teamo', p:'amor', que:'Globos colgantes', t:'Un “te amo” en el techo', d:'Sorpresa en casa con globos flotando', alt:'Globos rojos y crema en el techo, corazones plateados y letras que dicen te amo' },
  { img:'coliseo', p:'noche', que:'Globos colgantes', t:'Esferas gigantes en un coliseo', d:'Decoración aérea para un acto grande', alt:'Esferas doradas, azules y transparentes colgando del techo de un coliseo' },
];
const SERVICIOS = [
  { n:'Arcos y guirnaldas', d:'Orgánicos, con globos de varios tamaños', img:'azuloro', que:'Arco o guirnalda' },
  { n:'Figuras en globoflexia', d:'Personajes, animales y números gigantes', img:'dragon', que:'Figura en globoflexia' },
  { n:'Columnas', d:'Para entradas, tarimas y rincones', img:'futbol', que:'Columnas' },
  { n:'Globos colgantes', d:'Del techo, con cinta o esferas gigantes', img:'corazones', que:'Globos colgantes' },
  { n:'Números y letras', d:'Metalizados, para la edad o el mensaje', img:'doble', que:'Números y letras' },
  { n:'Luz LED y neón', d:'Manguera de luz entre los globos y letreros', img:'cromo', que:'Luz LED y neón' },
];
