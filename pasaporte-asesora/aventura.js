/* Pasaporte de Anita · Modo aventura 3D (viaje en furgo).
   Solo es la capa de juego: las preguntas, sus opciones y la respuesta correcta llegan de
   api.questions(), que las toma sin cambios del banco propio y de las plantillas oficiales. */
window.Aventura = function (api) {
'use strict';
const T = window.THREE;
if (!T) throw new Error('three');
const root = api.root, esc = api.esc, pick = a => a[Math.floor(Math.random() * a.length)];
const LET = 'ABCD', LX = [-3.3, 0, 3.3];

const STAGES = [
 {id:'avila',t:'Ávila, kilómetro cero',sub:'Murallas, encinas y berrocal',gates:4,sky:['#3d8ee2','#d3e9f8'],fog:'#d3e9f8',ground:'#b39a63',obst:['cone','toaster'],
  intro:[['anita','¡Arrancamos! Cada peaje es una pregunta de examen: acierta y la barrera se levanta sola.'],['copi','Yo conduzco. Tú esquiva conos y tostadoras. Sí, tostadoras. No preguntes.'],['mariano','¡Alto! Nadie sale de Ávila sin acreditación. …Vale, pase. Pero rapidito.']],
  chat:[['copi','Kilómetro cero. Lista de canciones preparada: trescientas horas de música y el BOE en audiolibro.'],['murcia','¡Acho, Ana! ¿Ya has salido? ¿Pasas por Murcia? Es de camino si das la vuelta entera.'],['javier','He metido el termo grande. Y el mediano. Y uno de emergencia, debajo de tu asiento.'],['mariano','Le recuerdo que la muralla también pide acreditación. Tiene ochenta y siete torres y todas me deben favores.'],['zapico','Yo salí de Asturias hace ocho horas en autobús y todavía voy por León. Cada uno tiene sus logros.']],
  photo:['furgo','La furgo, lista para el viaje'],end:['mariano','Acreditación sellada. Pase… y no aterrice en las plantas, que las acabo de regar.']},
 {id:'subida',t:'Val Thorens: la subida',sub:'Cadenas, curvas y abetos nevados',gates:4,sky:['#1b5cc4','#c4e2ff'],fog:'#dcedfd',ground:'#eef4f9',snow:true,obst:['snowman','cone'],spd:16,
  intro:[['zapico','¡Nieve! En Asturias también tenemos… cuando nieva. O sea, en abril.'],['copi','Cadenas puestas. Si la furgo patina, tú di «es un derrape controlado» con mucha seguridad.']],
  chat:[['zapico','Cadenas puestas. En Asturias las llevamos hasta en agosto, por si acaso.'],['copi','Curva, curva, abeto, curva, curva… ¿Seguro que esto es una carretera y no un tobogán?'],['sara','Bienvenue en France! Te traduzco: «hace un frío que pela».'],['abelardo','¿Esto es la terminal de salidas? Hay mucha nieve para ser Barajas.'],['tamara','He subido un pastel para la cumbre. Bueno, he subido medio. El otro medio era para el camino.']],
  photo:['cumbre','Arriba del todo: casco, gafas y los Alpes'],end:['anita','Furgo aparcada, esquís puestos. Houston, cambio de vehículo.']},
 {id:'azul',ski:true,piste:'#2563eb',t:'⛷ Pista azul',sub:'Anita esquía: calentamiento entre telesillas',gates:3,sky:['#1150c8','#bfe0ff'],fog:'#e3f0fc',ground:'#e9f0f7',obst:['snowman','esquiador'],spd:17,
  intro:[['anita','¡A esquiar! Pista azul para calentar las piernas… y las neuronas. En cada control, una pregunta.'],['copi','Yo bajo a tu lado en snow. Si me caigo, haz como que no me conoces.'],['elena','Te lo apunto en el guante: cuña para frenar, codos adelante y lee las cuatro opciones.']],
  chat:[['copi','¿Has visto? He hecho un giro. Uno. Pero muy bonito.'],['elena','Te lo apunto en el guante: rodillas flexionadas, mirada al frente.'],['tamara','He bajado el archivo entero en trineo. ¡Crrrsh! Ah, no, eso era el hielo.'],['javier','Te he subido cafés en el telesilla. Míralos ahí, en la nieve, brillando.'],['abelardo','Perdón, ¿este telesilla va a la puerta B?']],
  photo:['grupo','La cuadrilla en lo alto de la estación'],end:['copi','Pista azul superada. Yo me he caído solo cuatro veces. Récord personal.']},
 {id:'roja',ski:true,piste:'#dc2626',t:'⛷ Pista roja',sub:'Más rápida, con baches para saltar',gates:4,sky:['#0f4bc0','#b6dbff'],fog:'#e0eefb',ground:'#e7eef6',obst:['snowman','esquiador','red'],jumps:'bache',spd:20,
  intro:[['copi','Pista roja: baches a la vista. Si saltas, que sea con estilo.'],['violeta','¡¡ANA!! ¿Esquiando? ¿Y mis cuarenta copias? ¡Las quiero grapadas, no esquiadas!']],
  chat:[['laura','Llevo la carpeta roja. Va a juego con la pista. Pura coherencia documental.'],['violeta','¡¡ANA!! ¿Me oyes? ¡Que el informe no se va a grapar solo!'],['sara','En klingon no existe la palabra «frenar». Ojo, que se nota.'],['zapico','Yo esta pista la bajo sentado. En el autobús. Por la carretera.'],['javier','Café en la próxima curva. Es descafeinado, que vas muy acelerada.']],
  photo:['cumbre','Con las gafas naranjas y la sonrisa puesta'],end:['laura','Pista roja archivada. Anexo nueve: «saltos, todos con estilo».']},
 {id:'negra',ski:true,piste:'#111111',t:'⛷ Pista negra',sub:'Desde la cumbre, sin frenos',gates:4,sky:['#0b3a9e','#a9d2ff'],fog:'#dceaf8',ground:'#e4ecf4',snow:true,obst:['snowman','esquiador','red'],jumps:'rampa',spd:23,
  intro:[['anita','Pista negra desde la cumbre. Houston, tengo un plan… más o menos.'],['mariano','¡Alto! Pista negra solo con acreditación de astronauta. …Vale, pase. Y casco bien abrochado.']],
  chat:[['zapico','Yo esta la bajo en autobús. Mañana. Por la carretera. Con cinturón.'],['murcia','¡Ana! Que me dicen que estás en una pista negra. ¿Hay cobertura? ¿Y lo mío?'],['elena','Te lo apunto en la mano, en la otra mano y en el casco: ¡despacito!'],['copi','Si ves a un pistero con una camilla-trineo, saluda, pero no te subas. Todavía.'],['tamara','Esta pista se parece a mi archivo: empinada, fría y llena de sorpresas.']],
  photo:['rescate','Aterrizaje forzoso… con los dedos en V'],end:['anita','La pista negra la he bajado esquiando. La de verdad, en camilla-trineo y saludando. Todo cuenta.']},
 {id:'avigliana',t:'Avigliana, a las puertas de Turín',sub:'El lago al atardecer',gates:4,sky:['#ee8d47','#ffdcae'],fog:'#f6c697',ground:'#6f7f4a',lake:true,warm:true,obst:['cone','copies'],
  intro:[['copi','Esta noche, pizza junto al lago. Pero antes, peajes. Las pizzas no se ganan solas.'],['sara','Te traduzco las señales al italiano. Y al klingon, por si nos para la policía klingon.']],
  chat:[['javier','En Italia el café es diminuto. Me he traído doce para compensar.'],['sara','«Attenzione: opositora al volante.» Lo pone en todas las señales, te lo juro.'],['abelardo','¿Turín es la puerta B? ¿O la C? Ya me lo diréis.'],['copi','Huele a pizza desde aquí. Bueno, eso igual soy yo, que tengo hambre.'],['laura','He hecho un gráfico del atardecer. Es naranja. Todo el gráfico.']],
  photo:['lago','Atardecer en el lago desde la furgo'],end:['copi','Puertas abiertas, pizza y lago. Mejor sala de estudio, imposible. Y con wifi del bar de al lado.']},
 {id:'turin',t:'Turín, a paso de muleta',sub:'Soportales y la Mole Antonelliana',gates:4,sky:['#5f9fe0','#e6f0f8'],fog:'#e2e9ef',ground:'#9b8f80',obst:['cone','copies','toaster'],
  intro:[['anita','Rodilla en órbita, muleta en mano… y la furgo sigue rodando. Ventajas de la tecnología espacial.'],['laura','Turín tiene kilómetros de soportales. Kilómetros de sombra para leer anexos. Esto es el paraíso.']],
  chat:[['tamara','He encontrado una pastelería bajo los soportales. No pienso volver al sótano.'],['sara','La Mole Antonelliana. En klingon se dice igual, pero gritando.'],['elena','Te lo apunto en la mano: rodilla en alto, BOE en la otra mano.'],['mariano','¡Alto! Muleta sin acreditación. …Bueno, a usted se la paso.'],['murcia','Ana, ¿Turín está cerca de Bulgaria? Lo pregunto por lo mío.']],
  photo:['soportales','Con bastón y rodillera bajo los soportales'],end:['elena','A paso de muleta y aprobando peajes. Muy orgullosa. Muy, muy orgullosa.']},
 {id:'piamonte',t:'Colinas del Piamonte',sub:'Viñedos y mar de niebla',gates:4,sky:['#7cb0e4','#eef3f6'],fog:'#e8edf1',fogN:25,fogF:170,ground:'#86a05a',obst:['cone','copies','toaster'],
  intro:[['elena','Niebla en el valle. Te lo apunto en la mano: lee cada opción hasta el final.'],['javier','Te he dejado cafés por la carretera. Con tres, tienes un 50/50. Con cuatro, tienes taquicardia.']],
  chat:[['copi','Viñedos a la izquierda, viñedos a la derecha. Y tú pensando en el BOE. Respeto.'],['zapico','Estas colinas me recuerdan a Asturias. Pero con menos lluvia y más vino.'],['laura','Niebla al 80 %. Lo he medido. Con gráfico, claro.'],['violeta','¡¡ANA!! ¿Eso es un picnic? ¿Con mis copias sin grapar?'],['abelardo','Con esta niebla no encuentro ni la puerta A.']],
  photo:['picnic','Picnic con vistas a los Alpes'],end:['anita','Un diez en el supuesto supera estas vistas. Por poco. Muy poquito.']},
 {id:'costa',t:'La costa: Provenza',sub:'Mar, cipreses y anfiteatro romano',gates:4,sky:['#2e7ed6','#d6edff'],fog:'#d6edff',ground:'#c9ad78',sea:true,obst:['cone','copies'],
  intro:[['anita','¡El mar! Y al final de la etapa, un anfiteatro romano. Gladiadores no quedan; opositoras, una.'],['violeta','¿Vacaciones? ¡Quiero el informe ANTES de llegar a Arles! ¡Y grapado!']],
  chat:[['copi','Ventanilla abajo. Huele a sal, a lavanda y a temario.'],['sara','En provenzal te digo «bonjour», que es lo único que me sé. Con acento, eso sí.'],['laura','El anfiteatro tiene más arcos que mi informe anexos. Casi.'],['javier','Café con vistas al mar. Esto es lo que se llama conciliación.'],['tamara','He visto un archivo romano. Ellos también lo trituraban todo, pero con leones.']],
  photo:['arles','Arles: gladiadores ya no quedan; opositoras, una'],end:['elena','Muy bien, Ana. Estoy muy orgullosa. Te lo apunto en la mano para que lo leas cada mañana.']},
 {id:'luces',t:'Luces de regreso',sub:'Gran final bajo los arcos de luz',gates:5,sky:['#060a22','#243070'],fog:'#141a40',ground:'#1f2540',night:true,obst:['cone','toaster'],
  intro:[['javier','Último tramo: cinco peajes y estás en casa. He guardado el mejor café para el final.'],['murcia','¡Acho, Ana! ¿Ya llegas? ¿Y lo mío? ¡Te he guardado zarangollo!']],
  chat:[['elena','Muy orgullosa. Ya lo he dicho, pero lo repito porque es verdad.'],['abelardo','¡Ya veo las luces! ¿Es la puerta B? ¡ES LA PUERTA B! …No, es Navidad.'],['murcia','¡Ana! Que estoy en la plaza con el zarangollo. Se está quedando frío. ¿Y lo mío?'],['mariano','Las luces tienen acreditación. Las he revisado una a una. Las seis mil.'],['tamara','Fin de viaje: el archivo está vacío. La TRITURA-3000 llora en el sótano.']],
  photo:['luces','Fin de ruta… por ahora'],end:['anita','Misión furgo cumplida. Próxima parada: asesora técnica en el exterior. Houston, ¡a por la plaza!']}
];
/* Los compañeros salen a la carretera: cartel, frase y, algunos, una jugada. */
const CAMEO = {
 javier:{sign:'CAFÉ PARA ANA',jacket:'#2f8f83',hair:'#3b2a1f',prop:'cup',act:'cafe',l:['¡Ana! ¡Café al vuelo! ¡Cógelo, que está recién hecho!','¡Te lanzo un cortado! Si fallas, tranquila: llevo cuarenta en el maletero.','¡Café de emergencia! Lo he calentado con el motor de la furgo.']},
 violeta:{sign:'¿Y MIS 40 COPIAS?',jacket:'#b91c1c',hair:'#7a1f1f',prop:'papers',act:'copies',l:['¡¡ANA!! ¡Toma mis cuarenta copias! ¡Esquívalas, pero NO las arrugues!','¡¡ANA!! ¡Fírmame esto! ¡Y esto! ¡Y ESTO! ¡¿Por qué no frenas?!','¡¡ANAAA!! ¡Que el informe era para AYER!']},
 mariano:{sign:'¡ALTO! ACREDITACIÓN',jacket:'#475569',hair:'#1f2937',prop:'stop',cap:true,l:['¡ALTO! ¿Acreditación? …¿Astronauta? Pase. Pero sin tostadoras.','¡Alto ahí! Zona sin tostadoras, sin plantas y sin aterrizajes.','¡Alto! …Nada, que la saludo. Es que me gusta decir «alto».']},
 tamara:{sign:'PASTELES · TRITURA-3000',jacket:'#be185d',hair:'#c9a227',prop:'cake',act:'sello',l:['¡Pastelitos y estrellas para el camino! ¡Cógelas antes de que las triture!','¡Ana! La TRITURA-3000 se ha escapado. Si ves papeles volando… era ella. ¡Crrrsh!','He subido del sótano solo para verte. Hacía tres años que no veía el sol.']},
 zapico:{sign:'ASTURIAS · 8 H DE BUS',jacket:'#15803d',hair:'#222222',prop:'bus',l:['¡Ana! Ocho horas de autobús para verte pasar dos segundos. Ha merecido la pena.','Mi autobús se ha averiado. Otra vez. Cada uno tiene sus logros.','¡Ánimo, Ana! Yo he venido haciendo dedo desde Oviedo. Bueno, desde León.']},
 murcia:{sign:'¿Y LO MÍO?',jacket:'#a16207',hair:'#9ca3af',prop:'phone',act:'ring',l:['¡ACHO, ANA! ¡Para un momento! ¿Y lo mío? ¡LO SUYO, ANA!','¡Ana! Te he traído zarangollo. ¡Frena! …No frena. Bueno, te lo guardo.','¡He venido desde Murcia en persona! Que por teléfono no me lo cogías.']},
 elena:{sign:'¡MUY ORGULLOSA!',jacket:'#7a4fb5',hair:'#5a3a22',prop:'board',l:['¡Te lo he apuntado en la mano! ¡Y en la pancarta! ¡MUY ORGULLOSA!','¡Respira, lee las cuatro opciones y repasa las siglas! …¡Y saluda!','¡Esa es mi Ana! Lo he dicho tan alto que me ha oído Bulgaria.']},
 laura:{sign:'ANEXO 27 BIS',jacket:'#c2410c',hair:'#111111',prop:'folder',l:['¡Ana! ¡Te he traído el anexo 27! Bueno, el 27 bis. Con gráfico de tarta.','¡Saluda, que sales en el informe! Página 340, foto a color.','¡Tengo una carpeta roja solo para tus aciertos! Ya no cierra.']},
 sara:{sign:'QAPLA’!',jacket:'#2563eb',hair:'#d9a066',prop:'flag',l:['¡Qapla’! Es klingon: significa «éxito». O «cuidado con el cono».','¡Te animo en cinco idiomas! ¡Ánimo, courage, coraggio, Mut… y Qapla’!','He traducido tu nombre al klingon. Suena a trueno. Me encanta.']},
 abelardo:{sign:'¿PUERTA B?',jacket:'#0e7490',hair:'#f1c9a5',prop:'case',l:['¡Ana! ¿Esto es la puerta B? ¡Llevo aquí desde el martes!','¿Alguien ha visto la terminal 4? Tengo maleta y pasaporte; me falta el aeropuerto.','¡Ana! Si ves un avión, dile que lo estoy esperando aquí.']}
};
const CAMS = {avila:['mariano','javier','murcia','zapico'],subida:['zapico','sara','tamara','abelardo'],azul:['elena','javier','tamara'],roja:['violeta','laura','sara','javier'],negra:['mariano','murcia','elena','zapico'],
 avigliana:['javier','sara','abelardo','laura'],turin:['tamara','laura','mariano','murcia'],piamonte:['elena','violeta','javier','zapico'],costa:['violeta','sara','laura','abelardo'],luces:['murcia','elena','abelardo','javier','tamara']};
/* Lo que dicen los compañeros durante la etapa (solo juego, nunca contenido de examen). */
const EV = {
 cone:[['copi','¡Cono! Ese era de los buenos, de obra oficial.'],['mariano','¡Alto! Ese cono tenía acreditación. Y nombre: se llamaba Paco.'],['zapico','Tranquila. Mi autobús se lleva tres por viaje.']],
 toaster:[['mariano','¡UNA TOSTADORA! ¡En MI carretera! Prohibido tostar. Prohibido TODO.'],['javier','¿Eso era una tostadora? ¿Alguien ha traído pan?'],['violeta','¡¡ANA!! ¡Esa tostadora era para mi informe!']],
 copies:[['violeta','¡¡ANA!! ¡Mis cuarenta copias! ¡GRAPADAS! ¡Ahora son confeti!'],['laura','Tranquila, Violeta: tengo una copia de las copias. En la carpeta roja.'],['tamara','¿Papeles por el suelo? ¡Al sótano! ¡Crrrsh!']],
 snowman:[['zapico','Pobre muñeco. En Asturias los hacemos más duros, de sidra.'],['elena','Te lo apunto en la mano: a los muñecos de nieve no se les atropella.'],['copi','Le has dejado sin nariz. Le debes una zanahoria.']],
 esquiador:[['mariano','¡Alto! Adelantamiento sin acreditación.'],['anita','¡Perdón, perdón! Prioridad astronauta, que tengo examen.'],['sara','Le he pedido perdón en cinco idiomas. Me ha contestado en uno que no conozco.']],
 red:[['copi','La red naranja no es una portería, Ana.'],['javier','Te has enredado. Como Violeta con la grapadora.']],
 cafe:[['javier','¡Café de Javier! Con leche, sin azúcar, con cariño.'],['javier','Te he escondido cafés por toda la ruta. Y uno en la guantera.'],['tamara','Café y pastelito. El pastelito no cuenta como café. Ni como comida. Es emocional.']],
 jump:[['anita','¡Despegue! Houston, ¡estoy volando!'],['copi','¡Diez del jurado de Murcia!'],['sara','En klingon «aterrizaje» no existe. Ojo al caer.']],
 gate:[['mariano','Peaje a la vista. Prepare la acreditación… y la respuesta.'],['abelardo','¿Eso es la puerta B? Ah, no, es un peaje. ¡Suerte, Ana!'],['laura','Pregunta a la vista. Abro la carpeta roja por si acaso.'],['elena','Pregunta a la vista. Respira y lee las cuatro opciones.']],
 gateS:[['copi','¡Control a la vista! Frena en cuña.'],['mariano','¡Alto! Control de forfait… y de normativa.'],['elena','Control a la vista. Respira, que en la nieve se piensa mejor.']],
 low:[['copi','Ana, la aguja de la gasolina está haciendo cosas raras. ¡Coge cafés!'],['zapico','Con esa gasolina, mi autobús ya habría parado a merendar.']],
 lowS:[['elena','Te veo flojita. Te lo apunto en la mano: «coger cafés».'],['javier','¡Energía bajo mínimos! Hay cafés por la pista, de los cargaditos.']],
 right:[['laura','Anotado en el informe. Anexo siete: «La barrera subió sola de la emoción».'],['sara','¡Correcta! La barrera ha dado las gracias en cinco idiomas.'],['javier','¡Eso es! Brindo con café. Con el séptimo de hoy.'],['tamara','Esa no baja al sótano. La TRITURA-3000 se queda sin merienda.']],
 wrong:[['violeta','¡¡ANA!! ¿Eso dónde lo pone? ¿En el horóscopo?'],['tamara','Esa baja al sótano. ¡Crrrsh! …Es broma. De momento.'],['zapico','Tranquila. Yo una vez cogí el autobús de Oviedo y aparecí en Lugo.'],['abelardo','Yo también me he perdido. ¿Era la puerta B?']],
 streak:[['javier','¡Racha! Voy poniendo la cafetera grande.'],['elena','¡Otra más! Muy orgullosa. Muy, muy orgullosa.'],['murcia','¡Acho, Ana, que estás que lo rompes! ¿Y lo mío?']]
};
const OBM = {cone:'¡Cono!',toaster:'¡Una tostadora! Mariano la prohibió',snowman:'¡Pobre muñeco de nieve!',copies:'¡Las 40 copias de Violeta!',esquiador:'¡Choque con un esquiador!',red:'¡Enredada en la red!'};
const SCEN = {
 avila:{L:['encina','encina','roca'],R:['encina','roca','roca']},
 subida:{L:['abeto','abeto','monticulo','pilona'],R:['abeto','abeto','monticulo']},
 azul:{L:['abeto','abeto','esqdec','monticulo'],R:['abeto','esqdec','chalet','abeto'],marks:1,lift:1},
 roja:{L:['abeto','esqdec','abeto','redd'],R:['abeto','esqdec','monticulo','redd'],marks:1,lift:1},
 negra:{L:['abeto','roca','abeto','redd'],R:['abeto','roca','esqdec','redd'],marks:1,lift:1},
 avigliana:{L:['alamo','farola','alamo'],R:['barca'],gapR:28},
 turin:{L:['portico'],R:['portico'],stepL:12.4,stepR:12.4},
 piamonte:{L:['vina','colina','cascina','vina'],R:['vina','colina','vina']},
 costa:{L:['cipres','platano','cipres'],R:['barca'],gapR:34},
 luces:{L:['farola','arbolnav'],R:['farola','arbolnav'],arcs:true}
};
const XR = {colina:[42,90],vina:[12,24],cascina:[18,40],pilona:[10,15],barca:[22,70],monticulo:[9,30],esqdec:[10,24],chalet:[16,30],redd:[9,9.6],portico:[9.4,9.4]};

/* ---------- estilos y estructura ---------- */
if (!document.getElementById('avcss')) {
 const st = document.createElement('style'); st.id = 'avcss';
 st.textContent = `.avw{position:relative;height:min(82vh,74vw);min-height:460px;max-height:860px;border-radius:18px;overflow:hidden;background:#0d1530;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}
.avw canvas{display:block;width:100%;height:100%}
.av-hud{position:absolute;top:10px;left:10px;right:10px;display:flex;gap:6px;flex-wrap:wrap;pointer-events:none;transition:opacity .3s}
.avw.idle .av-hud,.avw.idle .av-pad{opacity:0;pointer-events:none}
.avw.idle .av-pad button,.avw.idle .av-bt{pointer-events:none}
.av-chip{background:rgb(8 12 28/.68);border-radius:12px;padding:6px 10px;font-weight:700;font-size:14px;display:flex;gap:6px;align-items:center;min-height:36px}
.av-chip.st{flex:1 1 240px}
.av-prog{position:relative;flex:1;height:8px;border-radius:4px;background:rgb(255 255 255/.22);min-width:60px}
.av-prog>span{position:absolute;top:0;bottom:0;left:0;background:#ffd34d;border-radius:4px}
.av-prog i{position:absolute;top:-3px;width:4px;height:14px;background:#fff;border-radius:2px;transform:translateX(-50%)}
.av-fuel{width:84px;height:9px;border-radius:5px;background:rgb(255 255 255/.22);overflow:hidden}
.av-fuel span{display:block;height:100%;background:#4ade80}
.av-bt{pointer-events:auto;display:flex;gap:4px;padding:3px}
.av-bt button{width:40px;height:36px;border:0;border-radius:10px;background:rgb(255 255 255/.16);color:#fff;font-size:17px}
.av-pad{position:absolute;bottom:14px;left:14px;right:14px;display:flex;justify-content:space-between;pointer-events:none}
.av-pad button{pointer-events:auto;width:66px;height:66px;border-radius:50%;border:2px solid rgb(255 255 255/.55);background:rgb(8 12 28/.5);color:#fff;font-size:26px}
.av-ov{position:absolute;inset:0;display:grid;place-items:center;padding:16px;background:rgb(6 10 25/.42);overflow:auto}
.av-ov.clear{background:none;pointer-events:none}
.av-card{background:#fffaf0;color:#24161d;border-radius:20px;padding:18px 22px;width:min(100%,760px);max-height:100%;overflow:auto;box-shadow:0 20px 60px rgb(0 0 0/.45)}
.av-card h2{margin:0 0 4px;font-size:clamp(24px,4vw,34px);line-height:1.05;font-stretch:85%;color:#4f0f20}
.av-card p{margin:6px 0}
.av-sub{color:#6b5560}
.av-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.av-btn{border:0;border-radius:12px;padding:12px 18px;min-height:46px;font-weight:800;background:#4f0f20;color:#fff;font-size:16px}
.av-btn.alt{background:#efe4d0;color:#3a2229}
.av-btn:disabled{opacity:.45;cursor:default}
.av-btn:focus-visible,.av-opt:focus-visible,.av-st:focus-visible,.av-src button:focus-visible{outline:3px solid #2563eb;outline-offset:2px}
.av-stages{list-style:none;padding:0;margin:12px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}
.av-st{width:100%;text-align:left;border:2px solid #e3d3b5;background:#fff;border-radius:14px;padding:10px 12px;display:grid;gap:2px;color:#24161d;min-height:84px}
.av-st b{font-size:16px}.av-st small{color:#6b5560;font-size:13px}.av-st span{color:#d29a12;font-size:18px;letter-spacing:2px}
.av-st.cur{border-color:#d9aa3f;box-shadow:0 0 0 3px rgb(217 170 63/.35)}
.av-st:disabled{opacity:.55;cursor:default}
.av-src{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-weight:700}
.av-src button{border:2px solid #d9aa3f;background:#fff;border-radius:999px;padding:8px 12px;min-height:40px;color:#3a2229;font-weight:700}
.av-src button[aria-pressed=true]{background:#d9aa3f;color:#2a0a12}
.av-help{font-size:14px;color:#5a4450}
.av-qh{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:13px;color:#6b5560;font-weight:700}
.av-tb{height:6px;border-radius:3px;background:#eadfcb;margin:8px 0;overflow:hidden}.av-tb span{display:block;height:100%;background:#d9aa3f}
.av-qt{font-size:18px;font-weight:700;line-height:1.4}
.av-opts{display:grid;gap:8px}
.av-opt{display:flex;gap:10px;align-items:flex-start;text-align:left;border:2px solid #e3d3b5;background:#fff;border-radius:12px;padding:10px 12px;color:#24161d;font-size:15px;min-height:46px;line-height:1.4}
.av-opt b{flex:none;width:28px;height:28px;border-radius:50%;background:#4f0f20;color:#fff;display:grid;place-items:center;font-size:14px}
.av-opt:hover:not(:disabled){border-color:#d9aa3f}
.av-opt:disabled{cursor:default}
.av-opt.ok{border-color:#1f9d55;background:#e8f8ee}.av-opt.ko{border-color:#d43c3c;background:#fdecec}.av-opt.gone{opacity:.3}
.av-fb{margin-top:10px;padding:10px 12px;border-radius:12px;background:#f6efe2}.av-fb.ok>b{color:#1f7a45}.av-fb.ko>b{color:#b42318}
.av-count{font-size:min(28vw,180px);font-weight:900;color:#fff;text-shadow:0 6px 30px rgb(0 0 0/.5);animation:avc .7s ease-out}
@keyframes avc{from{transform:scale(1.8);opacity:0}}
.av-pop{position:absolute;left:50%;top:24%;transform:translateX(-50%);font-weight:900;font-size:22px;color:#fff;text-shadow:0 2px 10px rgb(0 0 0/.7);animation:avp 1.1s ease-out forwards;pointer-events:none;white-space:nowrap}
.av-pop.bad{color:#ffc0c0}
@keyframes avp{to{transform:translate(-50%,-60px);opacity:0}}
.av-post{margin:10px 0;background:#fff;padding:8px 8px 4px;border-radius:6px;box-shadow:0 6px 18px rgb(0 0 0/.2);transform:rotate(-1.5deg)}
.av-post img{width:100%;max-height:280px;object-fit:cover;border-radius:3px;display:block}
.av-post figcaption{font-size:14px;color:#5a4450;padding:6px 2px;font-style:italic}
.av-stars{font-size:30px;color:#d29a12;letter-spacing:4px;margin:0}

.av-radio{position:absolute;left:92px;right:92px;bottom:16px;display:flex;justify-content:center;pointer-events:none}
.av-radio>div{display:flex;gap:8px;align-items:center;background:rgb(255 250 240/.95);color:#24161d;border-radius:16px;padding:7px 12px 7px 7px;box-shadow:0 8px 24px rgb(0 0 0/.35);max-width:560px;animation:avr .35s ease-out}
.av-radio .ra{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:20px;background:var(--a);box-shadow:0 0 0 3px #fff}
.av-radio p{margin:0;font-size:14px;line-height:1.3}.av-radio b{display:block;font-size:12px;color:var(--a)}
@keyframes avr{from{transform:translateY(14px) scale(.96);opacity:0}}
.av-b3{position:absolute;left:0;top:0;transform:translate(-50%,-100%);background:#fffaf0;color:#24161d;border-radius:14px;padding:7px 11px;width:max-content;max-width:min(250px,60%);font-size:14px;line-height:1.3;box-shadow:0 8px 22px rgb(0 0 0/.35);pointer-events:none;border:2px solid var(--a);animation:avb .3s ease-out}
.av-b3::after{content:'';position:absolute;left:50%;bottom:-9px;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:var(--a)}
.av-b3 b{display:block;font-size:12px;color:var(--a)}
@keyframes avb{from{opacity:0;margin-top:10px}}
.av-card .say p{background:#ffffff;border-color:#e3d3b5;color:#24161d}.av-card .say p b{color:#6b5560}
.av-card .say .av{background:color-mix(in srgb,var(--a) 22%,#ffffff)}
.av-mode{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-weight:700;margin-top:8px}
.av-mode button{border:2px solid #4f0f20;background:#fff;border-radius:12px;padding:8px 12px;min-height:44px;color:#3a2229;font-weight:700;text-align:left}
.av-mode button small{display:block;font-weight:500;color:#6b5560}
.av-mode button[aria-pressed=true]{background:#4f0f20;color:#fff}.av-mode button[aria-pressed=true] small{color:#f3dfc4}
.av-info{margin-top:10px;padding:10px 12px;border-radius:12px;background:#eef4ff;border:1px solid #c9d8f5;font-size:14px}
.av-info h3{margin:6px 0 2px;font-size:15px;color:#1f3b73}.av-info ul{margin:4px 0;padding-left:18px}.av-info a{color:#1d4ed8}
.av-why{margin-top:8px;padding:8px 10px;border-radius:10px;background:#fff;border:1px dashed #d9aa3f;font-size:14px}
.av-learn .av-opt:disabled{cursor:pointer}
.av-tag{display:inline-block;background:#e8f1ff;color:#1f3b73;border-radius:999px;padding:2px 8px;font-size:12px}
@media(max-width:600px){.av-radio{left:78px;right:78px;bottom:12px}.av-radio p{font-size:12px}.av-radio .ra{width:30px;height:30px;font-size:16px}}
@media(max-width:600px){.avw{height:80vh;min-height:520px;border-radius:12px}.av-chip{font-size:12px;padding:4px 8px;min-height:30px}.av-fuel{width:56px}.av-qt{font-size:16px}.av-card{padding:14px}.av-pad button{width:58px;height:58px}}
@media(prefers-reduced-motion:reduce){.av-count,.av-pop,.av-radio>div,.av-b3{animation:none}}
@media(max-width:600px){.av-b3{font-size:12px;padding:5px 8px;max-width:62%}}`;
 document.head.appendChild(st);
}
root.innerHTML = `<div class="avw idle"><canvas aria-label="Carretera en 3D con la furgo"></canvas>
<div class="av-hud">
 <div class="av-chip st"><span id="avSt"></span><span class="av-prog"><span id="avPr"></span><span id="avMk"></span></span></div>
 <div class="av-chip" id="avFuC" title="Gasolina"><span id="avFuI">⛽</span> <span class="av-fuel"><span id="avFu"></span></span></div>
 <div class="av-chip" title="Cafés">☕ <b id="avCa">0</b></div>
 <div class="av-chip" title="Sellos">⭐ <b id="avSe">0</b></div>
 <div class="av-chip" title="Aciertos">✅ <b id="avOk">0</b></div>
 <div class="av-chip av-bt"><button id="avPause" aria-label="Pausa">⏸</button><button id="avSnd" aria-label="Sonido">🔊</button></div>
</div>
<div class="av-radio" aria-live="polite" hidden></div>
<div class="av-pad"><button id="avL" aria-label="Carril izquierdo">◀</button><button id="avR" aria-label="Carril derecho">▶</button></div>
<div class="av-ov" hidden></div></div>`;
const wrap = root.querySelector('.avw'), cv = wrap.querySelector('canvas'), ovEl = wrap.querySelector('.av-ov'), radioEl = wrap.querySelector('.av-radio');
const $ = s => wrap.querySelector(s);

/* ---------- motor ---------- */
let R;
try { R = new T.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'}) } catch (e) { root.innerHTML = ''; throw new Error('webgl') }
R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .1, 650);
cam.position.set(0, 4.3, 9);
const hemi = new T.HemisphereLight(0xffffff, 0x7a6a48, .9), sun = new T.DirectionalLight(0xffffff, .7);
sun.position.set(-8, 14, 6); scene.add(hemi, sun);
const headL = new T.PointLight(0xfff0c0, 0, 45); headL.position.set(0, 2.2, -9); scene.add(headL);
let CY = 4.3, CZ = 9;
function size() { const w = wrap.clientWidth || 800, h = wrap.clientHeight || 480, a = w / h; R.setSize(w, h, false); cam.aspect = a; CZ = a < 1 ? 9 + (1 - a) * 8 : 9; CY = a < 1 ? 4.3 + (1 - a) * 3 : 4.3; cam.position.z = CZ; cam.updateProjectionMatrix() }
const ro = new ResizeObserver(size); ro.observe(wrap); size();

const GEO = {box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(.5,.5,1,14),cone:new T.ConeGeometry(.5,1,12),pyr:new T.ConeGeometry(.5,1,4),
 sph:new T.SphereGeometry(.5,14,10),ico:new T.IcosahedronGeometry(.5,0),tor:new T.TorusGeometry(.22,.07,6,12),arc:new T.TorusGeometry(6.3,.1,6,32,Math.PI)};
const MC = {};
const Lm = c => MC['l' + c] || (MC['l' + c] = new T.MeshLambertMaterial({color: c}));
const Bm = (c, fog = true) => MC['b' + c + fog] || (MC['b' + c + fog] = new T.MeshBasicMaterial({color: c, fog}));
function mk(g, m, s, p, par) { const o = new T.Mesh(GEO[g], typeof m === 'string' ? Lm(m) : m); o.scale.set(s[0], s[1], s[2]); o.position.set(p[0], p[1], p[2]); if (par) par.add(o); return o }
function cnv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return new T.CanvasTexture(c) }
const skyTex = (a, b) => cnv(2, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h) });
const aniso = Math.min(8, R.capabilities.getMaxAnisotropy ? R.capabilities.getMaxAnisotropy() : 1);
function roadTex(night) {
 const t = cnv(256, 256, x => {
  x.fillStyle = night ? '#2a2e3b' : '#505358'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${Math.random() * .08})`; x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2) }
  x.fillStyle = night ? '#ffe9a8' : '#f3efe3'; x.fillRect(8, 0, 7, 256); x.fillRect(241, 0, 7, 256);
  [256 / 3, 512 / 3].forEach(p => x.fillRect(p - 3, 0, 6, 120));
 });
 t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 40); t.anisotropy = aniso; return t;
}
function snowTex() {
 const t = cnv(256, 256, x => {
  x.fillStyle = '#f4f8fc'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 64; i++) { x.fillStyle = i % 2 ? 'rgba(150,175,205,.10)' : 'rgba(255,255,255,.5)'; x.fillRect(i * 4, 0, 2, 256) }
  for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(170,190,215,${Math.random() * .25})`; x.fillRect(Math.random() * 256, Math.random() * 256, 3, 1) }
 });
 t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 40); t.anisotropy = aniso; return t;
}
const stripe = cnv(64, 8, x => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#d62828'; x.fillRect(i * 8, 0, 8, 8) } });
stripe.wrapS = T.RepeatWrapping; stripe.repeat.set(6, 1);
const stripeM = new T.MeshLambertMaterial({map: stripe});
function signTex(txt, bg, fg) {
 return cnv(512, 96, (x, w, h) => {
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  let f = 46; do { x.font = `800 ${f}px Archivo, system-ui, sans-serif`; f -= 2 } while (x.measureText(txt).width > w - 30 && f > 16);
  x.fillText(txt, w / 2, h / 2 + 2);
 });
}
const archTex = cnv(512, 128, (x, w, h) => {
 x.fillStyle = '#e6d6ae'; x.fillRect(0, 0, w, h); x.fillStyle = '#5b4a33';
 for (let i = 0; i < 8; i++) { const c = i * 64 + 32; x.beginPath(); x.moveTo(c - 20, h - 8); x.lineTo(c - 20, 50); x.arc(c, 50, 20, Math.PI, 0); x.lineTo(c + 20, h - 8); x.closePath(); x.fill() }
 x.fillStyle = '#cdbb90'; x.fillRect(0, 0, w, 10);
});
archTex.wrapS = T.RepeatWrapping; archTex.repeat.set(5, 1);

const ground = new T.Mesh(new T.PlaneGeometry(1400, 1400), new T.MeshLambertMaterial({color: '#c9a96b'}));
ground.rotation.x = -Math.PI / 2; ground.position.z = -400; scene.add(ground);
let roadT = roadTex(false);
const roadM = new T.MeshLambertMaterial({map: roadT});
const road = new T.Mesh(new T.PlaneGeometry(10, 400), roadM);
road.rotation.x = -Math.PI / 2; road.position.set(0, .02, -170); scene.add(road);
const water = new T.Mesh(new T.PlaneGeometry(600, 1400), new T.MeshLambertMaterial({color: '#3d6f9e'}));
water.rotation.x = -Math.PI / 2; water.position.set(314, .04, -400); scene.add(water);

const SN = 700, snG = new T.BufferGeometry(), snP = new Float32Array(SN * 3);
for (let i = 0; i < SN; i++) { snP[i * 3] = (Math.random() - .5) * 80; snP[i * 3 + 1] = Math.random() * 30; snP[i * 3 + 2] = 10 - Math.random() * 130 }
snG.setAttribute('position', new T.BufferAttribute(snP, 3));
const snow = new T.Points(snG, new T.PointsMaterial({color: 0xffffff, size: .25})); scene.add(snow);
const stG = new T.BufferGeometry(), stP = new Float32Array(600 * 3);
for (let i = 0; i < 600; i++) { const a = Math.random() * Math.PI * 2, e = .12 + Math.random() * 1.3, r = 480; stP.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r - 120], i * 3) }
stG.setAttribute('position', new T.BufferAttribute(stP, 3));
const stars = new T.Points(stG, new T.PointsMaterial({color: 0xffffff, size: 2, sizeAttenuation: false, fog: false})); scene.add(stars);

