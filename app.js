import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================
   DATA
   ============================================================ */
const BOM = [
  { id: 'mirror', item: 'Espelhos de PRIMEIRA SUPERFÍCIE (vidro 2 mm, alumínio reforçado ≥94%)', spec: '4 painéis de ≥156×102 mm (cortar: 2× 64×102 internos, 2× 109×102 externos). Aceita 100–102 mm de altura.', price: [120, 320],
    links: [['eBay — "first surface mirror" (vários tamanhos)', 'https://www.ebay.com/itm/116274357540'], ['Fruugo — 156×102 mm projector FSM', 'https://www.fruugo.pt/156x102mm-optical-front-surface-mirror-ghosting-fidelity-projector-replacement/p-466862088-980244962'], ['AliExpress — buscar "front surface mirror 2mm 156x102"', 'https://www.aliexpress.com/w/wholesale-first-surface-mirror.html'], ['Brasil — óptica industrial (anúncio)', 'https://www.solutudo.com.br/classificados/espelhos-opticos-de-primeira-superficie-420699'], ['Mercado Livre — buscar "espelho primeira superfície"', 'https://lista.mercadolivre.com.br/espelho-primeira-superficie']],
    note: 'Alternativa mais leve e barata: acrílico de 1ª superfície 94% (twowaymirrors.com) — risca fácil e pode ondular; use só se for vidro indisponível. NUNCA espelho comum.' },
  { id: 'clamp', item: 'Rod clamp 15 mm ou 19 mm com rosca 1/4"-20 ou 3/8"', spec: '1 clamp simples (ou bracket duplo). Vai parafusado no pé do estator.', price: [60, 180],
    links: [['Adorama — CAMVATE 19 mm single rod clamp (≈US$ 10)', 'https://www.adorama.com/cmvc1856.html'], ['Adorama — CAMVATE 19 mm dual-rod bracket (≈US$ 22)', 'https://www.adorama.com/cmvc2357.html'], ['CAMVATE — clamp 19 mm + bucha 15 mm', 'https://m.camvate.com/products/camvate-19mm-rod-clamp-15mm-reduction-bushing-3681'], ['Magalu — marca CAMVATE (importado)', 'https://www.magazineluiza.com.br/marcas/camvate'], ['Mercado Livre — "rod clamp 15mm"', 'https://lista.mercadolivre.com.br/rod-clamp-15mm']],
    note: 'Se você já tem rods de 15 mm LWS, pegue o clamp de 15. O pé tem furos para 1/4" (Ø6,6) e 3/8" (Ø9,8).' },
  { id: 'screws', item: 'Kit de parafusos M3 + porcas + 2 recartilhados', spec: '30× M3×8 · 10× M3×12 · 12 porcas M3 · 2 thumbscrews M3×10 · 1× 1/4"-20×16 mm', price: [30, 60],
    links: [['Mercado Livre — "kit parafuso allen M3 sortido"', 'https://lista.mercadolivre.com.br/kit-parafuso-allen-m3-sortido'], ['Mercado Livre — "parafuso recartilhado M3"', 'https://lista.mercadolivre.com.br/parafuso-recartilhado-m3'], ['Mercado Livre — "insert rosca M3 impressão 3D" (opcional)', 'https://lista.mercadolivre.com.br/insert-rosca-m3-impressao-3d']],
    note: 'Auto-atarraxantes para plástico (tipo "PT") seguram melhor que métricos em furo de 2,6 mm. Inserts M3 são o upgrade.' },
  { id: 'velvet', item: 'Veludo / flocado adesivo preto', spec: '1 folha A3 (ou 2 A4). Forra o interior contra reflexos.', price: [20, 45],
    links: [['Mercado Livre — "veludo adesivo preto"', 'https://lista.mercadolivre.com.br/veludo-adesivo-preto'], ['Mercado Livre — "flocado adesivo preto"', 'https://lista.mercadolivre.com.br/flocado-adesivo-preto']],
    note: 'Papel camurça preto também funciona (pior). Evite feltro grosso: solta fiapos nos espelhos.' },
  { id: 'filament', item: 'Filamento PETG preto fosco', spec: '~700 g (1 carretel de 1 kg).', price: [60, 120],
    links: [['Mercado Livre — "PETG preto 1kg"', 'https://lista.mercadolivre.com.br/filamento-petg-preto-1kg']],
    note: 'ASA se o rig vai pegar sol. PLA só para protótipo.' },
  { id: 'filters', item: 'Filtros 100 × 100 mm (opcional)', spec: 'ND / pro-mist / difusão — 2 estágios no rotor.', price: [80, 400], opt: true,
    links: [['Mercado Livre — "filtro 100x100 ND"', 'https://lista.mercadolivre.com.br/filtro-100x100-nd']],
    note: 'Qualquer sistema 100 mm (Cokin Z, NiSi, Haida, K&F). O original usa 4×5.65"; aqui é 100 mm para caber no anel Ø150.' },
  { id: 'stepup', item: 'Anel step-up (se a lente tem rosca < 72 mm)', spec: 'ex.: 67→72 ou 67→77, para encostar no redutor.', price: [15, 40], opt: true,
    links: [['Mercado Livre — "anel step up 67-72"', 'https://lista.mercadolivre.com.br/anel-step-up-67-72']], note: '' },
  { id: 'motor', item: 'Motor de follow focus 0.8 MOD (opcional)', spec: 'Tilta Nucleus-N / SmallRig / DJI Focus Pro — para girar o anel remotamente.', price: [900, 3000], opt: true,
    links: [['B&H — gears 0.8 MOD / follow focus', 'https://www.bhphotovideo.com/c/buy/Lens-Gear-Rings/ci/18498']], note: 'O rotor já tem engrenagem de 190 dentes 0.8 MOD. O motor fixa em outro rod clamp ao lado.' },
];

