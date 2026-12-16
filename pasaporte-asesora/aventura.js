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
  intro:[['anita','¡Arrancamos! Cada peaje es una pregunta del test: acierta y la barrera se levanta.'],['copi','Yo conduzco. Tú esquiva conos y tostadoras.']],
  photo:['furgo','La furgo, lista para el viaje'],end:['mariano','Pasa, pasa… y no aterrices en las plantas.']},
 {id:'alpes',t:'Val Thorens',sub:'Nieve, abetos y telesillas',gates:4,sky:['#1b5cc4','#c4e2ff'],fog:'#dcedfd',ground:'#eef4f9',snow:true,obst:['snowman','cone'],
  intro:[['zapico','¡Nieve! En Asturias también tenemos… cuando nieva.'],['anita','Cuidado con los muñecos de nieve. Y con las curvas, que ya nos conocemos.']],
  photo:['rescate','Aterrizaje forzoso… y sigue sonriendo'],end:['anita','Toda misión espacial tiene un reingreso movidito. Sigo en órbita.']},
 {id:'avigliana',t:'Avigliana, a las puertas de Turín',sub:'El lago al atardecer',gates:4,sky:['#ee8d47','#ffdcae'],fog:'#f6c697',ground:'#6f7f4a',lake:true,warm:true,obst:['cone','copies'],
  intro:[['copi','Esta noche, pizza junto al lago. Pero antes, peajes.'],['sara','Te traduzco las señales al italiano. Y al klingon, por si acaso.']],
  photo:['lago','Atardecer en el lago desde la furgo'],end:['copi','Puertas abiertas, pizza y vistas. Mejor sala de estudio, imposible.']},
 {id:'piamonte',t:'Colinas del Piamonte',sub:'Viñedos y mar de niebla',gates:4,sky:['#7cb0e4','#eef3f6'],fog:'#e8edf1',fogN:25,fogF:170,ground:'#86a05a',obst:['cone','copies','toaster'],
  intro:[['elena','Niebla en el valle. Te lo apunto en la mano: lee cada opción hasta el final.'],['javier','Te he dejado cafés por la carretera. Con tres, tienes un 50/50.']],
  photo:['picnic','Picnic con vistas a los Alpes'],end:['anita','Un 10 en el supuesto sí supera estas vistas. Pero por poco.']},
 {id:'costa',t:'La costa: Provenza',sub:'Mar, cipreses y anfiteatro romano',gates:4,sky:['#2e7ed6','#d6edff'],fog:'#d6edff',ground:'#c9ad78',sea:true,obst:['cone','copies'],
  intro:[['anita','¡El mar! Y al final de la etapa, un anfiteatro romano.'],['violeta','¿Vacaciones? ¡Quiero el informe ANTES de llegar a Arles!']],
  photo:['arles','Arles: gladiadores ya no quedan; opositoras, una'],end:['elena','Muy bien, Ana. Estoy muy orgullosa.']},
 {id:'luces',t:'Luces de regreso',sub:'Gran final bajo los arcos de luz',gates:5,sky:['#060a22','#243070'],fog:'#141a40',ground:'#1f2540',night:true,obst:['cone','toaster'],
  intro:[['javier','Último tramo: cinco peajes y estás en casa.'],['murcia','¡Acho, Ana! ¿Ya llegas? ¿Y lo mío?']],
  photo:['luces','Fin de ruta… por ahora'],end:['anita','Misión furgo cumplida. Próxima parada: asesora técnica en el exterior.']}
];
const OBM = {cone:'¡Cono!',toaster:'¡Una tostadora! Mariano la prohibió',snowman:'¡Pobre muñeco de nieve!',copies:'¡Las 40 copias de Violeta!'};
const SCEN = {
 avila:{L:['encina','encina','roca'],R:['encina','roca','roca']},
 alpes:{L:['abeto','abeto','monticulo','pilona'],R:['abeto','abeto','monticulo']},
 avigliana:{L:['alamo','farola','alamo'],R:['barca'],gapR:28},
 piamonte:{L:['vina','colina','cascina','vina'],R:['vina','colina','vina']},
 costa:{L:['cipres','platano','cipres'],R:['barca'],gapR:34},
 luces:{L:['farola','arbolnav'],R:['farola','arbolnav'],arcs:true}
};
const XR = {colina:[42,90],vina:[12,24],cascina:[18,40],pilona:[10,15],barca:[22,70],monticulo:[9,30]};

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
@media(max-width:600px){.avw{height:80vh;min-height:520px;border-radius:12px}.av-chip{font-size:12px;padding:4px 8px;min-height:30px}.av-fuel{width:56px}.av-qt{font-size:16px}.av-card{padding:14px}.av-pad button{width:58px;height:58px}}
@media(prefers-reduced-motion:reduce){.av-count,.av-pop{animation:none}}`;
 document.head.appendChild(st);
}
root.innerHTML = `<div class="avw idle"><canvas aria-label="Carretera en 3D con la furgo"></canvas>
<div class="av-hud">
 <div class="av-chip st"><span id="avSt"></span><span class="av-prog"><span id="avPr"></span><span id="avMk"></span></span></div>
 <div class="av-chip" title="Gasolina">⛽ <span class="av-fuel"><span id="avFu"></span></span></div>
 <div class="av-chip" title="Cafés">☕ <b id="avCa">0</b></div>
 <div class="av-chip" title="Sellos">⭐ <b id="avSe">0</b></div>
 <div class="av-chip" title="Aciertos">✅ <b id="avOk">0</b></div>
 <div class="av-chip av-bt"><button id="avPause" aria-label="Pausa">⏸</button><button id="avSnd" aria-label="Sonido">🔊</button></div>