/* ---------- la furgo ---------- */
const van = new T.Group();
(() => {
 const W = '#f4f5f2', D = '#2a3442', K = '#1d1f22';
 mk('box', W, [2.1, 2.3, 4.5], [0, 1.6, .4], van);
 mk('box', W, [2.1, 1.2, 1.1], [0, 1.0, -2.35], van);
 mk('box', D, [1.9, .9, .06], [0, 2.15, -1.86], van);
 mk('box', K, [2.2, .35, .22], [0, .55, -2.95], van);
 mk('box', '#2b2e33', [1.3, .32, .06], [0, 1.05, -2.92], van);
 for (const s of [-1, 1]) {
  mk('box', Bm('#fff6cc'), [.45, .18, .06], [s * .72, 1.28, -2.92], van);
  mk('box', D, [.06, .62, .9], [s * 1.06, 2.05, -1.3], van);
  mk('box', Bm('#d9271f'), [.2, .55, .05], [s * .95, 1.25, 2.66], van);
  mk('box', '#6b4a2e', [.06, .1, 4.4], [s * 1.06, .95, .4], van);
 }
 mk('box', D, [.06, .5, .95], [1.07, 2.1, .7], van);
 mk('box', K, [2.2, .35, .22], [0, .55, 2.72], van);
 mk('box', '#ffffff', [.72, .2, .04], [0, .8, 2.66], van);
 mk('box', '#1f4fb5', [.12, .2, .05], [-.31, .8, 2.68], van);
 mk('box', '#c9ccd0', [.03, 2.1, .03], [0, 1.6, 2.66], van);
 mk('box', '#1c2d4f', [1.7, .08, 1.7], [0, 2.8, .7], van);
 mk('box', '#dfe2e6', [.55, .16, .55], [0, 2.82, -.9], van);
 mk('cyl', '#222', [.04, .7, .04], [.75, 3.1, -1.4], van);
 for (const [x, z] of [[-1.03, -1.95], [1.03, -1.95], [-1.03, 1.75], [1.03, 1.75]]) {
  const w = mk('cyl', '#151515', [.86, .34, .86], [x, .43, z], van); w.rotation.z = Math.PI / 2;
  const h = mk('cyl', '#9aa0a8', [.42, .36, .42], [x, .43, z], van); h.rotation.z = Math.PI / 2;
 }
})();
scene.add(van);

