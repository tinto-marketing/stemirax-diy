import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================
   CONTENT
   ============================================================ */
const BOM = [
  { id: 'mirror', item: 'Espelhos de PRIMEIRA SUPERFÍCIE — vidro 2 mm, alumínio reforçado (≥ 94 %)', spec: '3 painéis de 156 × 102 mm. Cortar: 2 externos de 125 × 102 e 2 internos de 68 × 102 (os dois internos saem do mesmo painel).', price: [100, 280],
    links: [['eBay — "first surface mirror"', 'https://www.ebay.com/itm/116274357540'], ['Fruugo — 156 × 102 mm (reposição de projetor)', 'https://www.fruugo.pt/156x102mm-optical-front-surface-mirror-ghosting-fidelity-projector-replacement/p-466862088-980244962'], ['AliExpress — buscar "front surface mirror 156x102"', 'https://www.aliexpress.com/w/wholesale-first-surface-mirror.html'], ['Brasil — óptica industrial (anúncio)', 'https://www.solutudo.com.br/classificados/espelhos-opticos-de-primeira-superficie-420699'], ['Mercado Livre — "espelho primeira superfície"', 'https://lista.mercadolivre.com.br/espelho-primeira-superficie']],
    note: 'A altura precisa ser 101–102 mm e a espessura 2 mm. Se o seu vidro tiver 100 mm ou 3 mm, mude <code>MIR_H</code> / <code>GLASS_T</code> no arquivo .py antes de imprimir. Nunca use espelho comum de vidraçaria.' },
  { id: 'clamp', item: 'Rod clamp com rosca 1/4"-20 (15 mm LWS ou 19 mm studio)', spec: '1 clamp simples ou 1 bracket duplo, do diâmetro dos rods que você já usa.', price: [60, 180],
    links: [['Adorama — CAMVATE 19 mm single rod clamp', 'https://www.adorama.com/cmvc1856.html'], ['Adorama — CAMVATE 19 mm dual-rod bracket', 'https://www.adorama.com/cmvc2357.html'], ['CAMVATE — clamp 19 mm + bucha 15 mm', 'https://m.camvate.com/products/camvate-19mm-rod-clamp-15mm-reduction-bushing-3681'], ['Magalu — marca CAMVATE (importado)', 'https://www.magazineluiza.com.br/marcas/camvate'], ['Mercado Livre — "rod clamp 15mm"', 'https://lista.mercadolivre.com.br/rod-clamp-15mm']],
    note: 'Define qual pé imprimir: <code>stator_bottom_lws15</code> (furos a 0 e ±30 mm) ou <code>stator_bottom_studio19</code> (0 e ±52 mm).' },
  { id: 'screws', item: 'Parafusos M3, porcas e 2 recartilhados', spec: 'Veja a tabela ao lado: 26 parafusos + 12 porcas + 1 parafuso de 1/4".', price: [35, 70],
    links: [['Mercado Livre — "kit parafuso allen M3 sortido"', 'https://lista.mercadolivre.com.br/kit-parafuso-allen-m3-sortido'], ['Mercado Livre — "parafuso M3 cabeça chata"', 'https://lista.mercadolivre.com.br/parafuso-m3-cabeca-chata-allen'], ['Mercado Livre — "parafuso recartilhado M3"', 'https://lista.mercadolivre.com.br/parafuso-recartilhado-m3']],
    note: 'Um kit sortido de M3 (6–20 mm) cobre quase tudo; confira se vem cabeça chata (escareada) de 8 mm.' },
  { id: 'velvet', item: 'Veludo ou flocado adesivo preto', spec: '1 folha A3 (ou 2 A4).', price: [20, 45],
    links: [['Mercado Livre — "veludo adesivo preto"', 'https://lista.mercadolivre.com.br/veludo-adesivo-preto'], ['Mercado Livre — "flocado adesivo preto"', 'https://lista.mercadolivre.com.br/flocado-adesivo-preto']],
    note: 'Forra o interior contra reflexos. Evite feltro grosso: solta fiapos nos espelhos.' },
  { id: 'filament', item: 'Filamento PETG preto fosco', spec: '1 carretel de 1 kg (o projeto usa ~750 g).', price: [60, 120],
    links: [['Mercado Livre — "PETG preto 1kg"', 'https://lista.mercadolivre.com.br/filamento-petg-preto-1kg']], note: 'ASA se o rig vai pegar sol. PLA só para protótipo.' },
  { id: 'foam', item: 'EVA ou neoprene preto 3–5 mm (rosca de vedação da lente)', spec: 'Um disco de 110 mm com furo do diâmetro da lente.', price: [10, 25], opt: true,
    links: [['Mercado Livre — "placa EVA preto 5mm"', 'https://lista.mercadolivre.com.br/placa-eva-preto-5mm']], note: 'Fecha a luz entre a lente e o anel, como o "donut" de um matte box.' },
  { id: 'filters', item: 'Filtros de 100 mm (opcional)', spec: '100 × 100 ou 100 × 150 mm, 2 mm de espessura. Até 2.', price: [80, 400], opt: true,
    links: [['Mercado Livre — "filtro 100x100 ND"', 'https://lista.mercadolivre.com.br/filtro-100x100-nd']], note: 'Os de 100 × 150 ficam com 20 mm para fora e saem fácil. Nos de 100 × 100 cole uma abinha de fita gaffer no topo para puxar.' },
  { id: 'motor', item: 'Motor de follow focus 0.8 MOD (opcional)', spec: 'Para girar a caixa remotamente pela engrenagem do rotor (175 dentes).', price: [900, 3000], opt: true,
    links: [['B&H — follow focus / gears 0.8 MOD', 'https://www.bhphotovideo.com/c/buy/Lens-Gear-Rings/ci/18498']], note: 'O motor fica num segundo rod clamp, ao lado do estator.' },
];

const HARDWARE = [
  ['M3 × 8 cabeça chata (escareada)', 4, 'placa de união do piso'],
  ['M3 × 8 cabeça cilíndrica ou abaulada', 8, 'retentores dos vidros (2), gaveta por baixo (2), tira das tampas (4)'],
  ['M3 × 10', 4, 'tampas nos pilares'],
  ['M3 × 16', 2, 'orelhas do estator'],
  ['M3 × 20 cabeça abaulada', 6, 'pilha de filtros + rotor (4), tampa → gaveta (2)'],
  ['Recartilhado (thumbscrew) M3 × 12', 2, 'travas da convergência'],
  ['Porca M3 sextavada', 12, 'placa do piso (4), tira (4), estator (2), abas dos quadros (2)'],
  ['Parafuso 1/4"-20 × 16–20 mm', 1, 'pé do estator → rod clamp'],
];