const STEPS = [
  { title: 'Unir as duas metades do corpo', s3d: 0, parts: ['body_right', 'body_left', 'joint_plate_floor'], screws: '4× M3×8 + 4 porcas (placa inferior) · 2× M3×12 + 2 porcas (parede traseira)', img: 0,
    text: ['Encoste as metades pela linha central. A placa <code>joint_plate_floor</code> vai por baixo do piso, sobre a emenda, com 4 parafusos M3 e porcas por dentro da caixa.', 'Na parede traseira há dois furos junto à emenda (acima e abaixo da porta): passe M3×12 com porca.', 'Confira com esquadro: as duas paredes laterais a 45° devem ficar simétricas e o piso plano. Se houver degrau na emenda, lixe antes de prosseguir.'],
    tip: 'Deixe o veludo para depois do rotor e do estator — assim você não suja a cola com rebarbas.' },
  { title: 'Fixar o rotor na parede traseira', s3d: 1, parts: ['rotor'], screws: '4× M3×12 (de dentro da caixa, nos furos de rosca Ø2,6 do rotor)', img: 1,
    text: ['O rotor é o cilindro com as duas fendas de filtro, a engrenagem e o flange. Ele encosta na face <b>externa</b> da parede traseira, com a face das fendas voltada para a caixa e as fendas abertas para cima.', 'Alinhe a porta Ø86 do rotor com o furo da parede (eles têm o mesmo centro) e os 4 furos. Parafuse de dentro da caixa, pela frente aberta.', 'As fendas de filtro ficam <b>atrás</b> da parede: os filtros entram por cima, pelas aberturas no topo do rotor.'],
    warn: 'Os parafusos M3×12 não podem passar de 10 mm dentro do rotor, senão furam a fenda do filtro. Use arruela se precisar.' },
  { title: 'Fechar o estator em volta do flange e fixar o rod clamp', s3d: 2, parts: ['stator_top', 'stator_bottom', 'reducer_82'], screws: '4× M3×12 + 4 porcas (orelhas) · 1× 1/4"-20 (rod clamp)', img: 2,
    text: ['As duas metades do estator formam um anel com um canal interno. O flange do rotor (o disco maior, atrás) entra nesse canal: posicione a metade inferior (a do pé) por baixo, a superior por cima, e feche pelas orelhas laterais.', 'Gire a caixa: deve rodar com atrito leve e uniforme. Travando: lixe o diâmetro do flange. Folgando: uma volta de fita PTFE no canal.', 'Parafuse o rod clamp no pé (1/4"-20 no furo central Ø6,6, ou 3/8" no furo Ø9,8). O anel redutor escolhido (82/77/72) encaixa por pressão no rebaixo atrás do rotor — ou nenhum, para lentes de 86 mm.'],
    tip: 'Numere as orelhas: ao abrir para manutenção, monte sempre do mesmo lado.' },
  { title: 'Forrar o interior com veludo', s3d: 2, parts: [], screws: '—', img: 2,
    text: ['Recorte o veludo adesivo em: piso (trapézio, deixando 2 mm livres dos furos dos pivôs e dos parafusos da gaveta), as duas paredes a 45°, a face interna de cada tampa (recorte em volta da fenda e do furo do pivô) e o painel frontal da gaveta do V.', 'Deixe o entorno do furo da porta sem veludo (a lente encosta ali).', 'Pressione bem as bordas; fiapos soltos vão parar nos espelhos.'],
    tip: 'Forre também a face traseira dos trilhos dos quadros externos (a parte que fica entre o espelho e a parede).' },
  { title: 'Preparar e instalar os espelhos externos', s3d: 3, parts: ['outer_frame_right', 'outer_frame_left', 'glass_outer_right', 'glass_outer_left', 'pin_bottom_right', 'pin_bottom_left', 'pin_top_right', 'pin_top_left'], screws: '2 porcas M3 (abas) · 2× M3×8 (retentores do vidro)', img: 3,
    text: ['Em cada quadro em C: coloque uma <b>porca M3</b> no bolso sextavado da aba do trilho superior (a aba virada para dentro da caixa). Encaixe o <b>pino curto</b> no furo redondo do trilho inferior e o <b>pino em D</b> (longo) no furo em D do trilho superior — a face plana do pino casa com a do furo.', 'Deslize o vidro de 109×102 pela ponta frontal do quadro, com a face espelhada voltada para a <b>frente/centro</b> da caixa (o lado da aba). Rosqueie o M3×8 retentor na ponta frontal do trilho inferior para o vidro não sair.', 'Leve o quadro para dentro da caixa pela frente, inclinado a 45° como na imagem, e pouse o pino inferior no furo do piso (o furo fica no centro da diagonal). O quadro deve girar levemente em torno do pino.'],
    warn: 'Retire o filme protetor do espelho só agora, puxando pela borda, sem tocar na superfície. Não limpe com pano seco.' },
  { title: 'Montar a gaveta do V interno', s3d: 4, parts: ['inner_frame', 'glass_inner_right', 'glass_inner_left', 'inner_top'], screws: '2× M3×8 (trilho superior) · 2× M3×8 (fixação no piso, por baixo)', img: 4,
    text: ['Coloque os dois vidros de 64×102 nas ranhuras do <code>inner_frame</code>, por cima, com as faces espelhadas voltadas para <b>fora</b> do V (para a lente e para os espelhos externos). As pontas se encontram no vértice — deixe-as encostar; um chanfro leve nas bordas do vértice (lixa 400) reduz a linha visível.', 'Parafuse o <code>inner_top</code> nos dois postes (2× M3×8). Empurre a gaveta pela frente da caixa até o vértice encostar na parede traseira, centrada na porta.', 'Por baixo do piso, 2× M3×8 entram nos furos de rosca do trilho inferior e fixam a gaveta.'],
    tip: 'O painel frontal da gaveta fecha a boca do V: é a "face" do aparelho. Se quiser gravar um nome, é nele (parâmetro no .py).' },
  { title: 'Tampas e postes', s3d: 5, parts: ['lid_right', 'lid_left', 'lid_joint_strip', 'post_0', 'post_1', 'post_2', 'post_3'], screws: '6× M3×8 (pilares) · 4× M3×8 + 4 porcas (tira) · 4× M3×8 (postes)', img: 5,
    text: ['Passe as tampas pelos pinos em D (eles atravessam o furo Ø6,6) e parafuse nos 3 pilares de cada metade. Una as tampas com a <code>lid_joint_strip</code> por cima (4× M3 + porcas por baixo).', 'Os 4 postes recartilhados vão nos cantos frontais, parafusados por baixo da tampa.', 'Verifique que cada pino em D sobressai ~8 mm acima da tampa e gira livre com o quadro.'],
    warn: 'A escala gravada fica em cima; a fenda em arco deve ficar sobre a aba do quadro (olhe pela fenda: a porca M3 tem que aparecer).' },
  { title: 'Alavancas e trava de convergência', s3d: 6, parts: ['lever_right', 'lever_left'], screws: '2 parafusos recartilhados M3×10', img: 6,
    text: ['Encaixe cada alavanca no pino em D (a face plana orienta). A ponta aponta para a escala; o furo do meio fica sobre a fenda em arco.', 'Passe o parafuso recartilhado pelo furo da alavanca e pela fenda até a porca presa na aba do quadro. Apertar = travar a convergência; soltar meia volta = ajustar.', 'Mova cada alavanca de −8 a +8: o espelho externo deve girar sem raspar na parede. Se raspar no extremo, lixe 1 mm da ponta frontal do quadro.'],
    tip: 'Uma gota de graxa de silicone no furo da tampa deixa o giro suave e sem folga.' },
  { title: 'Checagem final', s3d: 6, parts: [], screws: '—', img: 6,
    text: ['Gire a caixa 360° no anel: nada pode raspar; o cabo do motor (se houver) passa por fora.', 'Olhe pela porta, por trás: você deve ver as duas metades do V preenchendo o círculo, sem borda de plástico à vista no centro.', 'Olhe pela frente de cada canal: o espelho externo deve refletir o V, e o V refletir a porta (um círculo). Se vir plástico, um vidro está fora da ranhura.', 'Pese: ~900 g montado com vidros. Confira que o rod clamp aguenta em balanço.'],
    tip: 'Guarde com um pano de microfibra solto dentro da caixa, nunca pressionando os espelhos.' },
  { title: 'Alinhar na câmera', s3d: 6, parts: [], screws: '—', img: 6,
    text: ['Siga a seção <a href="#use">05 · Alinhe &amp; filme</a>: montar no rig, centrar a lente, zerar a convergência numa linha vertical distante e anotar o offset da escala.', 'Primeiro teste: lente 85 mm f/2, convergência +1,5°, pessoa a 2 m com fundo a 10 m. As duas vistas da pessoa coincidem; o fundo aparece duplicado.'],
    tip: 'Fotografe a escala de cada lado quando acertar um look — a mecânica é repetível, igual ao original.' },
];