/* ---------- Anita esquiando y el copiloto en snow ---------- */
function person(o) {
 const g = new T.Group(), body = new T.Group(); g.add(body);
 if (o.board) { const b = mk('box', '#f97316', [.55, .07, 1.9], [0, .05, 0], g); mk('box', '#1d1f22', [.3, .18, .32], [0, .16, -.45], g); mk('box', '#1d1f22', [.3, .18, .32], [0, .16, .45], g); body.rotation.y = Math.PI / 2 }
 else for (const s of [-1, 1]) { mk('box', '#1d1f22', [.16, .05, 2.3], [s * .24, .04, -.1], g); mk('box', '#f97316', [.16, .06, .3], [s * .24, .08, -1.18], g); mk('box', '#2b2f36', [.26, .3, .42], [s * .24, .2, 0], g) }
 for (const s of [-1, 1]) { const l = mk('box', o.pants, [.24, .78, .28], [s * .22, .62, -.08], body); l.rotation.x = -.35; mk('box', o.pants, [.26, .5, .3], [s * .22, 1.12, .08], body) }
 const tor = new T.Group(); tor.position.set(0, 1.35, 0); tor.rotation.x = -.38; body.add(tor);
 mk('box', o.jacket, [.78, .82, .46], [0, .4, 0], tor);
 mk('box', o.trim, [.8, .1, .48], [0, .05, 0], tor);
 mk('sph', '#f1c9a5', [.42, .44, .42], [0, 1.02, -.04], tor);
 mk('sph', o.helmet, [.5, .42, .52], [0, 1.12, 0], tor);
 mk('box', o.goggles, [.44, .14, .1], [0, 1.03, -.24], tor);
 mk('box', o.goggles, [.5, .05, .5], [0, 1.03, 0], tor);
 for (const s of [-1, 1]) {
  const arm = new T.Group(); arm.position.set(s * .46, .7, 0); arm.rotation.x = .7; arm.rotation.z = s * .25; tor.add(arm);
  mk('box', o.jacket, [.2, .66, .22], [0, -.3, 0], arm); mk('box', '#1d1f22', [.2, .16, .2], [0, -.68, 0], arm);
  if (!o.board) { const p = mk('cyl', '#9aa0a8', [.05, 1.5, .05], [0, -.9, .45], arm); p.rotation.x = 1.1 }
 }
 g.userData.body = body; g.scale.setScalar(o.k || 1.25); return g;
}
function crew(w, side) {
 const c = CAMEO[w], g = new T.Group(), body = new T.Group(); g.add(body);
 for (const s of [-1, 1]) { mk('box', '#2b2f36', [.3, .95, .32], [s * .2, .48, 0], body); mk('box', '#1d1f22', [.32, .14, .46], [s * .2, .07, .06], body) }
 mk('box', c.jacket, [.86, 1, .5], [0, 1.45, 0], body);
 mk('sph', '#f1c9a5', [.6, .64, .6], [0, 2.25, 0], body);
 mk('sph', c.hair, [.64, .44, .64], [0, 2.43, -.05], body);
 for (const s of [-1, 1]) mk('sph', '#1d1f22', [.08, .08, .05], [s * .12, 2.3, .29], body);
 mk('box', '#b5534a', [.18, .05, .04], [0, 2.1, .3], body);
 if (c.cap) { mk('cyl', '#1f2a44', [.68, .18, .68], [0, 2.55, 0], body); mk('box', '#1f2a44', [.5, .05, .3], [0, 2.48, .35], body) }
 if (w === 'abelardo') for (const s of [-1, 1]) mk('tor', '#111111', [.4, .4, .4], [s * .13, 2.3, .3], body);
 const armL = new T.Group(), armR = new T.Group(); armL.position.set(-.52, 1.85, 0); armR.position.set(.52, 1.85, 0); body.add(armL, armR);
 mk('box', c.jacket, [.22, .8, .24], [0, -.36, 0], armL); mk('box', c.jacket, [.22, .8, .24], [0, -.36, 0], armR);
 armL.rotation.z = -2.6; armR.rotation.z = 2.6;
 const sg = new T.Group(); sg.position.set(0, 3.25, .05); body.add(sg);
 for (const s of [-1, 1]) mk('box', '#8b6a4a', [.07, 1.1, .07], [s * .62, -.5, 0], sg);
 const tex = signTex(c.sign, '#fffaf0', c.jacket), geo = new T.PlaneGeometry(2.4, .46), mat = new T.MeshBasicMaterial({map: tex, side: T.DoubleSide});
 const pl = new T.Mesh(geo, mat); pl.position.y = .1; sg.add(pl); mk('box', c.jacket, [2.5, .56, .04], [0, .1, -.04], sg);
 const P2 = {cup() { mk('cyl', '#ffffff', [.5, .6, .5], [1.3, .9, .3], g); mk('cyl', '#5a3a22', [.44, .04, .44], [1.3, 1.21, .3], g) },
  papers() { for (let i = 0; i < 6; i++) mk('box', '#fbfbf7', [.9, .1, 1.1], [1.3, .05 + i * .11, .3], g) },
  stop() { const st = mk('cyl', '#d62828', [1.1, .08, 1.1], [1.4, 2.4, 0], g); st.rotation.x = Math.PI / 2; mk('box', '#9aa0a8', [.08, 2.4, .08], [1.4, 1.2, -.06], g) },
  cake() { mk('cyl', '#f9d7e3', [1, .5, 1], [1.4, .25, .3], g); mk('cyl', '#be185d', [1.02, .12, 1.02], [1.4, .52, .3], g); mk('box', '#8b9099', [.9, 1.1, .7], [-1.4, .55, .2], g); mk('box', '#111111', [.6, .05, .2], [-1.4, 1.1, .2], g) },
  bus() { mk('box', '#15803d', [1.8, 1.6, 4.2], [-2.2, .9, -.6], g); mk('box', '#bfe3ff', [1.84, .5, 3.4], [-2.2, 1.3, -.6], g) },
  phone() { mk('box', '#111111', [.2, .38, .08], [.6, 2.25, .1], g); mk('sph', '#f6e05e', [.35, .35, .35], [1.3, .2, .4], g) },
  board() { mk('box', '#f5f5f4', [.8, 1, .06], [1.3, 1.1, .3], g) },
  folder() { mk('box', '#c0392b', [1, .8, .2], [1.3, .5, .3], g) },
  flag() { mk('box', '#8b6a4a', [.06, 2.6, .06], [1.3, 1.3, 0], g); mk('box', '#2563eb', [1, .6, .04], [1.8, 2.3, 0], g) },
  case() { mk('box', '#7c2d12', [.7, .9, .35], [1.2, .45, .3], g); mk('box', '#1d1f22', [.3, .1, .1], [1.2, .95, .3], g) }};
 P2[c.prop]();
 g.rotation.y = side < 0 ? .5 : -.5; g.scale.setScalar(2.1);
 g.userData = {tex, geo, mat, body, armL, armR, sg}; return g;
}
const skier = person({jacket: '#cfe9df', trim: '#8fbfae', pants: '#3f4a2b', helmet: '#141414', goggles: '#ff8a1f'});
const cop = person({jacket: '#2a3442', trim: '#d9aa3f', pants: '#1f2937', helmet: '#c0392b', goggles: '#4dd2ff', board: true});
scene.add(skier, cop); skier.visible = cop.visible = false;
let P = van;
const SPN = 90, spG = new T.BufferGeometry(), spA = new Float32Array(SPN * 3), spV = [];
for (let i = 0; i < SPN; i++) { spA[i * 3 + 1] = -5; spV.push({x: 0, y: 0, z: 0, t: 9}) }
spG.setAttribute('position', new T.BufferAttribute(spA, 3));
const spray = new T.Points(spG, new T.PointsMaterial({color: 0xffffff, size: .22})); scene.add(spray); spray.visible = false;
let spI = 0;