const STEPS = [
  { title: 'Unir as duas metades do corpo', s3d: 0, parts: ['body_right', 'body_left', 'joint_plate_floor'], screws: '4 × M3 × 8 cabeça chata + 4 porcas',
    text: ['Coloque as 4 porcas nos alojamentos sextavados da <code>joint_plate_floor</code> (eles ficam virados para baixo).', 'Encoste as duas metades pela linha central, ponha a placa por baixo do piso, sobre a emenda, e passe os 4 parafusos de cabeça chata <b>por dentro</b> da caixa. As cabeças têm de ficar rentes ao piso: a gaveta do V desliza por cima delas.', 'Confira que o piso ficou plano e que as paredes traseiras estão alinhadas. A abertura da lente tem um "telhado" a 45° que vai até a borda de cima — é assim mesmo, para imprimir sem suporte.'],
    tip: 'Ainda não cole o veludo: primeiro monte o anel (passos 2 e 3).' },
  { title: 'Pilha de filtros e rotor', s3d: 1, parts: ['filter_spacer_1', 'filter_lip', 'filter_spacer_2', 'rotor'], screws: '4 × M3 × 20 cabeça abaulada',
    text: ['Atrás da parede traseira entram, nesta ordem: <b>espaçador</b> (2,8 mm), <b>lábio</b> (2 mm), <b>espaçador</b> e por último o <b>rotor</b>, com a engrenagem virada para trás. Os três "U" ficam com a abertura para cima.', 'Passe os 4 parafusos por dentro da caixa (2 em cada metade, ao lado da abertura da lente). Eles atravessam parede e placas e rosqueiam direto no plástico do rotor — aperte até encostar, sem forçar.', 'Entre a parede e o lábio fica a fenda do filtro 1; entre o lábio e o rotor, a do filtro 2. Teste com um filtro ou um cartão de 100 mm: tem de entrar por cima e parar no fundo do U.'],
    warn: 'Use cabeça abaulada (baixa). Uma cabeça cilíndrica alta pode raspar no poste do quadro do espelho externo.' },
  { title: 'Estator, pé e anel redutor', s3d: 2, parts: ['stator_top', 'stator_bottom_lws15', 'reducer_82'], screws: '2 × M3 × 16 + 2 porcas · 1 × 1/4"-20',
    text: ['As duas metades do estator abraçam o flange cônico do rotor (o "V" na parte de trás). Metade com o pé por baixo, metade com a coroa plana por cima; porcas nos poços sextavados de cima e parafusos M3 × 16 por baixo das orelhas.', 'Gire a caixa: tem de rodar com atrito leve e uniforme, sem folga. Travando → lixe o cone do rotor. Com folga → uma volta de fita PTFE no canal.', 'Parafuse o rod clamp por baixo do pé: o parafuso de 1/4" desce pelo furo da aba (centro, ou o furo que cai sobre o seu rod). O anel redutor entra por pressão no rebaixo atrás do rotor.'],
    tip: 'A aba do pé aponta para a câmera e passa por baixo da lente. Se o seu clamp for mais baixo que o previsto, calce com arruelas.' },
  { title: 'Forrar o interior com veludo', s3d: 2, parts: [], screws: '—',
    text: ['Recorte o veludo adesivo para: piso, as duas paredes a 45°, a face interna das tampas e o painel frontal da gaveta do V.', 'Deixe livres: o pino do pivô em cada canto traseiro, os furos de parafuso, uma faixa de 10 mm onde correm os trilhos dos quadros, e a região da fenda nas tampas.', 'Pressione bem as bordas — fiapo solto vai parar no espelho.'],
    tip: 'Forre também a face de trás do poste de cada quadro externo.' },
  { title: 'Espelhos externos', s3d: 3, parts: ['outer_frame_right', 'outer_frame_left', 'glass_outer_right', 'glass_outer_left'], screws: '2 porcas M3 · 2 × M3 × 8',
    text: ['Em cada quadro em C: empurre uma <b>porca M3</b> pela lateral da aba do trilho de cima, até ela ficar sob o furo.', 'Deslize o vidro de 125 × 102 pela ponta da frente, com a <b>face espelhada virada para o lado da aba</b>, até encostar no fundo. Rosqueie o M3 × 8 no furinho que atravessa a ponta do trilho de baixo: ele cruza a ranhura e não deixa o vidro sair.', 'Leve o quadro para dentro da caixa e encaixe o furo de baixo (na ponta de trás) no pino do piso, no canto traseiro. O quadro fica a ~45°, com a aba virada para o centro, e gira em torno desse pino.'],
    warn: 'Tire o filme protetor só agora, puxando pela borda. Não toque nem esfregue a face espelhada.' },
  { title: 'Gaveta do V interno', s3d: 4, parts: ['inner_frame', 'glass_inner_right', 'glass_inner_left', 'inner_top'], screws: '2 × M3 × 8 (por baixo do piso)',
    text: ['Desça os dois vidros de 68 × 102 nas ranhuras do <code>inner_frame</code>, com as faces espelhadas viradas para <b>fora</b> do V. As pontas se encontram no vértice.', 'Pouse o <code>inner_top</code> sobre os vidros (ranhuras para baixo). Ele só será preso no passo 7, pelos parafusos da tampa.', 'Empurre a gaveta pela frente da caixa, centrada, até os dois furos do piso alinharem com os furos do trilho (o vértice do V fica a 17 mm da parede traseira). Fixe por baixo com 2 × M3 × 8.'],
    tip: 'Um chanfro leve (lixa 400 molhada) nas duas arestas do vértice deixa a emenda quase invisível.' },
  { title: 'Tampas e pinos', s3d: 5, parts: ['lid_right', 'lid_left', 'lid_joint_strip', 'pin_top_right', 'pin_top_left'], screws: '4 × M3 × 10 · 2 × M3 × 20 · 4 × M3 × 8 + 4 porcas',
    text: ['Pouse cada tampa e parafuse nos dois pilares da sua metade (M3 × 10). Olhe pela fenda em arco: a porca da aba do quadro tem de aparecer.', 'Os dois M3 × 20 descem pela tampa, atravessam o <code>inner_top</code> e rosqueiam nos postes da gaveta: prendem tampa, trilho superior e gaveta de uma vez.', 'Una as tampas com a <code>lid_joint_strip</code> (parafusos por cima, porcas por baixo). Por último, empurre cada <code>pin_top</code> pelo furo do canto traseiro até encaixar no trilho de cima do quadro.'],
    warn: 'A escala gravada fica para cima e os números não são espelhados: cada tampa tem o seu lado.' },
  { title: 'Cursores e travas', s3d: 6, parts: ['cursor_right', 'cursor_left'], screws: '2 recartilhados M3 × 12',
    text: ['Pouse cada cursor sobre a fenda, com as duas guias de baixo dentro dela e a ponta virada para a escala.', 'Passe o parafuso recartilhado pelo cursor e pela fenda até pegar a porca da aba. Apertar = travar; meia volta solta = ajustar.', 'Leve cada cursor de −4 a +8: o espelho gira macio, sem raspar. No +8 a ponta da frente do quadro chega perto da borda da caixa — é o esperado.'],
    tip: 'Passe lápis branco na gravação da escala e limpe o excesso: os traços saltam.' },
  { title: 'Checagem final', s3d: 6, parts: [], screws: '—',
    text: ['Gire a caixa 360° no anel: nada raspa. Os rods não podem passar da parede traseira da caixa, senão ela bate neles ao girar.', 'Olhe pela abertura, por trás: você vê as duas metades do V preenchendo o círculo, cada uma mostrando um espelho externo.', 'Olhe pela frente de cada canal: o espelho externo mostra o V, e o V mostra a abertura da lente (um círculo claro). Se aparecer plástico no lugar, um vidro saiu da ranhura.'],
    tip: 'Guarde com um pano de microfibra solto dentro da caixa, sem encostar nos espelhos.' },
  { title: 'Alinhar na câmera', s3d: 6, parts: [], screws: '—',
    text: ['Siga a seção <a href="#use">05 · Alinhe &amp; filme</a>: montar no rig, centrar a lente, zerar a convergência numa linha vertical distante.', 'Primeiro teste: 85 mm em f/2, convergência +1,5, pessoa a 1,7 m com fundo a 10 m. A pessoa aparece inteira; o fundo, duplicado.'],
    tip: 'Fotografe a escala quando acertar um look: a mecânica é repetível.' },
];