const MAT_DEF = {
  body: { color: 0x2c2c32, roughness: 0.6, metalness: 0.15 },
  lid: { color: 0x3a3a41, roughness: 0.5, metalness: 0.2 },
  frame: { color: 0xa07c3a, roughness: 0.5, metalness: 0.3 },
  rotor: { color: 0x4c4c55, roughness: 0.45, metalness: 0.4 },
  stator: { color: 0x66666f, roughness: 0.45, metalness: 0.4 },
  glass: { color: 0x9fd4ff, roughness: 0.12, metalness: 0.65, envMapIntensity: 1.8 },
  lever: { color: 0xd8482f, roughness: 0.45, metalness: 0.2 },
  pin: { color: 0xcfd0d4, roughness: 0.3, metalness: 0.85 },
  post: { color: 0x7f7f86, roughness: 0.4, metalness: 0.5 },
  reducer: { color: 0x74747d, roughness: 0.45, metalness: 0.4 },
  plate: { color: 0x4d4d55, roughness: 0.5, metalness: 0.3 },
};
const GLASS_TITLE = { glass_outer_right: 'Espelho externo direito — vidro 1ª superfície 109×102×2', glass_outer_left: 'Espelho externo esquerdo — vidro 1ª superfície 109×102×2', glass_inner_right: 'Espelho interno direito — vidro 1ª superfície 64×102×2', glass_inner_left: 'Espelho interno esquerdo — vidro 1ª superfície 64×102×2' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('stemirax.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('stemirax.' + k, JSON.stringify(v)); } catch { } },
};
const fmtBRL = n => 'R$ ' + Math.round(n).toLocaleString('pt-BR');

/* ============================================================
   3D VIEWER
   ============================================================ */
class Viewer {
  constructor(canvas, { autoRotate = false } = {}) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.05;
    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.camera = new THREE.PerspectiveCamera(32, 1, 1, 6000);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.08;
    this.controls.autoRotate = autoRotate; this.controls.autoRotateSpeed = 0.7;
    const hemi = new THREE.HemisphereLight(0xffffff, 0x222228, 0.5); this.scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(200, 400, 300); this.scene.add(key);
    const fill = new THREE.DirectionalLight(0xbfd8ff, 0.5); fill.position.set(-300, 100, -200); this.scene.add(fill);
    this.visible = true; this.alive = true;
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas.parentElement);
    this.io = new IntersectionObserver(e => { this.visible = e[0].isIntersecting; }, { threshold: 0.02 }); this.io.observe(canvas.parentElement);
    this.resize();
    this.onFrame = null;
    const loop = () => { if (!this.alive) return; requestAnimationFrame(loop); if (!this.visible) return; this.controls.update(); if (this.onFrame) this.onFrame(performance.now()); this.renderer.render(this.scene, this.camera); };
    loop();
  }
  resize() { const el = this.canvas.parentElement; const w = el.clientWidth || 600, h = el.clientHeight || 450; this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  fit(obj, dir = new THREE.Vector3(-0.9, 0.55, 0.9), pad = 1.15) {
    obj.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(obj); const c = box.getCenter(new THREE.Vector3()); const r = box.getSize(new THREE.Vector3()).length() / 2;
    const dist = r * pad / Math.sin(THREE.MathUtils.degToRad(this.camera.fov / 2));
    this.camera.position.copy(c).add(dir.clone().normalize().multiplyScalar(dist));
    this.camera.near = dist / 100; this.camera.far = dist * 20; this.camera.updateProjectionMatrix();
    this.controls.target.copy(c); this.controls.update();
    this.home = { pos: this.camera.position.clone(), tgt: c.clone() };
  }
  reset() { if (!this.home) return; this.camera.position.copy(this.home.pos); this.controls.target.copy(this.home.tgt); this.controls.update(); }
  dispose() { this.alive = false; this.ro.disconnect(); this.io.disconnect(); this.controls.dispose(); this.renderer.dispose(); }
}