/* ---------- objetos de la carretera ---------- */
const BUILD = {
 cafe() { const g = new T.Group(); mk('cyl', '#ffffff', [.8, .9, .8], [0, 0, 0], g); mk('cyl', '#5a3a22', [.7, .05, .7], [0, .46, 0], g); const h = new T.Mesh(GEO.tor, Lm('#ffffff')); h.position.x = .45; g.add(h); mk('cyl', '#d9aa3f', [.84, .18, .84], [0, -.2, 0], g); return g },
 sello() { const g = new T.Group(); const c = mk('cyl', '#f0c541', [1.1, .14, 1.1], [0, 0, 0], g); c.rotation.x = Math.PI / 2; const s = mk('cyl', '#c99a1f', [.7, .16, .7], [0, 0, 0], g); s.rotation.x = Math.PI / 2; return g },
 cone() { const g = new T.Group(); mk('cone', '#f26b1d', [.95, 1.5, .95], [0, .78, 0], g); mk('cyl', '#ffffff', [.6, .22, .6], [0, .88, 0], g); mk('box', '#f26b1d', [1.2, .1, 1.2], [0, .05, 0], g); return g },
 toaster() { const g = new T.Group(); mk('box', '#c9ced6', [1.5, 1, 1], [0, .5, 0], g); for (const s of [-1, 1]) { mk('box', '#2b2f36', [.26, .06, .7], [s * .3, 1.01, 0], g); mk('box', '#d9a35b', [.2, .5, .6], [s * .3, 1.18 + s * .04, 0], g) } mk('box', '#1d1f22', [.12, .3, .12], [.8, .6, 0], g); return g },
 snowman() { const g = new T.Group(); mk('sph', '#ffffff', [1.5, 1.5, 1.5], [0, .75, 0], g); mk('sph', '#ffffff', [1.05, 1.05, 1.05], [0, 1.85, 0], g); mk('sph', '#ffffff', [.75, .75, .75], [0, 2.65, 0], g); const n = mk('cone', '#f28c28', [.14, .5, .14], [0, 2.65, .45], g); n.rotation.x = Math.PI / 2; for (const s of [-1, 1]) mk('sph', '#111111', [.1, .1, .1], [s * .15, 2.78, .33], g); mk('cyl', '#c0392b', [.82, .16, .82], [0, 2.25, 0], g); return g },
 esquiador() { const g = new T.Group(), c = pick(['#e11d48', '#7c3aed', '#0ea5e9', '#f59e0b']); const b = mk('box', c, [.8, .5, 1.6], [0, .35, 0], g); b.rotation.y = .4; mk('sph', '#f1c9a5', [.42, .42, .42], [.3, .45, -.95], g); mk('sph', c, [.46, .3, .46], [.3, .62, -.95], g); for (const s of [-1, 1]) { const k = mk('box', '#1d1f22', [.14, .05, 2.2], [0, .06, .2], g); k.rotation.y = s * .55 } const p = mk('cyl', '#9aa0a8', [.05, 1.5, .05], [-.7, .1, .3], g); p.rotation.z = 1.4; return g },
 red() { const g = new T.Group(); for (const x of [-1.1, 1.1]) mk('cyl', '#2b2f36', [.08, 1.6, .08], [x, .8, 0], g); mk('box', '#ff7a1a', [2.3, 1.1, .05], [0, .9, 0], g); return g },
 bache() { const g = new T.Group(); mk('sph', '#ffffff', [2.4, .9, 2.6], [0, 0, 0], g); mk('sph', '#dbe7f3', [2.5, .5, 2.7], [0, -.1, 0], g); return g },
 rampa() { const g = new T.Group(); const r = mk('box', '#ffffff', [2.4, .3, 3.2], [0, .45, 0], g); r.rotation.x = -.3; mk('box', '#ff7a1a', [2.5, .12, .14], [0, .92, -1.52], g); mk('box', '#dbe7f3', [2.4, .5, .3], [0, .25, -1.45], g); return g },
 copies() { const g = new T.Group(); for (let i = 0; i < 9; i++) { const p = mk('box', '#fbfbf7', [1.3, .13, 1.7], [(Math.random() - .5) * .15, .07 + i * .14, (Math.random() - .5) * .15], g); p.rotation.y = (Math.random() - .5) * .3 } mk('box', '#c0392b', [1.34, .15, .25], [0, .6, 0], g); return g }
};
const DEC = {
 encina() { const g = new T.Group(); mk('cyl', '#5b4330', [.4, 1.6, .4], [0, .8, 0], g); mk('sph', pick(['#3f5a2a', '#4a6430', '#38522a']), [3.4, 2, 3.4], [0, 2.4, 0], g); return g },
 roca() { const r = 1 + Math.random() * 2.2; return mk('ico', pick(['#9a958c', '#a8a196', '#8d887f']), [r * 1.4, r, r * 1.2], [0, r * .35, 0]) },
 abeto() { const g = new T.Group(), h = 4 + Math.random() * 3; mk('cyl', '#4a3526', [.3, 1, .3], [0, .5, 0], g); mk('cone', '#1f4d3a', [h * .5, h, h * .5], [0, .7 + h / 2, 0], g); mk('cone', '#ffffff', [h * .22, h * .35, h * .22], [0, .7 + h - h * .175, 0], g); return g },
 monticulo() { return mk('sph', '#ffffff', [4 + Math.random() * 4, 1.2, 4], [0, 0, 0]) },
 pilona() { const g = new T.Group(); mk('box', '#8b9099', [.4, 9, .4], [0, 4.5, 0], g); mk('box', '#8b9099', [3, .25, .25], [0, 9, 0], g); return g },
 alamo() { const g = new T.Group(); mk('cyl', '#5b4330', [.3, 1.2, .3], [0, .6, 0], g); mk('cone', '#5f7f3a', [1.6, 6.5, 1.6], [0, 4.2, 0], g); return g },
 farola() { const g = new T.Group(); mk('cyl', '#2b2f36', [.18, 5, .18], [0, 2.5, 0], g); mk('box', '#2b2f36', [1.2, .12, .12], [.55, 5, 0], g); mk('sph', Bm('#ffe6a3'), [.45, .3, .45], [1.1, 4.85, 0], g); return g },
 barca() { const g = new T.Group(); mk('box', '#f4f4f4', [1.4, .5, 3.4], [0, .3, 0], g); mk('cyl', '#8a6a4a', [.08, 3, .08], [0, 1.8, 0], g); const v = mk('cone', '#ffffff', [1.4, 2.4, .05], [.55, 2, 0], g); v.rotation.y = Math.PI / 2; return g },
 colina() { const s = 30 + Math.random() * 30; return mk('sph', pick(['#7d9a4f', '#6e8b45', '#8faa5f', '#a39556']), [s, 8 + Math.random() * 8, s * 1.2], [0, 0, 0]) },
 vina() { const g = new T.Group(); for (let i = 0; i < 5; i++) mk('box', i % 2 ? '#5f7b34' : '#6b8a3a', [.5, 1, 9], [i * 1.7 - 3.4, .5, 0], g); return g },
 cascina() { const g = new T.Group(); mk('box', '#e0b77c', [5, 3.4, 4], [0, 1.7, 0], g); const r = mk('pyr', '#a4472c', [7.2, 2, 7.2], [0, 4.4, 0], g); r.rotation.y = Math.PI / 4; return g },
 cipres() { const g = new T.Group(); mk('cone', '#24402c', [1.3, 6.5, 1.3], [0, 3.4, 0], g); return g },
 platano() { const g = new T.Group(); mk('cyl', '#a89880', [.45, 2.4, .45], [0, 1.2, 0], g); mk('sph', '#7f9b48', [4, 3, 4], [0, 3.6, 0], g); return g },
 arbolnav(k = 1) { const g = new T.Group(), cs = ['#ff4d4d', '#4dd2ff', '#ffd34d', '#ffffff', '#b07cff']; mk('cone', '#1f5b3a', [3, 6, 3], [0, 3.2, 0], g); mk('ico', Bm('#ffd34d'), [.7, .7, .7], [0, 6.45, 0], g); for (let i = 0; i < 12; i++) { const a = i * 2.1, y = .7 + i * .43, r = 1.5 * (6.2 - y) / 6 + .06; mk('sph', Bm(cs[i % 5]), [.28, .28, .28], [Math.cos(a) * r, y, Math.sin(a) * r], g) } g.scale.setScalar(k); return g },
 baliza(c) { const g = new T.Group(); mk('cyl', c, [.12, 2, .12], [0, 1, 0], g); mk('cyl', '#ffffff', [.13, .25, .13], [0, 1.6, 0], g); return g },
 esqdec() { const g = new T.Group(), c = pick(['#e11d48', '#7c3aed', '#0ea5e9', '#f59e0b', '#16a34a']); for (const s of [-1, 1]) mk('box', '#1d1f22', [.12, .05, 1.9], [s * .2, .04, 0], g); mk('box', '#374151', [.5, .9, .3], [0, .6, 0], g); mk('box', c, [.62, .75, .4], [0, 1.4, 0], g); mk('sph', c, [.42, .42, .42], [0, 2, 0], g); g.userData.sway = Math.random() * 6; g.scale.setScalar(1.2); return g },
 chalet() { const g = new T.Group(); mk('box', '#8b5a2b', [6, 3.6, 5], [0, 1.8, 0], g); const r = mk('pyr', '#f4f8fc', [8.6, 2.6, 7.6], [0, 4.9, 0], g); r.rotation.y = Math.PI / 4; mk('box', Bm('#ffd27a'), [1.2, 1, .06], [1.4, 2, 2.53], g); return g },
 redd() { const g = new T.Group(); for (let i = 0; i < 4; i++) mk('cyl', '#2b2f36', [.08, 1.8, .08], [0, .9, i * 3], g); mk('box', '#ff7a1a', [.05, 1.2, 9.2], [0, 1.1, 4.5], g); return g },
 telesilla() {
  const g = new T.Group(), ch = [];
  mk('box', '#8b9099', [.5, 11, .5], [0, 5.5, 0], g); mk('box', '#8b9099', [3.4, .3, .3], [0, 11, 0], g);
  for (const s of [-1, 1]) {
   mk('box', '#2b2f36', [.05, .05, 45], [s * 1.5, 10.8, -22.5], g);
   for (let k = 0; k < 3; k++) { const c = new T.Group(); mk('box', '#2b2f36', [.06, 1.6, .06], [0, -.8, 0], c); mk('box', '#1f3b73', [1.4, .14, .6], [0, -1.6, 0], c); mk('box', '#1f3b73', [1.4, .7, .1], [0, -1.3, .28], c); c.position.set(s * 1.5, 10.8, -k * 15 - Math.random() * 6); c.userData.dir = s; g.add(c); ch.push(c) }
  }
  g.userData.ch = ch; return g;
 },
 portico() {
  const g = new T.Group(), b = pick(['#d79c6a', '#cf8f5e', '#e0b07c']);
  mk('box', b, [2, 11, 12.4], [-1.6, 5.5, 0], g); mk('box', '#a4472c', [3.4, .7, 12.6], [-.3, 11.2, 0], g);
  mk('box', '#b5653f', [3.6, 1.1, 12.4], [.2, 5.3, 0], g);
  for (let i = 0; i < 4; i++) { mk('box', '#c9a27a', [.6, 4.8, .6], [1.6, 2.4, -4.6 + i * 3.1], g); mk('box', Bm('#4b3426'), [.06, 1.4, 1], [-.58, 7.8, -4.6 + i * 3.1], g) }
  return g;
 },
 arco() { const g = new T.Group(); g.add(new T.Mesh(GEO.arc, Bm('#d9b44a'))); const cs = ['#fff3c4', '#ffd34d', '#ffffff']; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; mk('sph', Bm(cs[i % 3]), [.35, .35, .35], [Math.cos(a) * 6.3, Math.sin(a) * 6.3, 0], g) } return g }
};
function makeGate(label, fin, ski) {
 const g = new T.Group();
 if (ski) {
  for (const s of [-1, 1]) { mk('cyl', fin ? '#111111' : '#e11d48', [1.3, 6.2, 1.3], [s * 6.4, 3.1, 0], g); mk('sph', fin ? '#111111' : '#e11d48', [1.3, 1, 1.3], [s * 6.4, 6.2, 0], g) }
  mk('box', fin ? '#111111' : '#1f3b73', [14, 1.3, .5], [0, 5.9, 0], g);
 } else for (const s of [-1, 1]) { mk('box', '#f2f2f2', [2.2, 3.2, 2.6], [s * 6.4, 1.6, 0], g); mk('box', fin ? '#111111' : '#c0392b', [2.8, .35, 3.2], [s * 6.4, 3.4, 0], g); mk('box', '#2a3442', [.05, 1, 1.4], [s * 5.29, 2.1, 0], g); mk('box', '#d9d9d9', [.4, 2.4, .4], [s * 6.4, 4.5, 0], g) }
 if (!ski) mk('box', fin ? '#111111' : '#1f3b73', [15.6, .8, 3], [0, 5.9, 0], g);
 const tex = signTex(label, fin ? '#111111' : '#1f3b73', fin ? '#ffffff' : '#ffd34d');
 const sign = new T.Mesh(new T.PlaneGeometry(9.5, 1.78), new T.MeshBasicMaterial({map: tex})); sign.position.set(0, 5.9, ski ? .3 : 1.52); g.add(sign);
 let piv = null;
 if (!fin) { piv = new T.Group(); piv.position.set(-5.1, 1.2, 0); const arm = new T.Mesh(GEO.box, stripeM); arm.scale.set(10, .24, .24); arm.position.x = 5; piv.add(arm); g.add(piv) }
 g.userData = {tex, piv, geo: sign.geometry, mat: sign.material}; return g;
}