const MAT_DEF = {
  body: { color: 0x2c2c32, roughness: 0.6, metalness: 0.15 }, lid: { color: 0x3c3c44, roughness: 0.5, metalness: 0.2 },
  frame: { color: 0xa07c3a, roughness: 0.5, metalness: 0.3 }, rotor: { color: 0x4c4c55, roughness: 0.45, metalness: 0.4 },
  stator: { color: 0x70707a, roughness: 0.45, metalness: 0.4 }, stage: { color: 0x8a5a2a, roughness: 0.55, metalness: 0.2 },
  glass: { color: 0x9fd4ff, roughness: 0.12, metalness: 0.65, envMapIntensity: 1.8 }, cursor: { color: 0xd8482f, roughness: 0.45, metalness: 0.2 },
  pin: { color: 0xcfd0d4, roughness: 0.3, metalness: 0.85 }, reducer: { color: 0x7c7c86, roughness: 0.45, metalness: 0.4 }, plate: { color: 0x50505a, roughness: 0.5, metalness: 0.3 },
};
const GLASS_TITLE = { glass_outer_right: 'Espelho externo direito — vidro 125 × 102 × 2', glass_outer_left: 'Espelho externo esquerdo — vidro 125 × 102 × 2', glass_inner_right: 'Espelho interno direito — vidro 68 × 102 × 2', glass_inner_left: 'Espelho interno esquerdo — vidro 68 × 102 × 2' };
const GROUPS = { corpo: 'Corpo e tampas', espelhos: 'Espelhos', anel: 'Anel e filtros' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('stemirax3.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('stemirax3.' + k, JSON.stringify(v)); } catch { } },
};
const fmtBRL = n => 'R$ ' + Math.round(n).toLocaleString('pt-BR');
const fmtNum = (n, d = 1) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

let PARTS = [], NODES = {}, GEOS = {}, META = null;
const partById = id => PARTS.find(p => p.id === id);
const nodePartId = name => (NODES[name] ? NODES[name].part : null);
const nodeTitle = name => GLASS_TITLE[name] || (nodePartId(name) ? partById(nodePartId(name)).title : name);

/* ============================================================
   3D VIEWER
   ============================================================ */
class Viewer {
  constructor(canvas, { autoRotate = false } = {}) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.15;
    this.scene = new THREE.Scene();
    this.scene.environment = new THREE.PMREMGenerator(this.renderer).fromScene(new RoomEnvironment(), 0.04).texture;
    this.camera = new THREE.PerspectiveCamera(30, 1, 1, 6000);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.08;
    this.controls.autoRotate = autoRotate; this.controls.autoRotateSpeed = 0.6;
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8880, 0.7));
    const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(250, 420, -300); this.scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.6); fill.position.set(-300, 120, 250); this.scene.add(fill);
    this.visible = true; this.alive = true; this.onFrame = null;
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas.parentElement);
    this.io = new IntersectionObserver(e => { this.visible = e[0].isIntersecting; }, { threshold: 0.02 }); this.io.observe(canvas.parentElement);
    this.resize();
    const loop = () => { if (!this.alive) return; requestAnimationFrame(loop); if (!this.visible) return; this.controls.update(); if (this.onFrame) this.onFrame(performance.now()); this.renderer.render(this.scene, this.camera); };
    loop();
  }
  resize() { const el = this.canvas.parentElement; const w = el.clientWidth || 600, h = el.clientHeight || 450; this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  fit(obj, dir = new THREE.Vector3(-0.8, 0.55, -1), pad = 1.0) {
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
const makeMat = cat => new THREE.MeshStandardMaterial({ ...(MAT_DEF[cat] || MAT_DEF.body) });

/* Model in CAD coordinates (Z up) under a root rotated to three's Y-up.
   rot = everything that turns with the box (about the optical axis); pivR/pivL = outer mirrors turning about their pivots. */
function buildModel() {
  const g = META.geom, zax = g.Z_AX;
  const root = new THREE.Group(); root.rotation.x = -Math.PI / 2;
  const rot = new THREE.Group(); rot.position.set(0, 0, zax); root.add(rot);
  const fixed = new THREE.Group(); root.add(fixed);
  const piv = { right: new THREE.Group(), left: new THREE.Group() };
  piv.right.position.set(g.PIV[0], g.PIV[1], -zax); piv.left.position.set(-g.PIV[0], g.PIV[1], -zax);
  rot.add(piv.right, piv.left);
  const nodes = {};
  for (const [name, info] of Object.entries(NODES)) {
    const geo = GEOS[name]; if (!geo) continue;
    const mesh = new THREE.Mesh(geo, makeMat(info.cat)); mesh.name = name;
    let parent = rot, base = new THREE.Vector3(0, 0, -zax);
    if (name.startsWith('stator')) { parent = fixed; base = new THREE.Vector3(0, 0, 0); }
    const m = name.match(/^(outer_frame|glass_outer|cursor)_(right|left)$/);
    if (m) { parent = piv[m[2]]; base = new THREE.Vector3(-parent.position.x, -parent.position.y, 0); }
    mesh.position.copy(base); parent.add(mesh);
    if (info.step < 0) mesh.visible = false;
    nodes[name] = { mesh, info, base, explode: new THREE.Vector3(...info.explode) };
  }
  return { root, rot, piv, nodes, setExplode(t) { for (const n of Object.values(nodes)) n.mesh.position.copy(n.base).addScaledVector(n.explode, t * 1.15); },
    setConv(l, r) { piv.right.rotation.z = THREE.MathUtils.degToRad(r); piv.left.rotation.z = -THREE.MathUtils.degToRad(l); },
    setSpin(deg) { rot.rotation.y = THREE.MathUtils.degToRad(deg); } };
}

/* ============================================================
   OPTICS SIMULATOR — same geometry as the CAD (meta.geom)
   ============================================================ */
function makeOptics() {
  const g = META.geom, D2R = Math.PI / 180;
  const innerR = [[0, g.AY], g.TIP], innerL = [[0, g.AY], [-g.TIP[0], g.TIP[1]]];
  const py = g.POST_Y, tx = g.TIP[0];
  const BLOCK = [[[-tx, py + 4], [tx, py + 4]], [[tx, py - 4], [tx, py + 4]], [[-tx, py - 4], [-tx, py + 4]]];
  const loc = (x, y, ang) => { const a = (45 + ang) * D2R; return [g.PIV[0] + x * Math.cos(a) - y * Math.sin(a), g.PIV[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  const outerSeg = (side, deg) => { const a = loc(-3, 1, deg), b = loc(g.OL - 3, 1, deg); return [[side * a[0], a[1]], [side * b[0], b[1]]]; };
  const hit = (p, d, s) => {
    const ex = s[1][0] - s[0][0], ey = s[1][1] - s[0][1], det = d[0] * (-ey) - d[1] * (-ex); if (Math.abs(det) < 1e-9) return null;
    const rx = s[0][0] - p[0], ry = s[0][1] - p[1], t = (rx * (-ey) - ry * (-ex)) / det, u = (d[0] * ry - d[1] * rx) / det;
    return (t > 1e-6 && u >= 0 && u <= 1) ? t : null;
  };
  const reflect = (d, s) => { const ex = s[1][0] - s[0][0], ey = s[1][1] - s[0][1], L = Math.hypot(ex, ey), nx = -ey / L, ny = ex / L, k = 2 * (d[0] * nx + d[1] * ny); return [d[0] - k * nx, d[1] - k * ny]; };
  function trace(x0, th, aL, aR, yEnd = g.YF + 95) {
    let p = [x0, g.LENS_Y], d = [Math.sin(th * D2R), Math.cos(th * D2R)]; const pts = [p.slice()];
    let best = null;
    for (const [seg, side] of [[innerR, 1], [innerL, -1]]) { const t = hit(p, d, seg); if (t != null && (!best || t < best[0])) best = [t, seg, side]; }
    if (!best) { pts.push([p[0] + d[0] * 150, p[1] + d[1] * 150]); return { ok: false, why: 'passa ao lado do V', pts, side: 0 }; }
    p = [p[0] + d[0] * best[0], p[1] + d[1] * best[0]]; pts.push(p.slice()); d = reflect(d, best[1]);
    const side = best[2], outer = outerSeg(side, side > 0 ? aR : aL), t2 = hit(p, d, outer);
    if (t2 == null) { const tw = d[1] < 0 ? Math.min(90, -p[1] / d[1]) : 90; pts.push([p[0] + d[0] * tw, p[1] + d[1] * tw]); return { ok: false, why: 'não alcança o espelho externo', pts, side }; }
    p = [p[0] + d[0] * t2, p[1] + d[1] * t2]; pts.push(p.slice()); d = reflect(d, outer);
    if (d[1] <= 0.05) { pts.push([p[0] + d[0] * 40, p[1] + d[1] * 40]); return { ok: false, why: 'volta', pts, side }; }
    let tb = null; for (const s of [innerR, innerL, ...BLOCK]) { const t = hit(p, d, s); if (t != null && (tb == null || t < tb)) tb = t; }
    if (tb != null) { pts.push([p[0] + d[0] * tb, p[1] + d[1] * tb]); return { ok: false, why: 'bate na gaveta do V', pts, side }; }
    const tt = (yEnd - p[1]) / d[1];
    for (let s = 0; s <= 1; s += 0.04) { const q = [p[0] + d[0] * tt * s, p[1] + d[1] * tt * s]; if (q[1] <= g.YF && Math.abs(q[0]) > q[1] + g.WX0 - 1) { pts.push(q); return { ok: false, why: 'parede', pts, side }; } }
    pts.push([p[0] + d[0] * tt, p[1] + d[1] * tt]);
    return { ok: true, pts, side, exit: { p, d } };
  }
  const clean = (th, aL, aR, R) => { let ok = 0, n = 0; for (let x = -R + 0.5; x < R; x += 1) { if (Math.abs(x) < 0.5) continue; n++; if (trace(x, th, aL, aR).ok) ok++; } return ok / n; };
  const convDist = (aL, aR) => {
    const a = trace(-18, 0, aL, aR), b = trace(18, 0, aL, aR); if (!a.ok || !b.ok) return { txt: '—' };
    const p1 = a.exit.p, d1 = a.exit.d, p2 = b.exit.p, d2 = b.exit.d, det = d1[0] * (-d2[1]) - d1[1] * (-d2[0]);
    if (Math.abs(det) < 1e-6) return { txt: '∞', kind: 'par' };
    const t = ((p2[0] - p1[0]) * (-d2[1]) - (p2[1] - p1[1]) * (-d2[0])) / det;
    if (t <= 0) return { txt: 'abrem', kind: 'div' };
    const q = [p1[0] + d1[0] * t, p1[1] + d1[1] * t], m = (q[1] - g.YF) / 1000;
    return { txt: m > 20 ? '> 20 m' : fmtNum(m, 2) + ' m', q, m, kind: 'conv' };
  };
  return { g, innerR, innerL, BLOCK, outerSeg, trace, clean, convDist };
}

function initOptics() {
  const O = makeOptics(), g = O.g, svg = $('#optics'), NS = 'http://www.w3.org/2000/svg';
  const VB = { x0: -235, x1: 235, y0: -90, y1: g.YF + 100 }; const Wd = VB.x1 - VB.x0, Hd = VB.y1 - VB.y0;
  svg.setAttribute('viewBox', `0 0 ${Wd} ${Hd}`);
  const X = x => (x - VB.x0).toFixed(1), Y = y => (VB.y1 - y).toFixed(1);
  const el = (t, a, parent = svg, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; parent.appendChild(e); return e; };
  const poly = pts => pts.map(p => `${X(p[0])},${Y(p[1])}`).join(' ');
  const F = { 'font-family': 'Inter,Arial,sans-serif' };
  // box, stack, lens
  const xb = g.XB, xf = g.WX0 + g.YF, w = g.WOFF;
  el('polygon', { points: poly([[-xb - w + 3, -3], [xb + w - 3, -3], [xf + w, g.YF], [xf, g.YF], [xb, 0], [-xb, 0], [-xf, g.YF], [-xf - w, g.YF]]), fill: '#2b2b2e' });
  el('rect', { x: X(-66), y: Y(-3), width: 132, height: 7.6, fill: '#8a5a2a' });
  el('rect', { x: X(-72), y: Y(g.Y_FP0), width: 144, height: g.Y_FP0 - g.Y_G1, fill: '#4a4a52' });
  el('rect', { x: X(-g.STA_R), y: Y(g.STA_F), width: 2 * g.STA_R, height: g.STA_F - g.STA_B, fill: '#70707a' });
  const lens = el('rect', { y: Y(g.LENS_Y), height: 34, rx: 3, fill: '#b9b9c2' });
  const lensLbl = el('text', { ...F, x: X(0), y: Y(g.LENS_Y - 45), 'font-size': 9, 'text-anchor': 'middle', fill: '#555' });
  el('polygon', { points: poly([[-g.TIP[0], g.POST_Y + 1.6], [g.TIP[0], g.POST_Y + 1.6], [g.TIP[0], g.POST_Y + 4], [-g.TIP[0], g.POST_Y + 4]]), fill: '#a07c3a' });
  for (const s of [1, -1]) el('rect', { x: X(s > 0 ? g.TIP[0] - 8 : -g.TIP[0]), y: Y(g.POST_Y + 4), width: 8, height: 8, fill: '#a07c3a' });
  for (const s of [O.innerR, O.innerL]) el('line', { x1: X(s[0][0]), y1: Y(s[0][1]), x2: X(s[1][0]), y2: Y(s[1][1]), stroke: '#2a9df4', 'stroke-width': 3, 'stroke-linecap': 'round' });
  const gRays = el('g', {}), gOuter = el('g', {}), gMark = el('g', {});
  for (const s of [1, -1]) el('circle', { cx: X(s * g.PIV[0]), cy: Y(g.PIV[1]), r: 3, fill: '#c0392b' });
  const lbl = el('text', { ...F, x: X(0), y: Y(g.YF + 84), 'font-size': 10, 'text-anchor': 'middle', fill: '#c0392b', 'font-weight': 600 });
  el('text', { ...F, x: X(VB.x0 + 8), y: Y(g.YF + 86), 'font-size': 8.5, fill: '#777' }, svg, 'CENA ↑');

  const st = { mode: 'conv', conv: 0, L: 0, R: 0, lens: 85, fnum: 1.8, field: 0 };
  const halfFov = f => Math.atan(18 / f) / Math.PI * 180;
  const pupilR = () => Math.min(g.PORT, st.lens / st.fnum) / 2;
  const draw = () => {
    const aL = st.mode === 'conv' ? st.conv : st.L, aR = st.mode === 'conv' ? st.conv : st.R, R = pupilR();
    gOuter.innerHTML = ''; gRays.innerHTML = ''; gMark.innerHTML = '';
    lens.setAttribute('x', X(-R - 4)); lens.setAttribute('width', 2 * R + 8);
    lensLbl.textContent = `lente ${st.lens} mm f/${st.fnum} · pupila Ø${Math.round(2 * R)} mm`;
    for (const side of [1, -1]) { const s = O.outerSeg(side, side > 0 ? aR : aL); el('line', { x1: X(s[0][0]), y1: Y(s[0][1]), x2: X(s[1][0]), y2: Y(s[1][1]), stroke: '#2a9df4', 'stroke-width': 3, 'stroke-linecap': 'round' }, gOuter); }
    const xs = []; for (let i = 0; i < 5; i++) { const x = R * (0.12 + 0.84 * i / 4); xs.push(x, -x); }
    for (const x0 of xs) {
      const r = O.trace(x0, st.field, aL, aR), col = r.side < 0 ? '#ff7043' : (r.side > 0 ? '#f5a100' : '#999');
      el('polyline', { points: poly(r.pts), fill: 'none', stroke: r.ok ? col : '#9e9e9e', 'stroke-width': r.ok ? 1.3 : 1, 'stroke-dasharray': r.ok ? '' : '2.5 2.5', opacity: r.ok ? 0.95 : 0.85 }, gRays);
      if (!r.ok) { const q = r.pts[r.pts.length - 1]; el('circle', { cx: X(q[0]), cy: Y(q[1]), r: 2, fill: '#e53935' }, gRays).appendChild(Object.assign(document.createElementNS(NS, 'title'), { textContent: r.why })); }
    }
    const cd = O.convDist(aL, aR);
    if (cd.q && cd.q[1] < VB.y1 - 22) { el('circle', { cx: X(cd.q[0]), cy: Y(cd.q[1]), r: 5, fill: 'none', stroke: '#c0392b', 'stroke-width': 1.6 }, gMark); el('circle', { cx: X(cd.q[0]), cy: Y(cd.q[1]), r: 1.8, fill: '#c0392b' }, gMark); lbl.textContent = ''; }
    else lbl.textContent = cd.kind === 'conv' ? `as vistas se cruzam a ${cd.txt} (fora do desenho)` : cd.kind === 'div' ? 'as vistas se abrem — nunca coincidem' : cd.kind === 'par' ? 'vistas paralelas — coincidem no infinito' : '';
    $('#roDist').textContent = cd.txt;
    const c0 = O.clean(0, aL, aR, R), fe = halfFov(st.lens), ce = (O.clean(fe, aL, aR, R) + O.clean(-fe, aL, aR, R)) / 2;
    $('#roVig0').textContent = Math.round(c0 * 100) + '%';
    $('#roVigE').textContent = Math.round(ce * 100) + '%';
    const stops = ce > 0.02 ? Math.log2(c0 / ce) : 9;
    $('#roStops').textContent = stops < 0.05 ? '0' : '−' + fmtNum(stops, 1);
    $('#roVerdict').textContent = stops < 0.3 ? 'Borda limpa.' : stops < 1 ? 'Vinheta leve nas laterais.' : stops < 2 ? 'Vinheta forte: prefira uma lente mais longa.' : 'Campo largo demais: o sistema aparece na imagem.';
    $('#roVerdict').className = 'verdict ' + (stops < 0.3 ? 'ok' : stops < 1 ? 'mid' : 'bad');
    $('#convVal').textContent = (st.conv > 0 ? '+' : '') + st.conv + '°'; $('#lVal').textContent = (st.L > 0 ? '+' : '') + st.L + '°'; $('#rVal').textContent = (st.R > 0 ? '+' : '') + st.R + '°';
    $('#fieldVal').textContent = st.field + '° (borda = ±' + fmtNum(fe, 1) + '°)';
  };
  const bind = (id, key, cb) => { $(id).addEventListener('input', e => { st[key] = +e.target.value; if (cb) cb(); draw(); }); };
  bind('#conv', 'conv'); bind('#angL', 'L'); bind('#angR', 'R'); bind('#field', 'field'); bind('#fnum', 'fnum');
  bind('#lens', 'lens', () => { const f = Math.ceil(halfFov(st.lens)); $('#field').max = f; $('#field').min = -f; if (Math.abs(st.field) > f) { st.field = 0; $('#field').value = 0; } });
  $$('#modeSeg button').forEach(b => b.onclick = () => { $$('#modeSeg button').forEach(x => x.classList.remove('on')); b.classList.add('on'); st.mode = b.dataset.m; $('#lConv').hidden = st.mode !== 'conv'; $('#lL').hidden = $('#lR').hidden = st.mode !== 'asym'; draw(); });
  const f0 = Math.ceil(halfFov(st.lens)); $('#field').max = f0; $('#field').min = -f0;
  draw();
  // lens table (static, computed once)
  const tb = $('#lensTable tbody');
  for (const [f, n, fmt] of [[50, 1.8, 'Full frame'], [85, 1.8, 'Full frame'], [105, 2.8, 'Full frame'], [135, 2, 'Full frame'], [35, 1.8, 'APS-C / S35'], [56, 1.4, 'APS-C / S35'], [85, 1.8, 'APS-C / S35']]) {
    const crop = fmt === 'Full frame' ? 1 : 1.5, fe = Math.atan(18 / crop / f) / Math.PI * 180, R = Math.min(g.PORT, f / n) / 2;
    const c0 = O.clean(0, 0, 0, R), ce = (O.clean(fe, 0, 0, R) + O.clean(-fe, 0, 0, R)) / 2, s = ce > 0.02 ? Math.log2(c0 / ce) : 9;
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${fmt}</td><td class="num">${f} mm f/${n}</td><td class="num">±${fmtNum(fe, 1)}°</td><td class="num">${Math.round(ce * 100)}%</td><td><span class="verdict ${s < 0.3 ? 'ok' : s < 1 ? 'mid' : 'bad'}">${s < 0.3 ? 'limpa' : s < 1 ? 'vinheta leve (−' + fmtNum(s, 1) + ' stop)' : 'não recomendado (−' + fmtNum(s, 1) + ' stop)'}</span></td>`;
    tb.appendChild(tr);
  }
}

/* ============================================================
   PAGE
   ============================================================ */
async function main() {
  const [parts, nodes, meta] = await Promise.all(['parts.json', 'nodes.json', 'meta.json'].map(u => fetch(u).then(r => r.json())));
  PARTS = parts; NODES = nodes; META = meta;
  fillMeta(); initOptics(); renderCatalog(); renderBOM(); renderHardware(); renderPrintTable(); renderDownloads(); renderConvTable(); initNav(); renderStepsStatic();
  try {
    const gltf = await new GLTFLoader().loadAsync('stemirax.glb');
    gltf.scene.traverse(o => { if (o.isMesh) { o.geometry.computeVertexNormals(); GEOS[o.name || o.parent?.name] = o.geometry; } });
    $('#heroLoading')?.remove();
    initHero(); initSteps3D();
  } catch (err) {
    console.error(err);
    const l = $('#heroLoading'); if (l) l.innerHTML = '<div>O 3D não carregou neste navegador.<br>As ilustrações e todo o manual continuam abaixo.</div>';
  }
}

function fillMeta() {
  const m = META, vals = { pieces: m.pieces, files: m.files, grams: '~' + Math.round(m.grams / 10) * 10 + ' g', hours: '~' + m.hours + ' h', base: m.stereo_base + ' mm', boxw: m.box[0], boxd: m.depth_total, boxh: m.box[2], bodyw: Math.ceil(m.body_half[0]) };
  $$('[data-m]').forEach(e => { if (vals[e.dataset.m] != null) e.textContent = vals[e.dataset.m]; });
}

/* ---------- hero viewer ---------- */
function initHero() {
  const v = new Viewer($('#heroCanvas'), { autoRotate: true });
  const model = buildModel(); v.scene.add(model.root);
  v.fit(model.root, new THREE.Vector3(-0.8, 0.55, -1.0), 0.95);
  const stopAuto = () => { v.controls.autoRotate = false; $('#tgAuto').classList.remove('on'); };
  $('#explode').oninput = e => model.setExplode(+e.target.value);
  $('#spin').oninput = e => { model.setSpin(+e.target.value); $('#spinVal').textContent = e.target.value + '°'; };
  $('#hconv').oninput = e => { const d = +e.target.value; model.setConv(d, d); $('#hconvVal').textContent = (d > 0 ? '+' : '') + d + '°'; };
  $('#tgLid').onclick = e => { const on = e.target.classList.toggle('on'); for (const n of Object.values(model.nodes)) if (n.info.step >= 5) n.mesh.visible = on; };
  $('#tgAuto').onclick = e => { v.controls.autoRotate = e.target.classList.toggle('on'); };
  $('#tgReset').onclick = () => { v.reset(); for (const [id, val] of [['#explode', 0], ['#spin', 0], ['#hconv', 0]]) { $(id).value = val; $(id).dispatchEvent(new Event('input')); } };
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), canvas = $('#heroCanvas'), tip = $('#heroTip'); let hovered = null, downAt = null;
  const pick = ev => {
    const r = canvas.getBoundingClientRect(); mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, v.camera);
    const hit = ray.intersectObjects(Object.values(model.nodes).filter(n => n.mesh.visible).map(n => n.mesh), false)[0]; return hit ? hit.object : null;
  };
  canvas.addEventListener('pointermove', ev => {
    if (ev.buttons) return;
    const m = pick(ev); if (hovered && hovered !== m) hovered.material.emissive.setHex(0); hovered = m;
    if (m) { m.material.emissive.setHex(0x6b4200); const r = canvas.getBoundingClientRect(); tip.style.display = 'block'; tip.style.left = (ev.clientX - r.left) + 'px'; tip.style.top = (ev.clientY - r.top) + 'px'; tip.textContent = nodeTitle(m.name) + (nodePartId(m.name) ? ' — clique para abrir' : ' (não impresso)'); canvas.style.cursor = nodePartId(m.name) ? 'pointer' : 'grab'; }
    else { tip.style.display = 'none'; canvas.style.cursor = 'grab'; }
  });
  canvas.addEventListener('pointerleave', () => { if (hovered) hovered.material.emissive.setHex(0); hovered = null; tip.style.display = 'none'; });
  canvas.addEventListener('pointerdown', ev => { downAt = [ev.clientX, ev.clientY]; stopAuto(); });
  canvas.addEventListener('pointerup', ev => { if (!downAt || Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]) > 5) return; const m = pick(ev), id = m && nodePartId(m.name); if (id) openModal(id); });
}

/* ---------- catalog + modal ---------- */
function renderCatalog() {
  const cat = $('#catalog'), filt = $('#filters'); let cur = 'all';
  const draw = () => {
    cat.innerHTML = '';
    for (const p of PARTS) {
      if (cur !== 'all' && p.group !== cur) continue;
      const d = document.createElement('button'); d.type = 'button'; d.className = 'pcard';
      d.innerHTML = `<img src="img/part_${p.id}.jpg" alt="" loading="lazy" width="800" height="600"><div class="b"><h4>${p.title}</h4>${p.note ? `<span class="chip tiny">${p.note}</span>` : ''}<div class="m"><span>${p.print_dims.map(x => Math.round(x)).join(' × ')} mm</span><span>× ${p.qty}</span></div><div class="m"><span>≈ ${p.grams} g · ${fmtNum(p.hours)} h</span><span>passo ${p.step}</span></div></div>`;
      d.onclick = () => openModal(p.id); cat.appendChild(d);
    }
  };
  filt.innerHTML = `<button class="chip acc" data-g="all">todas (${PARTS.length})</button>` + Object.entries(GROUPS).map(([k, v]) => `<button class="chip" data-g="${k}">${v} (${PARTS.filter(p => p.group === k).length})</button>`).join('');
  $$('#filters button').forEach(b => b.onclick = () => { $$('#filters button').forEach(x => x.classList.remove('acc')); b.classList.add('acc'); cur = b.dataset.g; draw(); });
  draw();
}

let modalViewer = null, lastFocus = null;
function openModal(id) {
  const p = partById(id); if (!p) return;
  lastFocus = document.activeElement;
  $('#modal').classList.add('open'); document.body.style.overflow = 'hidden';
  const info = $('#modalInfo'), st = STEPS[p.step - 1];
  info.innerHTML = `<div class="kicker"><b>${GROUPS[p.group]}</b></div><h3>${p.title}</h3><p class="sub">${p.desc}</p>
    <div class="kv"><span>Arquivo</span><code>${p.id}.stl</code><span>Quantidade</span><b>${p.qty}${p.note ? ' · ' + p.note : ''}</b><span>Na mesa</span><b>${p.print_dims.map(x => fmtNum(x)).join(' × ')} mm</b><span>Orientação</span><b>${p.orient} <span class="sub">(o STL já vem assim)</span></b><span>Suportes</span><b>${p.supports}</b><span>Perímetros / infill</span><b>${p.perims} / ${p.infill}%</b><span>Filamento (cada)</span><b>≈ ${p.grams} g · ${fmtNum(p.hours)} h</b><span>Entra no passo</span><b><a href="#monte" id="mStep">${p.step} — ${st.title}</a></b></div>
    <div class="ctas"><a class="btn primary sm" href="${p.file}" download>⬇ Baixar STL</a><a class="btn sm" href="stemirax_diy_completo.zip" download>ZIP completo</a></div>`;
  $('#mStep').onclick = () => { closeModal(); setStep(p.step - 1); };
  $('#modalFallback').src = `img/print_${p.id}.jpg`;
  if (modalViewer) { modalViewer.dispose(); modalViewer = null; }
  if (!GEOS[p.node]) { $('#modal').classList.add('nogl'); return; }
  $('#modal').classList.remove('nogl');
  const v = modalViewer = new Viewer($('#modalCanvas'), { autoRotate: true });
  const root = new THREE.Group(); root.rotation.x = -Math.PI / 2; v.scene.add(root);
  const holder = new THREE.Group(), bed = new THREE.Group(); root.add(holder, bed);
  const mesh = new THREE.Mesh(GEOS[p.node], makeMat(p.cat === 'body' ? 'rotor' : p.cat)); holder.add(mesh);
  const M = new THREE.Matrix4().fromArray(p.printM).transpose();
  const setOrient = print => {
    mesh.position.set(0, 0, 0); mesh.rotation.set(0, 0, 0); mesh.scale.set(1, 1, 1); mesh.updateMatrix();
    if (print) mesh.applyMatrix4(M);
    mesh.updateMatrix(); mesh.geometry.computeBoundingBox();
    const box = mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix), c = box.getCenter(new THREE.Vector3());
    holder.position.set(-c.x, -c.y, print ? -box.min.z : -c.z);
    bed.clear();
    if (print) {
      const s = Math.max(box.max.x - box.min.x, box.max.y - box.min.y) + 40;
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshStandardMaterial({ color: 0xf0efe9, roughness: 0.95 })); plane.position.z = -0.5; bed.add(plane);
      const grid = new THREE.GridHelper(s, Math.round(s / 10), 0x9a988f, 0xcfcdc4); grid.rotation.x = Math.PI / 2; grid.position.z = 0.02; bed.add(grid);
    }
    v.fit(root, new THREE.Vector3(-0.8, 0.7, -0.9), 1.05);
    $('#mOrientA').classList.toggle('on', !print); $('#mOrientP').classList.toggle('on', print);
  };
  setOrient(true);
  $('#mOrientA').onclick = () => setOrient(false); $('#mOrientP').onclick = () => setOrient(true); $('#mReset').onclick = () => v.reset();
  setTimeout(() => { v.resize(); $('#modalClose').focus(); }, 40);
}
function closeModal() { $('#modal').classList.remove('open'); document.body.style.overflow = ''; if (modalViewer) { modalViewer.dispose(); modalViewer = null; } if (lastFocus) lastFocus.focus?.(); }
$('#modalClose').onclick = closeModal; $('#modal').addEventListener('click', e => { if (e.target === $('#modal')) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ---------- lists ---------- */
function renderBOM() {
  const tb = $('#bom tbody'), done = store.get('bom', {}); let lo = 0, hi = 0;
  for (const b of BOM) {
    const tr = document.createElement('tr'); if (done[b.id]) tr.classList.add('done');
    tr.innerHTML = `<td><input type="checkbox" aria-label="já tenho" ${done[b.id] ? 'checked' : ''}></td><td><b>${b.item}</b>${b.opt ? ' <span class="chip tiny">opcional</span>' : ''}<div class="sub">${b.spec}</div>${b.note ? `<div class="sub note">${b.note}</div>` : ''}</td><td class="links">${b.links.map(l => `<a href="${l[1]}" target="_blank" rel="noopener">${l[0]} ↗</a>`).join('')}</td><td class="num">${b.price[0]}–${b.price[1]}</td>`;
    tr.querySelector('input').onchange = e => { done[b.id] = e.target.checked; store.set('bom', done); tr.classList.toggle('done', e.target.checked); };
    tb.appendChild(tr); if (!b.opt) { lo += b.price[0]; hi += b.price[1]; }
  }
  $('#bomTotal').textContent = `${fmtBRL(lo)} – ${fmtBRL(hi)}`;
}
function renderHardware() { $('#hwTable tbody').innerHTML = HARDWARE.map(h => `<tr><td>${h[0]}</td><td class="num">× ${h[1]}</td><td class="sub">${h[2]}</td></tr>`).join(''); }
function renderPrintTable() {
  const tb = $('#printTable tbody'), done = store.get('print', {});
  for (const p of PARTS) {
    const tr = document.createElement('tr'); if (done[p.id]) tr.classList.add('done'); if (p.optional) tr.classList.add('alt');
    tr.innerHTML = `<td><input type="checkbox" aria-label="impresso" ${done[p.id] ? 'checked' : ''}></td><td class="thumb"><img src="img/print_${p.id}.jpg" alt="" loading="lazy" width="72" height="54"></td><td><a href="#" data-id="${p.id}"><b>${p.id}.stl</b></a><div class="sub">${p.title}${p.note ? ' · <i>' + p.note + '</i>' : ''}</div></td><td class="num">${p.qty}</td><td>${p.orient}</td><td class="num">${p.perims} / ${p.infill}%</td><td class="num">${p.grams * p.qty}</td><td class="num">${fmtNum(p.hours * p.qty)}</td>`;
    tr.querySelector('input').onchange = e => { done[p.id] = e.target.checked; store.set('print', done); tr.classList.toggle('done', e.target.checked); };
    tr.querySelector('a').onclick = e => { e.preventDefault(); openModal(p.id); };
    tb.appendChild(tr);
  }
  $('#printTotal').textContent = `≈ ${META.grams} g · ≈ ${META.hours} h`;
}
function renderDownloads() { $('#stlList').innerHTML = PARTS.map(p => `<a href="${p.file}" download>⬇ ${p.id}.stl <span class="sub">${p.grams} g</span></a>`).join(''); }
function renderConvTable() { $('#convTable tbody').innerHTML = META.conv.map(c => `<tr><td class="num">+${String(c.deg).replace('.', ',')}</td><td class="num">${fmtNum(c.m, 2)} m</td></tr>`).join(''); }

/* ---------- steps ---------- */
let stepViewer = null, stepModel = null, cur = 0, curView = null;
const STEP_VIEW = { 0: [-0.55, 0.9, -0.9], 1: [0.75, 0.55, 1.0], 2: [0.75, 0.55, 1.0], 3: [-0.25, 1.3, -0.6], 4: [-0.25, 1.3, -0.6], 5: [-0.55, 0.9, -0.9], 6: [-0.55, 0.9, -0.9] };
function renderStepsStatic() {
  const nav = $('#stepNav'); STEPS.forEach((s, i) => { const b = document.createElement('button'); b.textContent = i + 1; b.title = s.title; b.onclick = () => setStep(i, true); nav.appendChild(b); });
  $('#stepPrev').onclick = () => setStep(Math.max(0, cur - 1), true); $('#stepNext').onclick = () => setStep(Math.min(STEPS.length - 1, cur + 1), true);
  $('#stepDone').onchange = e => { const d = store.get('steps', {}); d[cur] = e.target.checked; store.set('steps', d); refreshNav(); };
  setStep(Math.min(store.get('curStep', 0), STEPS.length - 1));
}
function initSteps3D() {
  stepViewer = new Viewer($('#stepCanvas'));
  stepModel = buildModel(); stepViewer.scene.add(stepModel.root);
  $('#stepExplode').oninput = e => stepModel.setExplode(+e.target.value);
  $('#stepReset').onclick = () => stepViewer.reset();
  stepViewer.onFrame = t => { const k = 0.16 + 0.1 * Math.sin(t / 280); for (const n of Object.values(stepModel.nodes)) if (n.hl) n.mesh.material.emissiveIntensity = k; };
  $('#stepViewer').classList.add('ready');
  setStep(cur);
}
function refreshNav() { const d = store.get('steps', {}); $$('#stepNav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!d[i] && i !== cur); }); const n = Object.values(d).filter(Boolean).length; $('#stepProgress').style.width = (n / STEPS.length * 100) + '%'; $('#stepCount').textContent = `${n} de ${STEPS.length} feitos`; }
function setStep(i, scroll) {
  cur = i; store.set('curStep', i); const s = STEPS[i];
  if (stepModel) for (const n of Object.values(stepModel.nodes)) {
    n.mesh.visible = n.info.step >= 0 && n.info.step <= s.s3d;
    n.hl = s.parts.includes(n.mesh.name); n.mesh.material.emissive.setHex(n.hl ? 0xf5a623 : 0x000000); n.mesh.material.emissiveIntensity = n.hl ? 0.2 : 0;
  }
  if (stepViewer) { const key = STEP_VIEW[s.s3d].join(); if (key !== curView) { curView = key; stepViewer.fit(stepModel.root, new THREE.Vector3(...STEP_VIEW[s.s3d]), 0.95); } }
  const chips = [...new Set(s.parts.map(n => nodeTitle(n).split(' — ')[0].replace(/ (direit[oa]|esquerd[oa])$/, '')))];
  $('#stepContent').innerHTML = `<div class="kicker"><b>${i + 1}</b> de ${STEPS.length}</div><h3>${s.title}</h3>
    <div class="parts">${chips.length ? chips.map(t => `<span class="chip blue">${t}</span>`).join('') : '<span class="chip">sem peças novas</span>'}</div>
    <div class="screws"><b>Ferragens:</b> ${s.screws}</div><ol class="steps">${s.text.map(t => `<li>${t}</li>`).join('')}</ol>${s.tip ? `<div class="callout ok"><b>Dica</b>${s.tip}</div>` : ''}${s.warn ? `<div class="callout red"><b>Atenção</b>${s.warn}</div>` : ''}`;
  $('#stepImg').src = `img/step_${s.s3d}.jpg`; $('#stepImg').alt = `Ilustração: ${s.title}`; $('#stepCap').textContent = s.parts.length ? 'Em laranja: o que entra neste passo.' : 'Conjunto até este passo.';
  $('#stepDone').checked = !!store.get('steps', {})[i]; refreshNav();
  $('#stepPrev').disabled = i === 0; $('#stepNext').disabled = i === STEPS.length - 1;
  if (scroll && innerWidth < 960) $('#stepContent').scrollIntoView({ block: 'start', behavior: 'smooth' });
}

/* ---------- nav ---------- */
function initNav() {
  const links = $$('#nav a'), secs = links.map(a => $(a.getAttribute('href')));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(s => s && io.observe(s));
  addEventListener('scroll', () => { const h = document.documentElement; $('#progress').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%'; }, { passive: true });
}

main().catch(err => { console.error(err); const l = $('#heroLoading'); if (l) l.innerHTML = '<div>Erro ao carregar os dados do manual (' + err.message + ').</div>'; });