function makeMat(cat) { return new THREE.MeshStandardMaterial({ ...(MAT_DEF[cat] || MAT_DEF.body) }); }

function buildModel(geos, nodesInfo) {
  const root = new THREE.Group(); root.rotation.x = -Math.PI / 2;   // CAD Z-up -> three Y-up
  const rot = new THREE.Group(); rot.position.set(0, 0, 54); root.add(rot);
  const fixed = new THREE.Group(); root.add(fixed);
  const nodes = {};
  for (const [name, info] of Object.entries(nodesInfo)) {
    const g = geos[name]; if (!g) continue;
    const mesh = new THREE.Mesh(g, makeMat(info.cat)); mesh.name = name;
    const isFixed = name.startsWith('stator');
    const base = isFixed ? new THREE.Vector3(0, 0, 0) : new THREE.Vector3(0, 0, -54);
    mesh.position.copy(base); (isFixed ? fixed : rot).add(mesh);
    if (info.step < 0) mesh.visible = false;
    nodes[name] = { mesh, info, base, explode: new THREE.Vector3(...info.explode) };
  }
  return { root, rot, nodes };
}
function setExplode(model, t) { for (const n of Object.values(model.nodes)) n.mesh.position.copy(n.base).addScaledVector(n.explode, t * 1.2); }

/* ============================================================
   OPTICS SIMULATOR (2D, same geometry as the CAD)
   ============================================================ */
const S2 = Math.SQRT1_2;
const G = { IN_L: 66, AY: 6, OB: [51, 6], OL: 125, YF: 98, WX0: 67.2, WOFF: 4.24, WALL: 3, PORT: 86, LENS_Y: -36 };
const dIn = G.IN_L * S2;
const innerR = [[0, G.AY], [dIn, G.AY + dIn]], innerL = [[0, G.AY], [-dIn, G.AY + dIn]];
const OC = [G.OB[0] + G.OL * S2 / 2, G.OB[1] + G.OL * S2 / 2];
function outerSeg(side, deg) {
  const a = THREE.MathUtils.degToRad(side * deg);           // right: +deg CCW ; left: mirrored
  const c = [side * OC[0], OC[1]];
  const half = G.OL / 2;
  const dir = [side * S2, S2];
  const cos = Math.cos(a), sin = Math.sin(a);
  const rd = [dir[0] * cos - dir[1] * sin, dir[0] * sin + dir[1] * cos];
  return [[c[0] - rd[0] * half, c[1] - rd[1] * half], [c[0] + rd[0] * half, c[1] + rd[1] * half]];
}
function hitSeg(p, d, s) {
  const ex = s[1][0] - s[0][0], ey = s[1][1] - s[0][1];
  const det = d[0] * (-ey) - d[1] * (-ex); if (Math.abs(det) < 1e-9) return null;
  const rx = s[0][0] - p[0], ry = s[0][1] - p[1];
  const t = (rx * (-ey) - ry * (-ex)) / det, u = (d[0] * ry - d[1] * rx) / det;
  return (t > 1e-6 && u >= 0 && u <= 1) ? t : null;
}
function reflect(d, s) {
  const ex = s[1][0] - s[0][0], ey = s[1][1] - s[0][1], L = Math.hypot(ex, ey); const nx = -ey / L, ny = ex / L;
  const k = 2 * (d[0] * nx + d[1] * ny); return [d[0] - k * nx, d[1] - k * ny];
}
function trace(x0, thDeg, angL, angR, yEnd = G.YF + 90) {
  let p = [x0, G.LENS_Y], d = [Math.sin(thDeg * Math.PI / 180), Math.cos(thDeg * Math.PI / 180)];
  const pts = [p.slice()];
  let best = null;
  for (const [seg, side] of [[innerR, 1], [innerL, -1]]) { const t = hitSeg(p, d, seg); if (t != null && (!best || t < best[0])) best = [t, seg, side]; }
  if (!best) { pts.push([p[0] + d[0] * 60, p[1] + d[1] * 60]); return { ok: false, why: 'perde o V', pts, side: 0 }; }
  p = [p[0] + d[0] * best[0], p[1] + d[1] * best[0]]; pts.push(p.slice()); d = reflect(d, best[1]);
  const side = best[2]; const outer = outerSeg(side, side > 0 ? angR : angL);
  const t2 = hitSeg(p, d, outer);
  if (t2 == null) { pts.push([p[0] + d[0] * 70, p[1] + d[1] * 70]); return { ok: false, why: 'perde o externo', pts, side }; }
  p = [p[0] + d[0] * t2, p[1] + d[1] * t2]; pts.push(p.slice()); d = reflect(d, outer);
  if (d[1] <= 0.05) { pts.push([p[0] + d[0] * 40, p[1] + d[1] * 40]); return { ok: false, why: 'volta', pts, side }; }
  // blocked by inner mirror backs?
  for (const seg of [innerR, innerL]) { const t = hitSeg(p, d, seg); if (t != null) { pts.push([p[0] + d[0] * t, p[1] + d[1] * t]); return { ok: false, why: 'bate no V', pts, side }; } }
  // walls
  const tt = (yEnd - p[1]) / d[1];
  for (let s = 0; s <= 1; s += 0.05) { const q = [p[0] + d[0] * tt * s, p[1] + d[1] * tt * s]; if (q[1] <= G.YF && Math.abs(q[0]) > q[1] + G.WX0 - 1) { pts.push(q); return { ok: false, why: 'parede', pts, side }; } }
  pts.push([p[0] + d[0] * tt, p[1] + d[1] * tt]);
  return { ok: true, pts, side, exit: { p, d } };
}
function vignette(thDeg, angL, angR) { let ok = 0, n = 0; for (let x = -41; x <= 41; x += 2) { if (Math.abs(x) < 1) continue; n++; if (trace(x, thDeg, angL, angR).ok) ok++; } return ok / n; }