/* ---------- estado ---------- */
let G = null, back = [], FX = [];
function add(m, d, x, kind) { m.position.x = x; scene.add(m); const o = {m, d, x, kind}; G.objs.push(o); m.position.z = -(d - G.dist); return o }
function drop(o) { if (o.el) o.el.remove(); scene.remove(o.m); const u = o.m.userData; if (u && u.tex) { u.tex.dispose(); u.geo.dispose(); u.mat.dispose() } }
function clearWorld() {
 if (G) G.objs.forEach(drop);
 back.forEach(m => scene.remove(m)); back = [];
 FX.forEach(f => { scene.remove(f.p); f.p.geometry.dispose(); f.p.material.dispose() }); FX = [];
}
function backAdd(m) { scene.add(m); back.push(m); return m }
function mountains(n, col, cap, hmin, hmax, zz, sharp) {
 for (let i = 0; i < n; i++) {
  const x = -330 + i * (660 / (n - 1)) + (Math.random() - .5) * 30, h = hmin + Math.random() * (hmax - hmin), w = h * (1.6 + Math.random()), g = new T.Group();
  mk(sharp ? 'pyr' : 'cone', Bm(col, false), [w, h, w], [0, h / 2, 0], g);
  if (cap) mk(sharp ? 'pyr' : 'cone', Bm('#f4f8fc', false), [w * .39, h * .36, w * .39], [0, h - h * .18, 0], g);
  g.position.set(x, 0, zz - Math.random() * 40); backAdd(g);
 }
}
function clouds(n) { for (let i = 0; i < n; i++) backAdd(mk('sph', Bm('#ffffff', false), [40 + Math.random() * 40, 7, 16], [-300 + Math.random() * 600, 60 + Math.random() * 30, -330])) }
function muralla(d0) {
 for (let k = 0; k < 16; k++) {
  const g = new T.Group(), c = '#b9a88e';
  mk('box', c, [1.8, 6, 12.2], [0, 3, 0], g);
  for (let j = 0; j < 5; j++) mk('box', c, [2, 1, 1.2], [0, 6.5, -5 + j * 2.5], g);
  if (k % 2 === 0) { mk('cyl', '#b2a085', [5, 8, 5], [0, 4, 0], g); for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2; mk('box', '#b2a085', [1, 1, 1], [Math.cos(a) * 2.3, 8.5, Math.sin(a) * 2.3], g) } }
  add(g, d0 + k * 12, -17, 'deco');
 }
}
function arena(d, x) {
 const g = new T.Group(), m = new T.MeshLambertMaterial({map: archTex, side: T.DoubleSide});
 const c1 = new T.Mesh(new T.CylinderGeometry(14, 14, 5, 40, 1, true), m); c1.position.y = 2.5;
 const c2 = new T.Mesh(c1.geometry, m); c2.position.y = 7.5; g.add(c1, c2);
 mk('box', '#d8c79e', [5, 17, 5], [-11, 8.5, -6], g);
 add(g, d, x, 'deco');
}
function mole() {
 const g = new T.Group(), c = '#cdbfa6';
 mk('box', Bm(c, false), [22, 30, 22], [0, 15, 0], g); mk('box', Bm('#b9ab92', false), [24, 3, 24], [0, 31, 0], g);
 mk('pyr', Bm('#8f979b', false), [27, 46, 27], [0, 55, 0], g).rotation.y = Math.PI / 4;
 mk('box', Bm(c, false), [6, 8, 6], [0, 80, 0], g); mk('cone', Bm('#8f979b', false), [2.2, 52, 2.2], [0, 110, 0], g);
 g.position.set(-55, 0, -335); backAdd(g);
 for (let i = 0; i < 16; i++) { const h = 14 + Math.random() * 20, w = 14 + Math.random() * 16; backAdd(mk('box', Bm(pick(['#c9b8a0', '#d6c3a5', '#b8a58b', '#cdb497']), false), [w, h, 10], [-250 + i * 33 + Math.random() * 10, h / 2, -300 - Math.random() * 20])) }
}
function setup(i, state) {
 clearWorld();
 const s = STAGES[i], n = s.gates, gates = [];
 if (state !== 'idle') for (let k = 0; k < n; k++) gates.push({d: 150 * (k + 1), passed: false, open: false, m: null});
 G = {i, s, state, dist: 0, speed: 0, base: s.spd || 15 + Math.min(i, 6) * .7, lane: 1, ski: !!s.ski, u: s.ski ? '💪' : '⛽', radioT: 0, chatT: 5, chat: s.chat.slice().sort(() => Math.random() - .5), chatI: 0, said: {}, lowSaid: false, jump: 0, learn: !!api.state().learn, fuel: 100, cafes: 0, sellos: 0, ok: 0, bad: 0, blank: 0, streak: 0, boost: 0, shake: 0,
  objs: [], gates, gateIdx: 0, finish: state === 'idle' ? Infinity : 150 * (n + 1) - 50, nextL: -10, nextR: -10, nextItem: 30, nextArc: 20, nextMark: 0, nextLift: 20, qs: [], cur: null, answered: false, qLeft: 0, used50: false};
 if (scene.background) scene.background.dispose();
 scene.background = skyTex(s.sky[0], s.sky[1]);
 scene.fog = new T.Fog(s.fog, s.fogN || 55, s.fogF || 270);
 ground.material.color.set(s.ground);
 roadT.dispose(); roadT = s.ski ? snowTex() : roadTex(!!s.night); roadM.map = roadT; roadM.needsUpdate = true; road.scale.x = s.ski ? 1.7 : 1;
 water.visible = !!(s.lake || s.sea); water.material.color.set(s.sea ? '#2f86c4' : '#3d6f9e');
 hemi.intensity = s.night ? .38 : .9; hemi.color.set(s.night ? '#8090ff' : s.warm ? '#ffd2a8' : '#ffffff'); sun.intensity = s.night ? .12 : .7;
 headL.intensity = s.night ? 1.5 : 0; snow.visible = !!s.snow; stars.visible = !!s.night;
 van.visible = !s.ski; skier.visible = cop.visible = spray.visible = !!s.ski; P = s.ski ? skier : van;
 for (const m of [van, skier]) { m.position.set(0, 0, 0); m.rotation.set(0, 0, 0) }
 cop.position.set(5.6, 0, -2); cam.position.set(0, CY, CZ);
 $('#avFuI').textContent = G.u; $('#avFuC').title = s.ski ? 'Energía' : 'Gasolina'; radio(null);
 if (s.id === 'avila') { mountains(9, '#8ea3c4', true, 18, 32, -330); clouds(6); muralla(12) }
 if (s.ski) { mountains(12, '#9fb3cc', true, 60, 110, -330, s.id === 'negra'); mountains(10, '#c3d0e0', true, 30, 60, -250); clouds(s.id === 'azul' ? 5 : 3) }
 if (s.id === 'turin') { mountains(10, '#9fb0c8', true, 30, 60, -360); mole(); clouds(4) }
 if (s.id === 'subida') { mountains(12, '#9fb3cc', true, 55, 95, -330); mountains(10, '#b8c7d9', true, 30, 55, -250); clouds(4) }
 if (s.id === 'avigliana') { mountains(10, '#4b5878', true, 35, 70, -330); backAdd(mk('sph', Bm('#ffd27a', false), [44, 44, 44], [70, 26, -340])) }
 if (s.id === 'piamonte') { mountains(14, '#a9b8d0', true, 30, 55, -350); const g = new T.Group(); mk('pyr', Bm('#93a3bf', false), [52, 100, 52], [0, 50, 0], g); mk('pyr', Bm('#f4f8fc', false), [20.5, 36, 20.5], [0, 82, 0], g); g.position.set(-70, 0, -360); backAdd(g) }
 if (s.id === 'costa') clouds(7);
 if (s.id === 'luces') { mountains(9, '#1b2140', false, 20, 40, -330); backAdd(mk('sph', Bm('#fff6d6', false), [18, 18, 18], [-70, 75, -340])) }
 $('#avMk').innerHTML = G.gates.map(g => `<i style="left:${g.d / G.finish * 100}%"></i>`).join('');
 wrap.classList.toggle('idle', state === 'idle');
 spawn(); hudT = 0; hud(1);
}
function nearGate(d) { for (const g of G.gates) if (d > g.d - 34 && d < g.d + 10) return true; return d > G.finish - 30 }
function addDeco(nm, d, x) {
 const m = DEC[nm]();
 if ((nm === 'farola' || nm === 'portico' || nm === 'redd') && x > 0) m.rotation.y = Math.PI;
 else if (nm === 'esqdec') m.rotation.y = Math.PI + (Math.random() - .5) * .8;
 else if (!['vina', 'farola', 'cascina', 'portico', 'redd', 'chalet'].includes(nm)) m.rotation.y = Math.random() * 6.28;
 const o = add(m, d, x, 'deco'); if (nm === 'esqdec') o.sway = true;
}
function spawn() {
 const H = G.dist + 230, sc = SCEN[G.s.id];
 while (G.nextL < H) { const nm = pick(sc.L), r = XR[nm] || [7.5, 28]; addDeco(nm, G.nextL, -(r[0] + Math.random() * (r[1] - r[0])) - (G.ski && !XR[nm] ? 4 : 0)); G.nextL += sc.stepL || 6 + Math.random() * 9 }
 if (sc.R) while (G.nextR < H) { const nm = pick(sc.R), r = XR[nm] || [7.5, 28]; addDeco(nm, G.nextR, r[0] + Math.random() * (r[1] - r[0]) + (G.ski && !XR[nm] ? 4 : 0)); G.nextR += sc.stepR || (sc.gapR ? sc.gapR * (.6 + Math.random() * .8) : 6 + Math.random() * 9) }
 if (sc.marks) while (G.nextMark < H) { for (const x of [-8.7, 8.7]) add(DEC.baliza(G.s.piste), G.nextMark, x, 'deco'); G.nextMark += 13 }
 if (sc.lift) while (G.nextLift < H) { const o = add(DEC.telesilla(), G.nextLift, -19, 'deco'); o.lift = true; G.nextLift += 45 }
 if (sc.arcs) while (G.nextArc < H) { add(DEC.arco(), G.nextArc, 0, 'deco'); G.nextArc += 26 }
 while (G.nextItem < H) {
  const d = G.nextItem; G.nextItem += 11 + Math.random() * 7;
  if (nearGate(d) || d < 25) continue;
  const lane = Math.floor(Math.random() * 3), r = Math.random();
  if (r < .33) { const nm = pick(G.s.obst), o = add(BUILD[nm](), d, LX[lane], 'obst'); o.name = nm }
  else if (G.s.jumps && r < .45) add(BUILD[G.s.jumps](), d, LX[lane], 'jump')
  else if (r < .55) { const o = add(BUILD.cafe(), d, LX[lane], 'cafe'); o.spin = o.bob = true }
  else for (let j = 0; j < 3; j++) { if (nearGate(d + j * 3.5)) break; const o = add(BUILD.sello(), d + j * 3.5, LX[lane], 'sello'); o.spin = o.bob = true }
 }
 G.gates.forEach((g, k) => { if (!g.m && g.d < H) { g.m = makeGate((G.ski ? 'CONTROL' : 'PEAJE') + ' · PREGUNTA ' + (k + 1) + '/' + G.gates.length, false, G.ski); add(g.m, g.d, 0, 'gate').gate = g } });
 if (G.state !== 'idle' && !G.finM && G.finish < H) {
  G.finM = makeGate('META · ETAPA ' + (G.i + 1) + '/' + STAGES.length, true, G.ski); add(G.finM, G.finish, 0, 'gate');
  if (G.s.id === 'luces') add(DEC.arbolnav(3), G.finish + 14, -16, 'deco');
 }
 if (G.state !== 'idle') G.gates.forEach((g, k) => { if (!g.cam && g.d - 78 < H) { g.cam = 1; const w = (CAMS[G.s.id] || [])[k]; if (!w) return; const side = k % 2 ? 1 : -1, x = side * (G.ski ? 10.4 : 7.4), o = add(crew(w, side), g.d - 78, x, 'cameo'); o.who = w; o.side = side } });
 if (G.s.id === 'costa' && !G.arena && G.gates.length && G.gates[2].d < H + 60) { G.arena = 1; arena(G.gates[2].d + 40, -40) }
}