</div>
<div class="av-pad"><button id="avL" aria-label="Carril izquierdo">◀</button><button id="avR" aria-label="Carril derecho">▶</button></div>
<div class="av-ov" hidden></div></div>`;
const wrap = root.querySelector('.avw'), cv = wrap.querySelector('canvas'), ovEl = wrap.querySelector('.av-ov');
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

/* ---------- objetos de la carretera ---------- */
const BUILD = {
 cafe() { const g = new T.Group(); mk('cyl', '#ffffff', [.8, .9, .8], [0, 0, 0], g); mk('cyl', '#5a3a22', [.7, .05, .7], [0, .46, 0], g); const h = new T.Mesh(GEO.tor, Lm('#ffffff')); h.position.x = .45; g.add(h); mk('cyl', '#d9aa3f', [.84, .18, .84], [0, -.2, 0], g); return g },
 sello() { const g = new T.Group(); const c = mk('cyl', '#f0c541', [1.1, .14, 1.1], [0, 0, 0], g); c.rotation.x = Math.PI / 2; const s = mk('cyl', '#c99a1f', [.7, .16, .7], [0, 0, 0], g); s.rotation.x = Math.PI / 2; return g },
 cone() { const g = new T.Group(); mk('cone', '#f26b1d', [.95, 1.5, .95], [0, .78, 0], g); mk('cyl', '#ffffff', [.6, .22, .6], [0, .88, 0], g); mk('box', '#f26b1d', [1.2, .1, 1.2], [0, .05, 0], g); return g },
 toaster() { const g = new T.Group(); mk('box', '#c9ced6', [1.5, 1, 1], [0, .5, 0], g); for (const s of [-1, 1]) { mk('box', '#2b2f36', [.26, .06, .7], [s * .3, 1.01, 0], g); mk('box', '#d9a35b', [.2, .5, .6], [s * .3, 1.18 + s * .04, 0], g) } mk('box', '#1d1f22', [.12, .3, .12], [.8, .6, 0], g); return g },
 snowman() { const g = new T.Group(); mk('sph', '#ffffff', [1.5, 1.5, 1.5], [0, .75, 0], g); mk('sph', '#ffffff', [1.05, 1.05, 1.05], [0, 1.85, 0], g); mk('sph', '#ffffff', [.75, .75, .75], [0, 2.65, 0], g); const n = mk('cone', '#f28c28', [.14, .5, .14], [0, 2.65, .45], g); n.rotation.x = Math.PI / 2; for (const s of [-1, 1]) mk('sph', '#111111', [.1, .1, .1], [s * .15, 2.78, .33], g); mk('cyl', '#c0392b', [.82, .16, .82], [0, 2.25, 0], g); return g },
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
 arco() { const g = new T.Group(); g.add(new T.Mesh(GEO.arc, Bm('#d9b44a'))); const cs = ['#fff3c4', '#ffd34d', '#ffffff']; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; mk('sph', Bm(cs[i % 3]), [.35, .35, .35], [Math.cos(a) * 6.3, Math.sin(a) * 6.3, 0], g) } return g }
};
function makeGate(label, fin) {
 const g = new T.Group();
 for (const s of [-1, 1]) { mk('box', '#f2f2f2', [2.2, 3.2, 2.6], [s * 6.4, 1.6, 0], g); mk('box', fin ? '#111111' : '#c0392b', [2.8, .35, 3.2], [s * 6.4, 3.4, 0], g); mk('box', '#2a3442', [.05, 1, 1.4], [s * 5.29, 2.1, 0], g); mk('box', '#d9d9d9', [.4, 2.4, .4], [s * 6.4, 4.5, 0], g) }
 mk('box', fin ? '#111111' : '#1f3b73', [15.6, .8, 3], [0, 5.9, 0], g);
 const tex = signTex(label, fin ? '#111111' : '#1f3b73', fin ? '#ffffff' : '#ffd34d');
 const sign = new T.Mesh(new T.PlaneGeometry(9.5, 1.78), new T.MeshBasicMaterial({map: tex})); sign.position.set(0, 5.9, 1.52); g.add(sign);
 let piv = null;
 if (!fin) { piv = new T.Group(); piv.position.set(-5.1, 1.2, 0); const arm = new T.Mesh(GEO.box, stripeM); arm.scale.set(10, .24, .24); arm.position.x = 5; piv.add(arm); g.add(piv) }
 g.userData = {tex, piv, geo: sign.geometry, mat: sign.material}; return g;
}

/* ---------- estado ---------- */
let G = null, back = [], FX = [];
function add(m, d, x, kind) { m.position.x = x; scene.add(m); const o = {m, d, x, kind}; G.objs.push(o); m.position.z = -(d - G.dist); return o }
function drop(o) { scene.remove(o.m); const u = o.m.userData; if (u && u.tex) { u.tex.dispose(); u.geo.dispose(); u.mat.dispose() } }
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
function setup(i, state) {
 clearWorld();
 const s = STAGES[i], n = s.gates, gates = [];
 if (state !== 'idle') for (let k = 0; k < n; k++) gates.push({d: 150 * (k + 1), passed: false, open: false, m: null});
 G = {i, s, state, dist: 0, speed: 0, base: 15 + i, lane: 1, fuel: 100, cafes: 0, sellos: 0, ok: 0, bad: 0, blank: 0, streak: 0, boost: 0, shake: 0,
  objs: [], gates, gateIdx: 0, finish: state === 'idle' ? Infinity : 150 * (n + 1) - 50, nextL: -10, nextR: -10, nextItem: 30, nextArc: 20, qs: [], cur: null, answered: false, qLeft: 0, used50: false};
 if (scene.background) scene.background.dispose();
 scene.background = skyTex(s.sky[0], s.sky[1]);
 scene.fog = new T.Fog(s.fog, s.fogN || 55, s.fogF || 270);
 ground.material.color.set(s.ground);
 roadT.dispose(); roadT = roadTex(!!s.night); roadM.map = roadT; roadM.needsUpdate = true;
 water.visible = !!(s.lake || s.sea); water.material.color.set(s.sea ? '#2f86c4' : '#3d6f9e');
 hemi.intensity = s.night ? .38 : .9; hemi.color.set(s.night ? '#8090ff' : s.warm ? '#ffd2a8' : '#ffffff'); sun.intensity = s.night ? .12 : .7;
 headL.intensity = s.night ? 1.5 : 0; snow.visible = !!s.snow; stars.visible = !!s.night;
 van.position.set(0, 0, 0); van.rotation.set(0, 0, 0); cam.position.set(0, CY, CZ);
 if (s.id === 'avila') { mountains(9, '#8ea3c4', true, 18, 32, -330); clouds(6); muralla(12) }
 if (s.id === 'alpes') { mountains(12, '#9fb3cc', true, 55, 95, -330); mountains(10, '#b8c7d9', true, 30, 55, -250); clouds(4) }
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
 if (nm === 'farola' && x > 0) m.rotation.y = Math.PI;
 else if (!['vina', 'farola', 'cascina'].includes(nm)) m.rotation.y = Math.random() * 6.28;
 add(m, d, x, 'deco');
}
function spawn() {
 const H = G.dist + 230, sc = SCEN[G.s.id];
 while (G.nextL < H) { const nm = pick(sc.L), r = XR[nm] || [7.5, 28]; addDeco(nm, G.nextL, -(r[0] + Math.random() * (r[1] - r[0]))); G.nextL += 6 + Math.random() * 9 }
 if (sc.R) while (G.nextR < H) { const nm = pick(sc.R), r = XR[nm] || [7.5, 28]; addDeco(nm, G.nextR, r[0] + Math.random() * (r[1] - r[0])); G.nextR += sc.gapR ? sc.gapR * (.6 + Math.random() * .8) : 6 + Math.random() * 9 }
 if (sc.arcs) while (G.nextArc < H) { add(DEC.arco(), G.nextArc, 0, 'deco'); G.nextArc += 26 }
 while (G.nextItem < H) {
  const d = G.nextItem; G.nextItem += 11 + Math.random() * 7;
  if (nearGate(d) || d < 25) continue;
  const lane = Math.floor(Math.random() * 3), r = Math.random();
  if (r < .33) { const nm = pick(G.s.obst), o = add(BUILD[nm](), d, LX[lane], 'obst'); o.name = nm }
  else if (r < .55) { const o = add(BUILD.cafe(), d, LX[lane], 'cafe'); o.spin = o.bob = true }
  else for (let j = 0; j < 3; j++) { if (nearGate(d + j * 3.5)) break; const o = add(BUILD.sello(), d + j * 3.5, LX[lane], 'sello'); o.spin = o.bob = true }
 }
 G.gates.forEach((g, k) => { if (!g.m && g.d < H) { g.m = makeGate('PEAJE · PREGUNTA ' + (k + 1) + '/' + G.gates.length); add(g.m, g.d, 0, 'gate').gate = g } });
 if (G.state !== 'idle' && !G.finM && G.finish < H) {
  G.finM = makeGate('META · ETAPA ' + (G.i + 1) + '/' + STAGES.length, true); add(G.finM, G.finish, 0, 'gate');
  if (G.s.id === 'luces') add(DEC.arbolnav(3), G.finish + 14, -16, 'deco');
 }
 if (G.s.id === 'costa' && !G.arena && G.gates.length && G.gates[2].d < H + 60) { G.arena = 1; arena(G.gates[2].d + 40, -40) }
}

/* ---------- interfaz ---------- */
function ov(html, cls) { ovEl.className = 'av-ov' + (cls ? ' ' + cls : ''); ovEl.innerHTML = html; ovEl.hidden = false; const b = ovEl.querySelector('.av-go'); if (b) setTimeout(() => { try { b.focus({preventScroll: true}) } catch (e) {} }, 40) }
function ovClose() { ovEl.hidden = true; ovEl.innerHTML = '' }
function pop(t, bad) { const d = document.createElement('div'); d.className = 'av-pop' + (bad ? ' bad' : ''); d.textContent = t; wrap.appendChild(d); setTimeout(() => d.remove(), 1150) }
const starsTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n);
let hudT = 0;
function hud(dt) {
 hudT -= dt; if (hudT > 0) return; hudT = .1;
 $('#avSt').textContent = (G.i + 1) + '. ' + G.s.t;
 $('#avPr').style.width = (G.state === 'idle' ? 0 : Math.min(1, G.dist / G.finish)) * 100 + '%';
 const f = $('#avFu'); f.style.width = Math.max(0, G.fuel) + '%'; f.style.background = G.fuel < 25 ? '#ef4444' : G.fuel < 50 ? '#f59e0b' : '#4ade80';
 $('#avCa').textContent = G.cafes; $('#avSe').textContent = G.sellos; $('#avOk').textContent = G.ok + '/' + G.s.gates;
 $('#avSnd').textContent = api.sound() ? '🔊' : '🔇';
}
function lobby() {
 const A = api.state(), cur = Math.min(A.max, STAGES.length - 1);
 if (!G || G.state !== 'idle') setup(cur, 'idle');
 const src = A.src || 'mix', city = api.stopName();
 ov(`<div class="av-card"><h2>Aventura en furgo 3D</h2>
 <p class="av-sub">De Ávila a Val Thorens, Turín, el Piamonte y la costa. Conduce, recoge cafés ☕ y sellos ⭐, esquiva conos y tostadoras… y en cada peaje responde una pregunta del test para levantar la barrera.</p>
 <ol class="av-stages">${STAGES.map((s, i) => `<li><button class="av-st${i === cur ? ' cur' : ''}" data-s="${i}" ${i > A.max ? 'disabled' : ''}><b>${i > A.max ? '🔒 ' : ''}${i + 1}. ${s.t}</b><small>${s.sub} · ${s.gates} peajes</small><span aria-label="${A.best[i] || 0} de 3 estrellas">${starsTxt(A.best[i] || 0)}</span></button></li>`).join('')}</ol>
 <div class="av-src" role="group" aria-label="Preguntas">Preguntas: ${[['mix', 'Mezcla'], ['oficial', 'Exámenes oficiales'], ['propio', 'Banco propio · ' + city]].map(([k, t]) => `<button data-src="${k}" aria-pressed="${src === k}">${t}</button>`).join('')}</div>
 <p class="av-help">← → o desliza para cambiar de carril. Acierto: +30 de gasolina y turbo. Error: −18. En blanco: −8. Sin gasolina, la etapa se repite. Con 3 cafés puedes usar un 50/50.</p>
 <div class="av-row"><button class="av-btn av-go" data-s="${cur}">▶ Jugar: ${STAGES[cur].t}</button><button class="av-btn alt" id="avSndL">${api.sound() ? '🔊 Sonido sí' : '🔇 Sonido no'}</button><button class="av-btn alt" id="avExit">📚 Volver al modo formal</button></div></div>`);
}
function intro(i) {
 setup(i, 'intro');
 const s = STAGES[i];
 ov(`<div class="av-card"><p class="av-sub">Etapa ${i + 1} de ${STAGES.length} · ${s.gates} peajes</p><h2>${s.t}</h2><p class="av-sub">${s.sub}</p>
 ${s.intro.map(x => api.say(x[0], x[1])).join('')}
 <div class="av-row"><button class="av-btn av-go" id="avStart">¡Arrancar!</button><button class="av-btn alt" id="avMap">🗺 Mapa</button></div></div>`);
}
function countdown() {
 G.qs = api.questions(G.s.gates);
 let n = 3; const step = () => {
  if (!G || G.state !== 'intro') return;
  if (n > 0) { ov(`<div class="av-count">${n}</div>`, 'clear'); api.sfx('coin'); n--; setTimeout(step, 650) }
  else { ov('<div class="av-count">¡Vamos!</div>', 'clear'); api.sfx('go'); G.state = 'drive'; setTimeout(() => { if (G && G.state === 'drive') ovClose() }, 600) }
 };
 step();
}
function ask() {
 G.state = 'ask'; G.answered = false; G.qLeft = 45; G.used50 = false;
 const k = G.gateIdx, it = G.qs[k] || api.questions(1)[0]; G.cur = it;
 ov(`<div class="av-card"><div class="av-qh"><span>Peaje ${k + 1} de ${G.gates.length}</span><span>${esc(it.tag)}</span><span id="avQt">45 s</span></div>
 <div class="av-tb"><span id="avQb" style="width:100%"></span></div>
 <p class="av-qt">${it.qh}</p>
 <div class="av-opts">${it.oh.map((o, i) => `<button class="av-opt" data-i="${i}"><b>${LET[i]}</b><span>${o}</span></button>`).join('')}</div>
 <div id="avFb"></div>
 <div class="av-row" id="avQr"><button class="av-btn alt" id="av5050" ${G.cafes >= 3 ? '' : 'disabled'}>☕ 50/50 (3 cafés, tienes ${G.cafes})</button><button class="av-btn alt" id="avSkip">En blanco</button></div></div>`);
}
function fifty() {
 if (G.answered || G.used50 || G.cafes < 3) return;
 G.cafes -= 3; G.used50 = true;
 const wrong = [0, 1, 2, 3].filter(i => i !== G.cur.c && i < G.cur.oh.length).sort(() => Math.random() - .5).slice(0, 2);
 wrong.forEach(i => { const b = ovEl.querySelector(`.av-opt[data-i="${i}"]`); if (b) { b.disabled = true; b.classList.add('gone') } });
 const f = $('#av5050'); if (f) f.disabled = true; api.sfx('coin');
}
function answerQ(i) {
 if (!G || G.state !== 'ask' || G.answered) return;
 G.answered = true;
 const it = G.cur, res = api.result(it, i), ok = res.ok;
 if (ok) { G.ok++; G.streak++; G.fuel = Math.min(100, G.fuel + 30); api.sfx('ok') }
 else if (i < 0) { G.blank++; G.streak = 0; G.fuel -= 8; api.sfx('bad') }
 else { G.bad++; G.streak = 0; G.fuel -= 18; api.sfx('bad') }
 G.lastOk = ok;
 ovEl.querySelectorAll('.av-opt').forEach(b => { const j = +b.dataset.i; b.disabled = true; if (j === it.c) b.classList.add('ok'); else if (j === i) b.classList.add('ko') });
 const head = ok ? '¡Barrera arriba! +30 ⛽' + (G.streak >= 3 ? ' · 🔥 racha de ' + G.streak : '') : (i < 0 ? 'En blanco: −8 ⛽.' : 'Multa de peaje: −18 ⛽.') + ' La correcta es la ' + LET[it.c] + '.';
 $('#avFb').innerHTML = `<div class="av-fb ${ok ? 'ok' : 'ko'}"><b>${head}</b>${it.eh ? '<p>' + it.eh + '</p>' : ''}${res.html}</div>`;
 $('#avQr').innerHTML = `<button class="av-btn av-go" id="avCont">${G.fuel <= 0 ? 'Seguir…' : 'Continuar ▶'}</button>`;
 const c = $('#avCont'); if (c) setTimeout(() => { try { c.focus({preventScroll: true}) } catch (e) {} }, 40);
 const tt = $('#avQt'); if (tt) tt.textContent = '';
}
function cont() {
 if (!G || G.state !== 'ask' || !G.answered) return;
 ovClose();
 const g = G.gates[G.gateIdx]; g.passed = true; g.open = true; G.gateIdx++;
 if (G.fuel <= 0) { G.fuel = 0; fail(); return }
 if (G.lastOk) { G.boost = 2.5; pop('¡Turbo!') }
 G.state = 'drive';
}
function done() {
 G.state = 'done';
 const n = G.s.gates, st = G.ok === n ? 3 : G.ok >= n - 1 ? 2 : 1, xp = api.stageDone(G.i, {stars: st, ok: G.ok, n}), last = G.i === STAGES.length - 1, p = G.s.photo;
 api.sfx('win'); if (last) fireworks();
 ov(`<div class="av-card"><h2>${last ? '¡Viaje completo!' : '¡Etapa superada!'}</h2><p class="av-stars" aria-label="${st} de 3 estrellas">${starsTxt(st)}</p>
 <figure class="av-post"><img src="img/${p[0]}.jpg" alt="${esc(p[1])}" onerror="this.parentNode.remove()"><figcaption>${esc(p[1])}</figcaption></figure>
 ${api.say(G.s.end[0], G.s.end[1])}
 <p class="av-sub">Aciertos ${G.ok} de ${n} · ☕ ${G.cafes} · ⭐ ${G.sellos} · +${xp} puntos de viaje</p>
 <div class="av-row">${last ? '' : `<button class="av-btn av-go" data-s="${G.i + 1}">Siguiente etapa ▶</button>`}<button class="av-btn alt${last ? ' av-go' : ''}" data-s="${G.i}">Repetir etapa</button><button class="av-btn alt" id="avMap">🗺 Mapa</button></div></div>`);
}
function fail() {
 G.state = 'fail'; api.sfx('bad');
 ov(`<div class="av-card"><h2>¡Avería! Sin gasolina</h2><p class="av-sub">Llevabas ${G.ok} aciertos en esta etapa. Los puntos de viaje que has ganado se quedan.</p>
 ${api.say('zapico', 'Te remolco yo, que de autobuses averiados sé un rato.')}
 <div class="av-row"><button class="av-btn av-go" data-s="${G.i}">Reintentar etapa</button><button class="av-btn alt" id="avMap">🗺 Mapa</button></div></div>`);
}
function pause() {
 if (!G || G.state !== 'drive') return;
 G.state = 'pause';
 ov(`<div class="av-card"><h2>Pausa</h2><p class="av-sub">${G.s.t} · ${G.ok} aciertos · ⛽ ${Math.round(G.fuel)}</p><div class="av-row"><button class="av-btn av-go" id="avResume">Continuar ▶</button><button class="av-btn alt" id="avMap">🗺 Mapa</button></div></div>`);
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
 if (o.kind === 'cafe') { G.cafes++; G.fuel = Math.min(100, G.fuel + 6); o.gone = true; pop('+1 ☕  +6 ⛽'); api.sfx('coin') }
 else if (o.kind === 'sello') { G.sellos++; o.gone = true; pop('+1 ⭐'); api.sfx('coin') }
 else { G.fuel -= 12; o.fly = {t: 0, vx: (o.x >= van.position.x ? 1 : -1) * 6}; G.shake = .4; pop(OBM[o.name] + '  −12 ⛽', true); api.sfx('hit') }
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
  if (g && !g.passed && g.d - G.dist <= 7.2) { G.dist = g.d - 7.2; G.speed = 0; ask() }
  else if (!g && G.dist >= G.finish) done();
  else if (G.fuel <= 0) { G.fuel = 0; fail() }
 }
 if (G.state === 'ask' && !G.answered) {
  G.qLeft -= dt;
  const b = $('#avQb'); if (b) b.style.width = Math.max(0, G.qLeft / 45 * 100) + '%';
  const t = $('#avQt'); if (t) t.textContent = Math.ceil(Math.max(0, G.qLeft)) + ' s';
  if (G.qLeft <= 0) answerQ(-1);
 }
 spawn();
 const vx = van.position.x, drive = G.state === 'drive';
 for (const o of G.objs) {
  o.m.position.z = -(o.d - G.dist);
  if (o.spin) o.m.rotation.y += dt * 2.5;
  if (o.bob) o.m.position.y = 1 + Math.sin(time * 3 + o.d) * .2;
  if (o.fly) { o.fly.t += dt; const t = o.fly.t; o.m.position.y = 7 * t - 9 * t * t; o.m.position.x = o.x + o.fly.vx * t; o.m.rotation.x += dt * 8; if (t > 1.2) o.gone = true }
  if (o.gate && o.gate.open && o.m.userData.piv) { const p = o.m.userData.piv; p.rotation.z += (1.4 - p.rotation.z) * Math.min(1, dt * 6) }
  if (drive && !o.hit && (o.kind === 'cafe' || o.kind === 'sello' || o.kind === 'obst')) { const z = o.d - G.dist; if (z < 2.6 && z > -2.4 && Math.abs(o.x - vx) < 1.6) { o.hit = true; hit(o) } }
 }
 G.objs = G.objs.filter(o => { if (o.gone || o.d < G.dist - 25) { drop(o); return false } return true });
 const tx = LX[G.lane];
 van.position.x += (tx - van.position.x) * Math.min(1, dt * 8);
 van.rotation.y = (van.position.x - tx) * .08;
 van.position.y = G.speed > 1 ? Math.abs(Math.sin(time * 14)) * .04 : 0;
 roadT.offset.y += G.speed * dt / 10;
 const sh = G.shake > 0 ? (Math.random() - .5) * G.shake : 0; G.shake = Math.max(0, G.shake - dt);
 cam.position.x += (van.position.x * .6 - cam.position.x) * Math.min(1, dt * 4) + sh;
 cam.position.y = CY + sh * .5; cam.position.z = CZ;
 const fov = 60 + Math.min(14, G.speed * .35);
 if (Math.abs(cam.fov - fov) > .05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 3); cam.updateProjectionMatrix() }
 cam.lookAt(van.position.x * .35, 1.5, -16);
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
 if (b.classList.contains('av-opt')) return answerQ(+b.dataset.i);
 if (b.dataset.src) { api.setSrc(b.dataset.src); ovEl.querySelectorAll('[data-src]').forEach(x => x.setAttribute('aria-pressed', x === b)); return }
 if (b.dataset.s != null) return intro(+b.dataset.s);
 switch (b.id) {
  case 'avStart': return countdown();
  case 'avCont': return cont();
  case 'av5050': return fifty();
  case 'avSkip': return answerQ(-1);
  case 'avResume': ovClose(); G.state = 'drive'; return;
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
 if (G.state === 'ask' && !G.answered) { const j = '1234abcd'.indexOf(k.toLowerCase()); if (j >= 0 && j % 4 < G.cur.oh.length) { const b = ovEl.querySelector(`.av-opt[data-i="${j % 4}"]`); if (b && !b.disabled) { answerQ(j % 4); e.preventDefault() } } }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause() });

return {
 start() { if (on) return; on = true; size(); if (!G) lobby(); last = performance.now(); raf = requestAnimationFrame(loop) },
 stop() { if (!on) return; pause(); on = false; cancelAnimationFrame(raf) }
};
};