function initOptics() {
  const svg = $('#optics'); const NS = 'http://www.w3.org/2000/svg';
  const X = x => (x + 210).toFixed(1), Y = y => (232 - y).toFixed(1);
  const el = (t, a, parent = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); parent.appendChild(e); return e; };
  const poly = pts => pts.map(p => `${X(p[0])},${Y(p[1])}`).join(' ');
  // static scene
  const xb = G.WX0, xf = G.WX0 + G.YF, w = G.WOFF;
  el('polygon', { points: poly([[-xb - w, -3], [xb + w, -3], [xf + w, G.YF], [xf, G.YF], [xb, 0], [-xb, 0], [-xf, G.YF], [-xf - w, G.YF]]), fill: '#2b2b2e' });
  el('rect', { x: X(-75), y: Y(-3), width: 150, height: 13, fill: '#4a4a50' });
  el('rect', { x: X(-77), y: Y(-16), width: 154, height: 7, fill: '#5c5c64' });
  el('rect', { x: X(-92), y: Y(-23.5), width: 184, height: 12.5, fill: '#6a6a72' });
  el('rect', { x: X(-43), y: Y(-36), width: 86, height: 20, rx: 3, fill: '#9a9aa3' });
  el('text', { x: X(0), y: Y(-65), 'font-size': 8, 'text-anchor': 'middle', fill: '#555', 'font-family': 'Inter,Arial' }).textContent = 'LENTE · pupila Ø86';
  el('line', { x1: X(-dIn - 4), y1: Y(G.AY + dIn + 1.5), x2: X(dIn + 4), y2: Y(G.AY + dIn + 1.5), stroke: '#8a6d3b', 'stroke-width': 2.4 });
  for (const s of [innerR, innerL]) el('line', { x1: X(s[0][0]), y1: Y(s[0][1]), x2: X(s[1][0]), y2: Y(s[1][1]), stroke: '#4fc3f7', 'stroke-width': 3, 'stroke-linecap': 'round' });
  const gRays = el('g', {}); const gOuter = el('g', {}); const gMark = el('g', {});
  for (const side of [1, -1]) el('circle', { cx: X(side * OC[0]), cy: Y(OC[1]), r: 2.6, fill: '#c0392b' });
  el('text', { x: X(0), y: Y(G.YF + 80), 'font-size': 8, 'text-anchor': 'middle', fill: '#555', 'font-family': 'Inter,Arial' }).textContent = 'CENA →';
  const lbl = el('text', { x: X(0), y: Y(G.YF + 62), 'font-size': 9, 'text-anchor': 'middle', fill: '#c0392b', 'font-family': 'Inter,Arial', 'font-weight': 600 });

  const st = { mode: 'conv', conv: 0, L: 0, R: 0, lens: 85, field: 0 };
  const fovOf = f => Math.atan(18 / f) * 180 / Math.PI;
  const draw = () => {
    const angL = st.mode === 'conv' ? st.conv : st.L, angR = st.mode === 'conv' ? st.conv : st.R;
    gOuter.innerHTML = ''; gRays.innerHTML = ''; gMark.innerHTML = '';
    for (const side of [1, -1]) { const s = outerSeg(side, side > 0 ? angR : angL); el('line', { x1: X(s[0][0]), y1: Y(s[0][1]), x2: X(s[1][0]), y2: Y(s[1][1]), stroke: '#4fc3f7', 'stroke-width': 3, 'stroke-linecap': 'round' }, gOuter); }
    for (const x0 of [-39, -29, -19, -9, -3, 3, 9, 19, 29, 39]) {
      const r = trace(x0, st.field, angL, angR);
      const col = r.side < 0 ? '#ff7043' : (r.side > 0 ? '#ffb300' : '#999');
      el('polyline', { points: poly(r.pts), fill: 'none', stroke: r.ok ? col : '#9e9e9e', 'stroke-width': r.ok ? 1.2 : 0.9, 'stroke-dasharray': r.ok ? '' : '2 2', opacity: r.ok ? 0.95 : 0.8 }, gRays);
      if (!r.ok) { const q = r.pts[r.pts.length - 1]; el('circle', { cx: X(q[0]), cy: Y(q[1]), r: 1.6, fill: '#e53935' }, gRays); }
    }
    // convergence of chief rays (field 0)
    const a = trace(-18, 0, angL, angR), b = trace(18, 0, angL, angR);
    let distTxt = '∞', mark = null;
    if (a.ok && b.ok) {
      const p1 = a.exit.p, d1 = a.exit.d, p2 = b.exit.p, d2 = b.exit.d;
      const det = d1[0] * (-d2[1]) - d1[1] * (-d2[0]);
      if (Math.abs(det) > 1e-9) {
        const rx = p2[0] - p1[0], ry = p2[1] - p1[1];
        const t = (rx * (-d2[1]) - ry * (-d2[0])) / det;
        if (t > 0) { const q = [p1[0] + d1[0] * t, p1[1] + d1[1] * t]; const dm = (q[1] - G.YF) / 1000; distTxt = dm < 10 ? dm.toFixed(2) + ' m' : '> 10 m'; mark = q; }
        else distTxt = 'divergem';
      }
    }
    if (mark && mark[1] < G.YF + 85) { el('circle', { cx: X(mark[0]), cy: Y(mark[1]), r: 4, fill: 'none', stroke: '#c0392b', 'stroke-width': 1.5 }, gMark); el('circle', { cx: X(mark[0]), cy: Y(mark[1]), r: 1.5, fill: '#c0392b' }, gMark); lbl.textContent = 'convergem aqui'; }
    else lbl.textContent = mark ? `convergem a ${distTxt} (fora do desenho)` : (distTxt === 'divergem' ? 'vistas divergem (modo aberto)' : 'vistas paralelas');
    $('#roDist').textContent = distTxt;
    $('#roVig0').textContent = Math.round(vignette(0, angL, angR) * 100) + '%';
    const fe = fovOf(st.lens); const v = (vignette(fe, angL, angR) + vignette(-fe, angL, angR)) / 2;
    $('#roVigE').textContent = Math.round(v * 100) + '%';
    $('#convVal').textContent = (st.conv > 0 ? '+' : '') + st.conv + '°'; $('#lVal').textContent = st.L + '°'; $('#rVal').textContent = st.R + '°';
    $('#fieldVal').textContent = st.field + '°'; $('#lensVal').textContent = st.lens + ' mm';
  };
  $('#conv').oninput = e => { st.conv = +e.target.value; draw(); };
  $('#angL').oninput = e => { st.L = +e.target.value; draw(); };
  $('#angR').oninput = e => { st.R = +e.target.value; draw(); };
  $('#field').oninput = e => { st.field = +e.target.value; draw(); };
  $('#lens').onchange = e => { st.lens = +e.target.value; const f = Math.round(fovOf(st.lens)); $('#field').max = f; $('#field').min = -f; if (Math.abs(st.field) > f) { st.field = f; $('#field').value = f; } draw(); };
  $$('#modeSeg button').forEach(b => b.onclick = () => { $$('#modeSeg button').forEach(x => x.classList.remove('on')); b.classList.add('on'); st.mode = b.dataset.m; $('#lConv').style.display = st.mode === 'conv' ? '' : 'none'; $('#lL').style.display = $('#lR').style.display = st.mode === 'asym' ? '' : 'none'; draw(); });
  $('#lens').onchange({ target: $('#lens') });
  // convergence table
  const tb = $('#convTable tbody');
  for (const deg of [0.5, 1, 1.5, 2, 3, 4, 6, 8]) {
    const a = trace(-18, 0, deg, deg), b = trace(18, 0, deg, deg); let txt = '—';
    if (a.ok && b.ok) { const p1 = a.exit.p, d1 = a.exit.d, p2 = b.exit.p, d2 = b.exit.d; const det = d1[0] * (-d2[1]) - d1[1] * (-d2[0]); const rx = p2[0] - p1[0], ry = p2[1] - p1[1]; const t = (rx * (-d2[1]) - ry * (-d2[0])) / det; const q = [p1[0] + d1[0] * t, p1[1] + d1[1] * t]; txt = ((q[1] - G.YF) / 1000).toFixed(2) + ' m'; }
    const tr = document.createElement('tr'); tr.innerHTML = `<td class="num">+${deg}°</td><td class="num">${txt}</td>`; tb.appendChild(tr);
  }
}