/* ---------- interfaz ---------- */
function ov(html, cls) { ovEl.className = 'av-ov' + (cls ? ' ' + cls : ''); ovEl.innerHTML = html; ovEl.hidden = false; const b = ovEl.querySelector('.av-go'); if (b) setTimeout(() => { try { b.focus({preventScroll: true}) } catch (e) {} }, 40) }
function ovClose() { ovEl.hidden = true; ovEl.innerHTML = '' }
function pop(t, bad) { const d = document.createElement('div'); d.className = 'av-pop' + (bad ? ' bad' : ''); d.textContent = t; wrap.appendChild(d); setTimeout(() => d.remove(), 1150) }
const starsTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n);
/* Radio de la tripulación: los compañeros comentan durante la etapa. */
function radio(w, t, dur) {
 if (!w) { radioEl.hidden = true; radioEl.innerHTML = ''; if (G) G.radioT = 0; return }
 const c = api.cast(w); if (!c) return;
 radioEl.innerHTML = `<div style="--a:${c[2]}"><span class="ra" aria-hidden="true">${c[1]}</span><p><b>${esc(c[0])}</b>${esc(t)}</p></div>`;
 radioEl.hidden = false; G.radioT = dur || 4.6;
}
function talk(k, force) {
 if (!G || G.state !== 'drive') { if (G && force) G.pend = k; return }
 const now = performance.now() / 1000, pool = (G.ski && EV[k + 'S']) || EV[k];
 if (!pool || (!force && (now - (G.said[k] || -99) < 7 || G.radioT > 2.2))) return;
 G.said[k] = now; const l = pick(pool); radio(l[0], l[1]); G.chatT = 8 + Math.random() * 3;
}
const V3 = new T.Vector3();
function cameo(o, time) {
 const u = o.m.userData, z = o.d - G.dist, near = z < 60 && z > -4;
 u.armR.rotation.z = 2.6 + (near ? Math.sin(time * 9) * .45 : 0); u.armL.rotation.z = -2.6 - (near ? Math.sin(time * 9 + 1) * .3 : 0);
 u.body.position.y = near ? Math.abs(Math.sin(time * 6)) * .25 : 0;
 if (!o.line && z < 50 && G.state === 'drive') {
  const c = CAMEO[o.who]; o.line = pick(c.l);
  const k = api.cast(o.who), el = document.createElement('div'); el.className = 'av-b3'; el.style.setProperty('--a', k[2]);
  el.innerHTML = `<b>${k[1]} ${esc(k[0])}</b>${esc(o.line)}`; wrap.appendChild(el); o.el = el;
  G.chatT = Math.max(G.chatT, 9); if (G.radioT > 0) radio(null);
  if (c.act === 'ring') api.sfx('coin');
 }
 if (o.line && !o.acted && z < 40 && G.state === 'drive') {
  o.acted = true; const c = CAMEO[o.who], lane = LX[G.lane], at = o.d + 4;
  if (c.act === 'cafe') { const t = add(BUILD.cafe(), at, lane, 'cafe'); t.spin = t.bob = true; t.toss = {t: 0, x0: o.x}; api.sfx('coin') }
  if (c.act === 'copies') { const t = add(BUILD.copies(), at, lane, 'obst'); t.name = 'copies'; t.toss = {t: 0, x0: o.x}; api.sfx('hit') }
  if (c.act === 'sello') for (let j = 0; j < 3; j++) { const t = add(BUILD.sello(), at + j * 3.5, lane, 'sello'); t.spin = t.bob = true; t.toss = {t: -j * .12, x0: o.x} }
 }
 if (o.el) {
  if (z < -2 || G.state !== 'drive') { o.el.hidden = true; if (z < -2) { o.el.remove(); o.el = null } return }
  V3.set(o.m.position.x, 9.2, o.m.position.z).project(cam);
  if (V3.z > 1) { o.el.hidden = true; return }
  const w = wrap.clientWidth, h = wrap.clientHeight, bw = o.el.offsetWidth / 2 + 6;
  o.el.hidden = false; o.el.style.left = Math.max(bw, Math.min(w - bw, (V3.x + 1) / 2 * w)) + 'px'; o.el.style.top = Math.max(o.el.offsetHeight + 60, (1 - V3.y) / 2 * h) + 'px';
 }
}
function ambient() { if (G.objs.some(o => o.el && !o.el.hidden)) { G.chatT = 3; return } const l = G.chat[G.chatI++ % G.chat.length]; radio(l[0], l[1], 5.2); G.chatT = 11 + Math.random() * 5 }
let hudT = 0;
function hud(dt) {
 hudT -= dt; if (hudT > 0) return; hudT = .1;
 $('#avSt').textContent = (G.i + 1) + '. ' + G.s.t;
 $('#avPr').style.width = (G.state === 'idle' ? 0 : Math.min(1, G.dist / G.finish)) * 100 + '%';
 const f = $('#avFu'); f.style.width = Math.max(0, G.fuel) + '%'; f.style.background = G.fuel < 25 ? '#ef4444' : G.fuel < 50 ? '#f59e0b' : '#4ade80';
 $('#avCa').textContent = G.cafes; $('#avSe').textContent = G.sellos; $('#avOk').textContent = G.ok + '/' + G.s.gates;
 $('#avSnd').textContent = api.sound() ? '🔊' : '🔇';
}
const done_ = (b, i) => (b[STAGES[i].id] || 0) > 0;
const open_ = (b, i) => i === 0 || done_(b, i - 1) || done_(b, i);
const streakN = b => { let n = 0; while (n < STAGES.length && done_(b, n)) n++; return n };
function lobby() {
 const A = api.state(), b = A.best || {};
 let cur = STAGES.findIndex((x, i) => open_(b, i) && !done_(b, i)); if (cur < 0) cur = STAGES.length - 1;
 api.progress(streakN(b));
 if (!G || G.state !== 'idle') setup(cur, 'idle');
 const src = A.src || 'oficial', city = api.stopName(), L = !!A.learn;
 ov(`<div class="av-card"><h2>Aventura 3D: furgo y esquís</h2>
 <p class="av-sub">De Ávila a Val Thorens (¡con tres pistas de esquí!), Avigliana, Turín, el Piamonte y la costa. Recoge cafés ☕ y sellos ⭐, esquiva conos, tostadoras y muñecos de nieve… y en cada peaje o control responde una pregunta para seguir.</p>
 <ol class="av-stages">${STAGES.map((s, i) => { const o = open_(b, i), st = b[s.id] || 0; return `<li><button class="av-st${i === cur ? ' cur' : ''}" data-s="${i}" ${o ? '' : 'disabled'}><b>${o ? '' : '🔒 '}${i + 1}. ${s.t}</b><small>${s.sub} · ${s.gates} ${s.ski ? 'controles' : 'peajes'}</small><span aria-label="${st} de 3 estrellas">${starsTxt(st)}</span></button></li>` }).join('')}</ol>
 <div class="av-mode" role="group" aria-label="Modo de preguntas"><button data-learn="0" aria-pressed="${!L}">🎯 Modo examen<small>Sin ayudas, 45 s por pregunta</small></button><button data-learn="1" aria-pressed="${L}">📖 Modo aprendizaje<small>Sin reloj, con teoría, pistas y explicaciones</small></button></div>
 <div class="av-src" role="group" aria-label="Preguntas" style="margin-top:8px">Preguntas: ${[['oficial', 'Exámenes oficiales'], ['mix', 'Mezcla'], ['propio', 'Banco propio · ' + city]].map(([k, t]) => `<button data-src="${k}" aria-pressed="${src === k}">${t}</button>`).join('')}</div>
 <p class="av-help">${L ? 'Modo aprendizaje: sin cuenta atrás. Pulsa ℹ️ para ver la teoría y una pista, 💡 para descartar una opción, y después de responder toca cualquier opción para saber por qué es o no es la correcta. Error: −8. En blanco: −4.' : 'Modo examen: 45 segundos por pregunta y sin ayudas, como el día de la prueba. Acierto: +30 y turbo. Error: −18. En blanco: −8.'} ← → o desliza para cambiar de carril. Con 3 cafés puedes usar un 50/50. Sin gasolina (o sin energía en las pistas), la etapa se repite.</p>
 <div class="av-row"><button class="av-btn av-go" data-s="${cur}">▶ Jugar: ${STAGES[cur].t}</button><button class="av-btn alt" id="avSndL">${api.sound() ? '🔊 Sonido sí' : '🔇 Sonido no'}</button><button class="av-btn alt" id="avExit">📚 Volver al modo formal</button></div></div>`);
}
function intro(i) {
 setup(i, 'intro');
 const s = STAGES[i];
 ov(`<div class="av-card"><p class="av-sub">Etapa ${i + 1} de ${STAGES.length} · ${s.gates} ${s.ski ? 'controles' : 'peajes'} · ${G.learn ? '📖 modo aprendizaje' : '🎯 modo examen'}</p><h2>${s.t}</h2><p class="av-sub">${s.sub}</p>
 ${s.intro.map(x => api.say(x[0], x[1])).join('')}
 <div class="av-row"><button class="av-btn av-go" id="avStart">${s.ski ? '¡A la pista!' : '¡Arrancar!'}</button><button class="av-btn alt" id="avMap">🗺 Mapa</button></div></div>`);
}
function countdown() {
 G.qs = api.questions(G.s.gates);
 let n = 3; const step = () => {
  if (!G || G.state !== 'intro') return;
  if (n > 0) { ov(`<div class="av-count">${n}</div>`, 'clear'); api.sfx('coin'); n--; setTimeout(step, 650) }
  else { ov('<div class="av-count">¡Vamos!</div>', 'clear'); api.sfx('go'); G.state = 'drive'; G.chatT = 3.5; setTimeout(() => { if (G && G.state === 'drive') ovClose() }, 600) }
 };
 step();
}
const PEN = () => G.learn ? {bad: 8, blank: 4} : {bad: 18, blank: 8};
function ask() {
 G.state = 'ask'; G.answered = false; G.qLeft = G.learn ? Infinity : 45; G.used50 = false; G.hint = false; G.why = null; radio(null);
 const k = G.gateIdx, it = G.qs[k] || api.questions(1)[0], L = G.learn, word = G.ski ? 'Control' : 'Peaje'; G.cur = it;
 ov(`<div class="av-card${L ? ' av-learn' : ''}"><div class="av-qh"><span>${word} ${k + 1} de ${G.gates.length}</span><span>${esc(it.tag)}</span><span id="avQt">${L ? '📖 sin reloj' : '45 s'}</span></div>
 ${L ? '' : '<div class="av-tb"><span id="avQb" style="width:100%"></span></div>'}
 <p class="av-qt">${it.qh}</p>
 <div class="av-opts">${it.oh.map((o, i) => `<button class="av-opt" data-i="${i}"><b>${LET[i]}</b><span>${o}</span></button>`).join('')}</div>
 <div id="avInfo"></div><div id="avFb"></div>
 <div class="av-row" id="avQr">${L ? `<button class="av-btn alt" id="avInfoB" aria-expanded="false">ℹ️ Teoría y pista</button><button class="av-btn alt" id="avHint">💡 Descarta una</button>` : ''}<button class="av-btn alt" id="av5050" ${G.cafes >= 3 ? '' : 'disabled'}>☕ 50/50 (3 cafés, tienes ${G.cafes})</button><button class="av-btn alt" id="avSkip">En blanco</button></div></div>`);
}
function info() {
 const box = $('#avInfo'), b = $('#avInfoB'); if (!box) return;
 if (box.innerHTML) { box.innerHTML = ''; if (b) b.setAttribute('aria-expanded', 'false'); return }
 if (b) b.setAttribute('aria-expanded', 'true');
 const it = G.cur, th = api.theory(it);
 if (!th) { box.innerHTML = `<div class="av-info"><h3>Pregunta del banco propio</h3><p>Al responder verás la explicación completa. Lee las cuatro opciones hasta el final: la trampa suele estar en un detalle.</p></div>`; return }
 box.innerHTML = `<div class="av-info"><h3>📚 ${esc(th.n)}</h3><p>${esc(th.m)}</p>${th.l && th.l.length ? `<ul>${th.l.map(x => `<li><a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ul>` : ''}<h3>💡 Pista para esta pregunta</h3><p id="avTip">${api.ai() ? 'Pensando una pista…' : 'Las pistas de Claude no están disponibles en esta vista. Usa la teoría de arriba.'}</p></div>`;
 if (api.ai()) api.tip(it).then(t => { const e = $('#avTip'); if (e && G && G.cur === it) e.textContent = t }, m => { const e = $('#avTip'); if (e && G && G.cur === it) e.textContent = m || 'No llegó la pista. Vuelve a pulsar ℹ️.' });
}
function hint() {
 if (!G || G.answered || G.hint) return;
 const live = [0, 1, 2, 3].filter(i => i !== G.cur.c && i < G.cur.oh.length).filter(i => { const b = ovEl.querySelector(`.av-opt[data-i="${i}"]`); return b && !b.disabled });
 if (!live.length) return;
 G.hint = true; const i = pick(live), b = ovEl.querySelector(`.av-opt[data-i="${i}"]`); b.disabled = true; b.classList.add('gone');
 const h = $('#avHint'); if (h) h.disabled = true; api.sfx('coin');
}
function fifty() {
 if (G.answered || G.used50 || G.cafes < 3) return;
 G.cafes -= 3; G.used50 = true;
 const wrong = [0, 1, 2, 3].filter(i => i !== G.cur.c && i < G.cur.oh.length).filter(i => { const b = ovEl.querySelector(`.av-opt[data-i="${i}"]`); return b && !b.disabled }).sort(() => Math.random() - .5).slice(0, 2);
 wrong.forEach(i => { const b = ovEl.querySelector(`.av-opt[data-i="${i}"]`); if (b) { b.disabled = true; b.classList.add('gone') } });
 const f = $('#av5050'); if (f) f.disabled = true; api.sfx('coin');
}
function answerQ(i) {
 if (!G || G.state !== 'ask' || G.answered) return;
 G.answered = true;
 const it = G.cur, res = api.result(it, i), ok = res.ok, pen = PEN(), u = G.u;
 if (ok) { G.ok++; G.streak++; G.fuel = Math.min(100, G.fuel + 30); api.sfx('ok') }
 else if (i < 0) { G.blank++; G.streak = 0; G.fuel -= pen.blank; api.sfx('bad') }
 else { G.bad++; G.streak = 0; G.fuel -= pen.bad; api.sfx('bad') }
 G.lastOk = ok; G.pend = ok ? (G.streak >= 3 ? 'streak' : 'right') : i >= 0 ? 'wrong' : null;
 const canWhy = G.learn && !!it.off;
 ovEl.querySelectorAll('.av-opt').forEach(b => { const j = +b.dataset.i; b.disabled = !canWhy; b.classList.remove('gone'); if (j === it.c) b.classList.add('ok'); else if (j === i) b.classList.add('ko') });
 const pass = G.ski ? '¡Control superado!' : '¡Barrera arriba!';
 const head = ok ? pass + ' +30 ' + u + (G.streak >= 3 ? ' · 🔥 racha de ' + G.streak : '') : (i < 0 ? 'En blanco: −' + pen.blank + ' ' + u + '.' : (G.ski ? 'Caída en el control' : 'Multa de peaje') + ': −' + pen.bad + ' ' + u + '.') + ' La correcta es la ' + LET[it.c] + '.';
 const more = canWhy ? `<p class="av-tag">📖 Toca cualquier opción para ver por qué es o no es la correcta.</p><div id="avWhy"></div>` : '';
 $('#avFb').innerHTML = `<div class="av-fb ${ok ? 'ok' : 'ko'}"><b>${head}</b>${it.eh ? '<p>' + it.eh + '</p>' : ''}${more}${res.html}</div>`;
 $('#avQr').innerHTML = `<button class="av-btn av-go" id="avCont">${G.fuel <= 0 ? 'Seguir…' : 'Continuar ▶'}</button>`;
 const c = $('#avCont'); if (c) setTimeout(() => { try { c.focus({preventScroll: true}) } catch (e) {} }, 40);
 const tt = $('#avQt'); if (tt) tt.textContent = '';
 if (canWhy) whyOpt(i >= 0 ? i : it.c);
 const fb = $('#avFb'); if (fb && fb.scrollIntoView) try { fb.scrollIntoView({block: 'nearest'}) } catch (e) {}
}
function whyOpt(i) {
 const it = G.cur, box = $('#avWhy'); if (!box || !it.off) return;
 G.why = i; ovEl.querySelectorAll('.av-opt').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
 const lead = `<b>Opción ${LET[i]} · ${i === it.c ? 'por qué es la correcta' : 'por qué no es la correcta'}:</b> `;
 if (!api.ai()) { box.innerHTML = `<div class="av-why">${lead}las explicaciones de Claude no están disponibles en esta vista. Repasa la teoría con ℹ️ en la siguiente pregunta o en el modo formal.</div>`; return }
 box.innerHTML = `<div class="av-why">${lead}<span id="avWhyT">Pensando…</span></div>`;
 api.why(it).then(a => { const e = $('#avWhyT'); if (e && G && G.cur === it && G.why === i) e.textContent = a[i] || 'Sin explicación para esta opción.' }, m => { const e = $('#avWhyT'); if (e && G && G.cur === it && G.why === i) e.textContent = m || 'No se pudo generar la explicación. Vuelve a tocar la opción.' });
}
function cont() {
 if (!G || G.state !== 'ask' || !G.answered) return;
 ovClose();
 const g = G.gates[G.gateIdx]; g.passed = true; g.open = true; G.gateIdx++;
 if (G.fuel <= 0) { G.fuel = 0; fail(); return }
 if (G.lastOk) { G.boost = 2.5; pop('¡Turbo!') }
 G.state = 'drive';
 if (G.pend) { const k = G.pend; G.pend = null; setTimeout(() => talk(k, true), 700) }
}
function done() {
 G.state = 'done'; radio(null);
 const n = G.s.gates, st = G.ok === n ? 3 : G.ok >= n - 1 ? 2 : 1, last = G.i === STAGES.length - 1, p = G.s.photo;
 const b = Object.assign({}, api.state().best, {[G.s.id]: Math.max(api.state().best[G.s.id] || 0, st)});
 const xp = api.stageDone(G.s.id, {stars: st, ok: G.ok, n, max: streakN(b), last});
 api.sfx('win'); if (last) fireworks();
 ov(`<div class="av-card"><h2>${last ? '¡Viaje completo!' : G.ski ? '¡Pista superada!' : '¡Etapa superada!'}</h2><p class="av-stars" aria-label="${st} de 3 estrellas">${starsTxt(st)}</p>
 ${p ? `<figure class="av-post"><img src="img/${p[0]}.jpg" alt="${esc(p[1])}" onerror="this.parentNode.remove()"><figcaption>${esc(p[1])}</figcaption></figure>` : ''}
 ${api.say(G.s.end[0], G.s.end[1])}
 <p class="av-sub">Aciertos ${G.ok} de ${n} · ☕ ${G.cafes} · ⭐ ${G.sellos} · +${xp} puntos de viaje</p>
 <div class="av-row">${last ? '' : `<button class="av-btn av-go" data-s="${G.i + 1}">Siguiente: ${STAGES[G.i + 1].t} ▶</button>`}<button class="av-btn alt${last ? ' av-go' : ''}" data-s="${G.i}">Repetir etapa</button><button class="av-btn alt" id="avMap">🗺 Mapa</button></div></div>`);
}
function fail() {
 G.state = 'fail'; api.sfx('bad'); radio(null);
 const sk = G.ski;
 ov(`<div class="av-card"><h2>${sk ? '¡Rescate en pista!' : '¡Avería! Sin gasolina'}</h2><p class="av-sub">${sk ? 'Sin energía' : 'Sin gasolina'}, con ${G.ok} aciertos en esta etapa. Los puntos de viaje que has ganado se quedan.</p>
 ${sk ? `<figure class="av-post"><img src="img/rescate-v.jpg" alt="El pistero prepara la camilla-trineo en la nieve" onerror="this.parentNode.remove()"><figcaption>Taxi oficial de la estación: camilla-trineo con conductor</figcaption></figure>
 ${api.say('anita', 'Tranquilos, es un aterrizaje controlado. Bueno, controlado… es un aterrizaje. ✌️')}${api.say('mariano', '¡Alto! Camilla-trineo sin acreditación. …Bueno, súbase, que hace frío.')}`
 : `${api.say('zapico', 'Te remolco yo, que de autobuses averiados sé un rato. Ocho horas de experiencia.')}${api.say('javier', 'Mientras llega la grúa, un café. Siempre hay tiempo para un café.')}`}
 <div class="av-row"><button class="av-btn av-go" data-s="${G.i}">Reintentar etapa</button><button class="av-btn alt" id="avMap">🗺 Mapa</button></div></div>`);
}
function pause() {
 if (!G || G.state !== 'drive') return;
 G.state = 'pause'; radio(null);
 ov(`<div class="av-card"><h2>Pausa</h2><p class="av-sub">${G.s.t} · ${G.ok} aciertos · ${G.u} ${Math.round(G.fuel)}</p><div class="av-row"><button class="av-btn av-go" id="avResume">Continuar ▶</button><button class="av-btn alt" id="avMap">🗺 Mapa</button></div></div>`);
}
function fireworks() {
 for (let b = 0; b < 7; b++) {
  const n = 90, geo = new T.BufferGeometry(), pos = new Float32Array(n * 3), vel = [], c = [(Math.random() - .5) * 34, 14 + Math.random() * 12, -40 - Math.random() * 30];
  for (let i = 0; i < n; i++) { pos.set(c, i * 3); const v = new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(6 + Math.random() * 4); vel.push(v) }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const p = new T.Points(geo, new T.PointsMaterial({color: pick([0xffd34d, 0xff4d6d, 0x4dd2ff, 0xb07cff, 0xffffff]), size: .7, transparent: true, fog: false}));
  p.visible = false; scene.add(p); FX.push({p, vel, t: -b * .4});
 }
}
function steer(d) { if (G && (G.state === 'drive' || G.state === 'idle')) G.lane = Math.max(0, Math.min(2, G.lane + d)) }
function hit(o) {
 if (o.kind === 'cafe') { G.cafes++; G.fuel = Math.min(100, G.fuel + 6); o.gone = true; pop('+1 ☕  +6 ' + G.u); api.sfx('coin'); if (Math.random() < .4) talk('cafe') }
 else if (o.kind === 'sello') { G.sellos++; o.gone = true; pop('+1 ⭐'); api.sfx('coin') }
 else if (o.kind === 'jump') { G.jump = .01; G.sellos += 2; pop('¡Salto! +2 ⭐'); api.sfx('go'); if (Math.random() < .6) talk('jump') }
 else { G.fuel -= 12; o.fly = {t: 0, vx: (o.x >= P.position.x ? 1 : -1) * 6}; G.shake = .4; pop(OBM[o.name] + '  −12 ' + G.u, true); api.sfx('hit'); talk(o.name) }
}

/* ---------- bucle ---------- */
function update(dt, time) {
 if (!G) return;
 const st = G.state;
 let tgt = 0;
 if (st === 'idle') tgt = 9;
 else if (st === 'drive') { tgt = G.boost > 0 ? 27 : G.base; const g = G.gates[G.gateIdx]; if (g && !g.passed) { const gap = g.d - G.dist; if (gap < 45) tgt = Math.min(tgt, 1.5 + Math.max(0, gap - 7.2) * .75) } }
 G.speed += (tgt - G.speed) * Math.min(1, dt * (st === 'drive' ? 2 : 3));
 if (tgt === 0 && G.speed < .05) G.speed = 0;
 G.dist += G.speed * dt; G.boost = Math.max(0, G.boost - dt);
 if (st === 'drive') {
  const g = G.gates[G.gateIdx];
  if (g) G.fuel -= 1.2 * dt;
  if (g && !g.passed && !g.told && g.d - G.dist < 70) { g.told = true; talk('gate') }
  if (G.fuel < 25 && !G.lowSaid) { G.lowSaid = true; talk('low', true) } else if (G.fuel > 45) G.lowSaid = false;
  G.chatT -= dt; if (G.chatT <= 0 && G.radioT <= 0) ambient();
  if (g && !g.passed && g.d - G.dist <= 7.2) { G.dist = g.d - 7.2; G.speed = 0; ask() }
  else if (!g && G.dist >= G.finish) done();
  else if (G.fuel <= 0) { G.fuel = 0; fail() }
 }
 if (G.state === 'ask' && !G.answered && !G.learn) {
  G.qLeft -= dt;
  const b = $('#avQb'); if (b) b.style.width = Math.max(0, G.qLeft / 45 * 100) + '%';
  const t = $('#avQt'); if (t) t.textContent = Math.ceil(Math.max(0, G.qLeft)) + ' s';
  if (G.qLeft <= 0) answerQ(-1);
 }
 if (G.radioT > 0) { G.radioT -= dt; if (G.radioT <= 0 || (G.state !== 'drive')) radio(null) }
 spawn();
 const vx = P.position.x, drive = G.state === 'drive', air = G.jump > 0;
 for (const o of G.objs) {
  o.m.position.z = -(o.d - G.dist);
  if (o.spin) o.m.rotation.y += dt * 2.5;
  if (o.bob && !o.toss) o.m.position.y = 1 + Math.sin(time * 3 + o.d) * .2;
  if (o.fly) { o.fly.t += dt; const t = o.fly.t; o.m.position.y = 7 * t - 9 * t * t; o.m.position.x = o.x + o.fly.vx * t; o.m.rotation.x += dt * 8; if (t > 1.2) o.gone = true }
  if (o.lift) for (const c of o.m.userData.ch) { c.position.z -= c.userData.dir * dt * 2.2; if (c.position.z < -45) c.position.z += 45; if (c.position.z > 0) c.position.z -= 45 }
  if (o.kind === 'cameo') cameo(o, time);
  if (o.toss) { o.toss.t += dt; const t = Math.min(1, o.toss.t / .7); o.m.position.x = o.toss.x0 + (o.x - o.toss.x0) * t; o.m.position.y = 1 + Math.sin(t * Math.PI) * 3.5; if (t >= 1) { o.toss = null; if (o.kind === 'obst') o.m.position.y = 0 } }
  if (o.sway) o.m.rotation.z = Math.sin(time * 2 + o.d) * .12;
  if (o.gate && o.gate.open && o.m.userData.piv) { const p = o.m.userData.piv; p.rotation.z += (1.4 - p.rotation.z) * Math.min(1, dt * 6) }
  if (drive && !o.hit && (o.kind === 'cafe' || o.kind === 'sello' || (!air && (o.kind === 'obst' || o.kind === 'jump')))) { const z = o.d - G.dist; if (z < 2.6 && z > -2.4 && Math.abs(o.x - vx) < 1.6) { o.hit = true; hit(o) } }
 }
 G.objs = G.objs.filter(o => { if (o.gone || o.d < G.dist - 25) { drop(o); return false } return true });
 const tx = LX[G.lane];
 P.position.x += (tx - P.position.x) * Math.min(1, dt * 8);
 if (G.ski) {
  const mv = G.speed > 1 ? 1 : 0, lean = (P.position.x - tx) * .16;
  P.rotation.y = lean * .6 + Math.sin(time * 2.4) * .22 * mv; P.rotation.z = lean + Math.sin(time * 2.4) * .1 * mv;
  if (G.jump > 0) { G.jump += dt; const t = G.jump; P.position.y = Math.max(0, 9 * t - 11 * t * t); P.rotation.x = -Math.sin(t * 3.4) * .25; if (t > .82) { G.jump = 0; P.position.y = 0; P.rotation.x = 0; G.shake = .15 } }
  const cx = P.position.x * .5 + 5.6; cop.position.x += (cx - cop.position.x) * Math.min(1, dt * 3); cop.position.y = Math.abs(Math.sin(time * 1.7)) * .08 * mv;
  cop.rotation.z = Math.sin(time * 1.7 + 1) * .12 * mv; cop.rotation.y = Math.sin(time * 1.1) * .25 * mv;
  const a = spG.attributes.position.array;
  if (mv && G.jump === 0) for (let k = 0; k < 3; k++) { const j = spI++ % SPN, sd = Math.random() < .5 ? -1 : 1; a[j * 3] = P.position.x + sd * .35; a[j * 3 + 1] = .1; a[j * 3 + 2] = .9; spV[j] = {x: sd * (1 + Math.random() * 2) + (P.position.x - tx) * -2, y: 1.5 + Math.random() * 2, z: 2 + Math.random() * 3, t: 0} }
  for (let j = 0; j < SPN; j++) { const v = spV[j]; if (v.t > .6) { a[j * 3 + 1] = -5; continue } v.t += dt; a[j * 3] += v.x * dt; a[j * 3 + 1] += (v.y - 9 * v.t) * dt; a[j * 3 + 2] += v.z * dt }
  spG.attributes.position.needsUpdate = true;
 } else {
  P.rotation.y = (P.position.x - tx) * .08;
  P.position.y = G.speed > 1 ? Math.abs(Math.sin(time * 14)) * .04 : 0;
 }
 roadT.offset.y += G.speed * dt / 10;
 const sh = G.shake > 0 ? (Math.random() - .5) * G.shake : 0; G.shake = Math.max(0, G.shake - dt);
 cam.position.x += (P.position.x * .6 - cam.position.x) * Math.min(1, dt * 4) + sh;
 cam.position.y = CY + sh * .5; cam.position.z = CZ;
 const fov = 60 + Math.min(14, G.speed * .35);
 if (Math.abs(cam.fov - fov) > .05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 3); cam.updateProjectionMatrix() }
 cam.lookAt(P.position.x * .35, 1.5, -16);
 if (snow.visible) { const a = snG.attributes.position.array; for (let i = 0; i < SN; i++) { a[i * 3 + 1] -= dt * (3 + i % 5); a[i * 3 + 2] += G.speed * dt * .6; if (a[i * 3 + 1] < 0) a[i * 3 + 1] = 30; if (a[i * 3 + 2] > 12) a[i * 3 + 2] -= 130 } snG.attributes.position.needsUpdate = true }
 FX = FX.filter(f => {
  f.t += dt; if (f.t < 0) return true;
  f.p.visible = true; const a = f.p.geometry.attributes.position.array;
  f.vel.forEach((v, i) => { a[i * 3] += v.x * dt; a[i * 3 + 1] += (v.y - 5 * f.t) * dt; a[i * 3 + 2] += v.z * dt });
  f.p.geometry.attributes.position.needsUpdate = true; f.p.material.opacity = Math.max(0, 1 - f.t / 2.2);
  if (f.t > 2.4) { scene.remove(f.p); f.p.geometry.dispose(); f.p.material.dispose(); return false } return true;
 });
 hud(dt);
}
let raf = 0, last = 0, on = false;
function loop(t) { raf = requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; try { update(dt, t / 1000) } catch (e) { console.error(e) } R.render(scene, cam) }

/* ---------- controles ---------- */
ovEl.addEventListener('click', e => {
 const b = e.target.closest('button'); if (!b || b.disabled) return;
 if (b.classList.contains('av-opt')) return G && G.answered ? whyOpt(+b.dataset.i) : answerQ(+b.dataset.i);
 if (b.dataset.learn != null) { api.setLearn(b.dataset.learn === '1'); return lobby() }
 if (b.dataset.src) { api.setSrc(b.dataset.src); ovEl.querySelectorAll('[data-src]').forEach(x => x.setAttribute('aria-pressed', x === b)); return }
 if (b.dataset.s != null) return intro(+b.dataset.s);
 switch (b.id) {
  case 'avStart': return countdown();
  case 'avCont': return cont();
  case 'av5050': return fifty();
  case 'avInfoB': return info();
  case 'avHint': return hint();
  case 'avSkip': return answerQ(-1);
  case 'avResume': ovClose(); G.state = 'drive'; G.chatT = Math.max(G.chatT, 3); return;
  case 'avMap': return lobby();
  case 'avExit': return api.exit();
  case 'avSndL': api.toggleSound(); b.textContent = api.sound() ? '🔊 Sonido sí' : '🔇 Sonido no'; return;
 }
});
$('#avL').onclick = () => steer(-1); $('#avR').onclick = () => steer(1);
$('#avPause').onclick = pause; $('#avSnd').onclick = () => { api.toggleSound(); hudT = 0 };
let px = null;
cv.addEventListener('pointerdown', e => { px = e.clientX });
cv.addEventListener('pointerup', e => { if (px == null) return; const dx = e.clientX - px; px = null; if (Math.abs(dx) > 30) steer(dx > 0 ? 1 : -1); else { const r = cv.getBoundingClientRect(); steer(e.clientX < r.left + r.width / 2 ? -1 : 1) } });
document.addEventListener('keydown', e => {
 if (!on || !G || e.altKey || e.ctrlKey || e.metaKey) return;
 const k = e.key;
 if (G.state === 'drive' || G.state === 'idle') {
  if (G.state === 'drive' || ovEl.hidden) { if (k === 'ArrowLeft' || k === 'a' || k === 'A') { steer(-1); e.preventDefault(); return } if (k === 'ArrowRight' || k === 'd' || k === 'D') { steer(1); e.preventDefault(); return } }
  if (G.state === 'drive' && (k === 'Escape' || k === 'p' || k === 'P')) { pause(); return }
 }
 if (G.state === 'ask' && G.answered && G.learn && G.cur.off) { const j = '1234abcd'.indexOf(k.toLowerCase()); if (j >= 0 && j % 4 < G.cur.oh.length) { whyOpt(j % 4); e.preventDefault() } }
 if (G.state === 'ask' && !G.answered) { const j = '1234abcd'.indexOf(k.toLowerCase()); if (j >= 0 && j % 4 < G.cur.oh.length) { const b = ovEl.querySelector(`.av-opt[data-i="${j % 4}"]`); if (b && !b.disabled) { answerQ(j % 4); e.preventDefault() } } }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause() });

return {
 start() { if (on) return; on = true; size(); if (!G) lobby(); last = performance.now(); raf = requestAnimationFrame(loop) },
 stop() { if (!on) return; pause(); on = false; cancelAnimationFrame(raf) }
};
};