/* ============================================================
   APP
   ============================================================ */
let PARTS = [], NODES = {}, GEOS = {};
const partById = id => PARTS.find(p => p.id === id);
const manualStep = p => (p.step >= 0 ? stepIndexFor3d(p.step) : 2);
function nodeTitle(name) {
  if (GLASS_TITLE[name]) return GLASS_TITLE[name];
  if (name.startsWith('post_')) return partById('corner_post_x4').title;
  if (name.startsWith('pin_bottom')) return partById('pin_bottom_x2').title;
  if (name.startsWith('pin_top')) return partById('pin_top_x2').title;
  if (name.startsWith('lever')) return partById('lever_x2').title;
  const p = partById(name); return p ? p.title : name;
}
function nodePartId(name) {
  if (name.startsWith('post_')) return 'corner_post_x4';
  if (name.startsWith('pin_bottom')) return 'pin_bottom_x2';
  if (name.startsWith('pin_top')) return 'pin_top_x2';
  if (name.startsWith('lever')) return 'lever_x2';
  return partById(name) ? name : null;
}

async function main() {
  initOptics();
  const [parts, nodes] = await Promise.all([fetch('parts.json').then(r => r.json()), fetch('nodes.json').then(r => r.json())]);
  PARTS = parts; NODES = nodes;
  renderCatalog(); renderBOM(); renderPrintTable(); renderDownloads(); initNav();
  const gltf = await new GLTFLoader().loadAsync('stemirax.glb');
  gltf.scene.traverse(o => { if (o.isMesh) { const n = o.name || o.parent?.name; o.geometry.computeVertexNormals(); GEOS[n] = o.geometry; } });
  $('#heroLoading').remove();
  initHero(); initSteps();
}

/* ---------- hero viewer ---------- */
function initHero() {
  const v = new Viewer($('#heroCanvas'), { autoRotate: true });
  const model = buildModel(GEOS, NODES); v.scene.add(model.root);
  v.fit(model.root, new THREE.Vector3(-0.8, 0.55, -1.0), 1.0);
  let explode = 0;
  $('#explode').oninput = e => { explode = +e.target.value; setExplode(model, explode); };
  $('#spin').oninput = e => { model.rot.rotation.y = THREE.MathUtils.degToRad(+e.target.value); $('#spinVal').textContent = e.target.value + '°'; };
  $('#tgLid').onclick = e => { const on = e.target.classList.toggle('on'); for (const n of Object.values(model.nodes)) if (n.info.step === 5 || n.info.step === 6) n.mesh.visible = on; };
  $('#tgAuto').onclick = e => { v.controls.autoRotate = e.target.classList.toggle('on'); };
  $('#tgReset').onclick = () => { v.reset(); $('#explode').value = 0; setExplode(model, 0); $('#spin').value = 0; model.rot.rotation.y = 0; $('#spinVal').textContent = '0°'; };
  // hover / click
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let hovered = null;
  const tip = $('#heroTip'); const canvas = $('#heroCanvas');
  const pick = ev => {
    const r = canvas.getBoundingClientRect(); mouse.x = ((ev.clientX - r.left) / r.width) * 2 - 1; mouse.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(mouse, v.camera);
    const meshes = Object.values(model.nodes).filter(n => n.mesh.visible).map(n => n.mesh);
    const hit = ray.intersectObjects(meshes, false)[0]; return hit ? hit.object : null;
  };
  canvas.addEventListener('pointermove', ev => {
    const m = pick(ev);
    if (hovered && hovered !== m) { hovered.material.emissive.setHex(0); }
    hovered = m;
    if (m) { m.material.emissive.setHex(0x5a3a00); tip.style.display = 'block'; tip.style.left = (ev.clientX - canvas.getBoundingClientRect().left) + 'px'; tip.style.top = (ev.clientY - canvas.getBoundingClientRect().top) + 'px'; tip.textContent = nodeTitle(m.name); canvas.style.cursor = nodePartId(m.name) ? 'pointer' : 'default'; }
    else { tip.style.display = 'none'; canvas.style.cursor = 'grab'; }
  });
  canvas.addEventListener('pointerleave', () => { if (hovered) hovered.material.emissive.setHex(0); hovered = null; tip.style.display = 'none'; });
  let downAt = null;
  canvas.addEventListener('pointerdown', ev => { downAt = [ev.clientX, ev.clientY]; });
  canvas.addEventListener('pointerup', ev => { if (!downAt || Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]) > 5) return; const m = pick(ev); const id = m && nodePartId(m.name); if (id) openModal(id); });
}

/* ---------- catalog + modal ---------- */
function renderCatalog() {
  const cat = $('#catalog'); const groups = { body: 'Corpo e tampas', frame: 'Espelhos', rotor: 'Anel giratório', misc: 'Pequenas' };
  const groupOf = p => (['body', 'lid', 'plate'].includes(p.cat) ? 'body' : p.cat === 'frame' ? 'frame' : ['rotor', 'stator', 'reducer'].includes(p.cat) ? 'rotor' : 'misc');
  const filt = $('#filters'); let cur = 'all';
  const draw = () => {
    cat.innerHTML = '';
    for (const p of PARTS) {
      if (cur !== 'all' && groupOf(p) !== cur) continue;
      const d = document.createElement('button'); d.type = 'button'; d.className = 'pcard';
      d.innerHTML = `<img src="img/part_${p.id}.jpg" alt="${p.title}" loading="lazy"><div class="b"><h4>${p.title}</h4><div class="m"><span>${p.dims[0]} × ${p.dims[1]} × ${p.dims[2]} mm</span><span>×${p.qty}</span></div><div class="m" style="margin-top:4px"><span>≈ ${p.grams} g · ${p.hours} h</span><span>passo ${manualStep(p) + 1}</span></div></div>`;
      d.onclick = () => openModal(p.id); cat.appendChild(d);
    }
  };
  filt.innerHTML = `<button class="chip acc" data-g="all">todas (${PARTS.length})</button>` + Object.entries(groups).map(([k, v]) => `<button class="chip" data-g="${k}">${v}</button>`).join('');
  $$('#filters button').forEach(b => b.onclick = () => { $$('#filters button').forEach(x => x.classList.remove('acc')); b.classList.add('acc'); cur = b.dataset.g; draw(); });
  draw();
}

let modalViewer = null;
function openModal(id) {
  const p = partById(id); if (!p) return;
  const modal = $('#modal'); modal.classList.add('open'); document.body.style.overflow = 'hidden';
  const info = $('#modalInfo');
  info.innerHTML = `<h3>${p.title}</h3><p class="sub">${p.desc}</p>
    <div class="kv"><span>Arquivo</span><code>${p.file.split('/').pop()}</code><span>Quantidade</span><b>${p.qty}</b><span>Dimensões (montagem)</span><b>${p.dims.join(' × ')} mm</b><span>Na mesa (impressão)</span><b>${p.print_dims.join(' × ')} mm</b><span>Orientação</span><b>${p.orient}</b><span>Suportes</span><b>${p.supports}</b><span>Perímetros / infill</span><b>${p.perims} / ${p.infill}%</b><span>Filamento (cada)</span><b>≈ ${p.grams} g · ${p.hours} h</b><span>Volume sólido</span><b>${p.vol} cm³</b><span>Entra no passo</span><b><a href="#monte" data-step="${manualStep(p)}">${manualStep(p) + 1} — ${STEPS[manualStep(p)].title}</a></b></div>
    <div class="ctas"><a class="btn primary sm" href="${p.file}" download>⬇ Baixar STL</a><a class="btn sm" href="stemirax_diy_completo.zip" download>ZIP completo</a></div>`;
  info.querySelector('[data-step]').onclick = () => { closeModal(); setStep(+info.querySelector('[data-step]').dataset.step); };
  if (modalViewer) { modalViewer.dispose(); modalViewer = null; }
  const v = modalViewer = new Viewer($('#modalCanvas'), { autoRotate: true });
  const root = new THREE.Group(); root.rotation.x = -Math.PI / 2; v.scene.add(root);
  const holder = new THREE.Group(); root.add(holder);
  const mesh = new THREE.Mesh(GEOS[p.node], makeMat(p.cat)); holder.add(mesh);
  const bed = new THREE.Group(); root.add(bed);
  const M = new THREE.Matrix4().fromArray(p.printM).transpose();   // row-major -> three (column-major)
  const setOrient = print => {
    holder.position.set(0, 0, 0); mesh.matrixAutoUpdate = true; mesh.position.set(0, 0, 0); mesh.rotation.set(0, 0, 0); mesh.updateMatrix();
    if (print) { mesh.applyMatrix4(M); }
    mesh.updateMatrix(); mesh.geometry.computeBoundingBox();
    const box = mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix); const c = box.getCenter(new THREE.Vector3());
    holder.position.set(-c.x, -c.y, print ? -box.min.z : -c.z);
    bed.clear();
    if (print) {
      const sx = box.max.x - box.min.x + 40, sy = box.max.y - box.min.y + 40;
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshStandardMaterial({ color: 0xdfe3ea, roughness: 0.9, metalness: 0 })); plane.position.z = -0.6; bed.add(plane);
      const grid = new THREE.GridHelper(Math.max(sx, sy), Math.round(Math.max(sx, sy) / 10), 0x8a8f99, 0xb8bcc6); grid.rotation.x = Math.PI / 2; grid.position.z = 0.05; bed.add(grid);
    }
    v.fit(root, new THREE.Vector3(-0.8, 0.6, -0.9), 1.05);
    $('#mOrientA').classList.toggle('on', !print); $('#mOrientP').classList.toggle('on', print);
  };
  setOrient(false);
  $('#mOrientA').onclick = () => setOrient(false); $('#mOrientP').onclick = () => setOrient(true); $('#mReset').onclick = () => v.reset();
  setTimeout(() => v.resize(), 50);
}
function closeModal() { $('#modal').classList.remove('open'); document.body.style.overflow = ''; if (modalViewer) { modalViewer.dispose(); modalViewer = null; } }
$('#modalClose').onclick = closeModal; $('#modal').addEventListener('click', e => { if (e.target === $('#modal')) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ---------- BOM ---------- */
function renderBOM() {
  const tb = $('#bom tbody'); const done = store.get('bom', {});
  let lo = 0, hi = 0;
  for (const b of BOM) {
    const tr = document.createElement('tr'); if (done[b.id]) tr.classList.add('done');
    tr.innerHTML = `<td><input type="checkbox" ${done[b.id] ? 'checked' : ''}></td><td><b>${b.item}</b>${b.opt ? ' <span class="chip">opcional</span>' : ''}${b.note ? `<div class="sub" style="margin-top:4px">${b.note}</div>` : ''}</td><td>${b.spec}</td><td class="links">${b.links.map(l => `<a href="${l[1]}" target="_blank" rel="noopener">${l[0]} ↗</a>`).join('')}</td><td class="num">${b.price[0]}–${b.price[1]}</td>`;
    tr.querySelector('input').onchange = e => { done[b.id] = e.target.checked; store.set('bom', done); tr.classList.toggle('done', e.target.checked); };
    tb.appendChild(tr);
    if (!b.opt) { lo += b.price[0]; hi += b.price[1]; }
  }
  $('#bomTotal').textContent = `${fmtBRL(lo)} – ${fmtBRL(hi)} (itens essenciais)`;
}

/* ---------- print table ---------- */
function renderPrintTable() {
  const tb = $('#printTable tbody'); const done = store.get('print', {});
  let g = 0, h = 0;
  for (const p of PARTS) {
    const tr = document.createElement('tr'); if (done[p.id]) tr.classList.add('done');
    tr.innerHTML = `<td><input type="checkbox" ${done[p.id] ? 'checked' : ''}></td><td><a href="#" data-id="${p.id}">${p.file.split('/').pop()}</a><div class="sub">${p.title}</div></td><td class="num">${p.qty}</td><td>${p.orient}</td><td>${p.supports}</td><td class="num">${p.perims} / ${p.infill}%</td><td class="num">${p.grams * p.qty}</td><td class="num">${(p.hours * p.qty).toFixed(1)}</td>`;
    tr.querySelector('input').onchange = e => { done[p.id] = e.target.checked; store.set('print', done); tr.classList.toggle('done', e.target.checked); };
    tr.querySelector('a').onclick = e => { e.preventDefault(); openModal(p.id); };
    tb.appendChild(tr); g += p.grams * p.qty; h += p.hours * p.qty;
  }
  $('#printTotal').textContent = `≈ ${Math.round(g)} g · ≈ ${Math.round(h)} h`;
}

/* ---------- downloads ---------- */
function renderDownloads() { $('#stlList').innerHTML = PARTS.map(p => `<a href="${p.file}" download>⬇ ${p.file.split('/').pop()} <span class="sub">(${p.grams} g)</span></a>`).join(''); }

/* ---------- steps ---------- */
let stepViewer = null, stepModel = null, cur = 0;
const stepIndexFor3d = s3d => STEPS.findIndex(s => s.s3d === s3d && s.parts.length);
function initSteps() {
  stepViewer = new Viewer($('#stepCanvas'));
  stepModel = buildModel(GEOS, NODES); stepViewer.scene.add(stepModel.root);
  stepViewer.fit(stepModel.root, new THREE.Vector3(-0.55, 0.9, -0.9), 1.0);
  $('#stepExplode').oninput = e => setExplode(stepModel, +e.target.value);
  $('#stepReset').onclick = () => stepViewer.reset();
  stepViewer.onFrame = t => { const k = 0.25 + 0.2 * Math.sin(t / 250); for (const n of Object.values(stepModel.nodes)) if (n.hl) n.mesh.material.emissiveIntensity = k; };
  const nav = $('#stepNav'); STEPS.forEach((s, i) => { const b = document.createElement('button'); b.textContent = i + 1; b.onclick = () => setStep(i); nav.appendChild(b); });
  $('#stepPrev').onclick = () => setStep(Math.max(0, cur - 1)); $('#stepNext').onclick = () => setStep(Math.min(STEPS.length - 1, cur + 1));
  $('#stepDone').onchange = e => { const d = store.get('steps', {}); d[cur] = e.target.checked; store.set('steps', d); refreshNav(); };
  setStep(store.get('curStep', 0));
}
function refreshNav() { const d = store.get('steps', {}); $$('#stepNav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!d[i] && i !== cur); }); }
function setStep(i) {
  cur = i; store.set('curStep', i); const s = STEPS[i];
  if (stepModel) for (const n of Object.values(stepModel.nodes)) {
    const st = n.info.step; const show = st >= 0 && st <= s.s3d; n.mesh.visible = show;
    n.hl = s.parts.includes(n.mesh.name); n.mesh.material.emissive.setHex(n.hl ? 0xf5b041 : 0x000000); n.mesh.material.emissiveIntensity = n.hl ? 0.35 : 0;
  }
  $('#stepContent').innerHTML = `<div class="kicker"><b>${i + 1}</b> de ${STEPS.length}</div><h3>${s.title}</h3>
    <div class="parts">${s.parts.length ? [...new Set(s.parts.map(n => nodeTitle(n).split(' — ')[0]))].map(t => `<span class="chip blue">${t}</span>`).join('') : '<span class="chip">sem peças novas</span>'}</div>
    <div class="screws">🔩 ${s.screws}</div>${s.text.map(t => `<p>${t}</p>`).join('')}${s.tip ? `<div class="callout ok"><b>Dica</b>${s.tip}</div>` : ''}${s.warn ? `<div class="callout red"><b>Atenção</b>${s.warn}</div>` : ''}`;
  $('#stepImg').src = `img/step_${s.img}.jpg`; $('#stepCap').textContent = `Passo ${i + 1}: ${s.title}`;
  $('#stepDone').checked = !!store.get('steps', {})[i]; refreshNav();
  $('#stepPrev').disabled = i === 0; $('#stepNext').disabled = i === STEPS.length - 1;
}

/* ---------- nav ---------- */
function initNav() {
  const links = $$('#nav a'); const secs = links.map(a => $(a.getAttribute('href')));
  const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); } }); }, { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(s => s && io.observe(s));
  addEventListener('scroll', () => { const h = document.documentElement; $('#progress').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%'; }, { passive: true });
}

main().catch(err => { console.error(err); const l = $('#heroLoading'); if (l) l.innerHTML = '<div>Não foi possível carregar o 3D (' + err.message + '). As imagens e o restante do manual continuam disponíveis.</div>'; });
