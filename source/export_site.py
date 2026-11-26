"""Export everything the manual site needs (v3): named-node GLB, print-oriented STLs, parts.json, nodes.json, meta.json, renders."""
import sys, os, json, math, shutil
sys.path.insert(0, ".")
import numpy as np, trimesh, cadquery as cq
import stemirax_diy as S
import trace2d as T
from raster import look
from render import hexrgba
from trimesh.transformations import rotation_matrix as RM

SITE = "/home/claude/stemirax-diy"
IMG = os.path.join(SITE, "img")
STL = os.path.join(SITE, "stl")
for d in (IMG, STL):
    shutil.rmtree(d, ignore_errors=True)
    os.makedirs(d)

COL = {"body": "#2a2a2e", "lid": "#3a3a40", "frame": "#a07c3a", "rotor": "#4a4a52", "stator": "#6a6a74", "stage": "#8a5a2a",
       "glass": "#a8d8ff", "cursor": "#d8482f", "pin": "#c8c8c8", "reducer": "#7a7a84", "plate": "#4e4e56"}
u = (S.S2, S.S2)


def nodes():
    N = {}
    def add(name, obj, cat, step, explode, part):
        N[name] = (obj, cat, step, explode, part)
    add("body_right", S.body_half(), "body", 0, (32, 0, 0), "body_right")
    add("body_left", S.mirror_x(S.body_half()), "body", 0, (-32, 0, 0), "body_left")
    add("joint_plate_floor", S.joint_plate(), "plate", 0, (0, 0, -45), "joint_plate_floor")
    add("filter_spacer_1", S.filter_spacer(1), "stage", 1, (0, -28, 0), "filter_spacer_x2")
    add("filter_lip", S.filter_lip(), "stage", 1, (0, -48, 0), "filter_lip")
    add("filter_spacer_2", S.filter_spacer(2), "stage", 1, (0, -68, 0), "filter_spacer_x2")
    add("rotor", S.rotor(), "rotor", 1, (0, -100, 0), "rotor")
    add("stator_top", S.stator_top(), "stator", 2, (0, -150, 38), "stator_top")
    add("stator_bottom_lws15", S.stator_bottom_lws15(), "stator", 2, (0, -150, -38), "stator_bottom_lws15")
    add("stator_bottom_studio19", S.stator_bottom_studio19(), "stator", -1, (0, -150, -38), "stator_bottom_studio19")
    add("reducer_82", S.reducer_ring(82.6), "reducer", 2, (0, -200, 0), "reducer_82")
    add("reducer_77", S.reducer_ring(77.6), "reducer", -1, (0, -200, 0), "reducer_77")
    add("reducer_72", S.reducer_ring(72.6), "reducer", -1, (0, -200, 0), "reducer_72")
    for right, n, sx in ((True, "right", 1), (False, "left", -1)):
        add(f"outer_frame_{n}", S.outer_frame(right), "frame", 3, (sx * 25, 45, 0), f"outer_frame_{n}")
        add(f"glass_outer_{n}", S.glass_outer(right), "glass", 3, (sx * (25 + 70 * u[0]), 45 + 70 * u[1], 0), None)
        add(f"pin_top_{n}", S.pin_top_placed(right), "pin", 5, (sx * 32, 0, 120), "pin_top_x2")
        add(f"cursor_{n}", S.cursor_placed(right), "cursor", 6, (sx * 32, 0, 135), "cursor_x2")
    add("inner_frame", S.inner_frame(), "frame", 4, (0, 105, 0), "inner_frame")
    add("glass_inner_right", S.glass_inner(1), "glass", 4, (0, 105, 62), None)
    add("glass_inner_left", S.glass_inner(-1), "glass", 4, (0, 105, 62), None)
    add("inner_top", S.inner_top(), "frame", 4, (0, 105, 100), "inner_top")
    add("lid_right", S.lid_half(True), "lid", 5, (32, 0, 85), "lid_right")
    add("lid_left", S.lid_half(False), "lid", 5, (-32, 0, 85), "lid_left")
    add("lid_joint_strip", S.lid_joint_strip(), "plate", 5, (0, 0, 108), "lid_joint_strip")
    return N


def to_mesh(obj, color, tol=0.04):
    cq.exporters.export(obj, "/tmp/_m.stl", tolerance=tol, angularTolerance=0.15)
    m = trimesh.load("/tmp/_m.stl")
    m.visual.face_colors = hexrgba(color)
    return m


N = nodes()
meshes = {k: to_mesh(v[0], COL[v[1]]) for k, v in N.items()}

# ---- GLB with named nodes ----
scene = trimesh.Scene()
for k, m in meshes.items():
    m2 = m.copy(); m2.visual = trimesh.visual.ColorVisuals(m2)
    scene.add_geometry(m2, node_name=k, geom_name=k)
scene.export(os.path.join(SITE, "stemirax.glb"))
json.dump({k: {"step": v[2], "explode": [round(x, 1) for x in v[3]], "part": v[4], "cat": v[1]} for k, v in N.items()},
          open(os.path.join(SITE, "nodes.json"), "w"), indent=1)

# ---- printable parts ----
Rx = lambda a: RM(math.radians(a), [1, 0, 0])
Rz = lambda a: RM(math.radians(a), [0, 0, 1])
I4 = np.eye(4)
PARTS = [
 # id, node, qty, printM, group, title, desc, orient, supports, perims, infill, fill_factor, manual step (1-based), note
 ("body_right", "body_right", 1, I4, "corpo", "Corpo — metade direita", "Piso, parede traseira (com meia porta da lente) e parede lateral a 45°. Tem o pino do pivô do espelho externo e dois pilares para a tampa, fora do caminho da luz.", "piso na mesa", "não", 4, 20, 0.72, 1, ""),
 ("body_left", "body_left", 1, I4, "corpo", "Corpo — metade esquerda", "Espelho da metade direita.", "piso na mesa", "não", 4, 20, 0.72, 1, ""),
 ("joint_plate_floor", "joint_plate_floor", 1, Rx(180), "corpo", "Placa de união do piso", "Une as duas metades por baixo do piso. Tem 4 alojamentos sextavados para porcas M3.", "alojamentos das porcas para cima", "não", 3, 30, 0.9, 1, ""),
 ("lid_right", "lid_right", 1, I4, "corpo", "Tampa — metade direita", "Fecha o topo. Tem o furo do pino do pivô, a fenda em arco da trava e a escala −4…+8° gravada.", "gravação para cima", "não", 3, 25, 0.85, 7, ""),
 ("lid_left", "lid_left", 1, I4, "corpo", "Tampa — metade esquerda", "Simétrica à direita, com os números da escala legíveis (não espelhados).", "gravação para cima", "não", 3, 25, 0.85, 7, ""),
 ("lid_joint_strip", "lid_joint_strip", 1, I4, "corpo", "Tira de união das tampas", "Parafusa sobre a emenda das duas tampas.", "plano", "não", 3, 30, 0.9, 7, ""),
 ("outer_frame_right", "outer_frame_right", 1, Rx(90) @ Rz(-45), "espelhos", "Quadro do espelho externo direito", "Quadro em C. O vidro desliza pela ponta da frente; o pivô fica na ponta de trás; a aba de cima recebe a porca M3 da trava.", "deitado de costas, aba para cima", "não", 4, 40, 0.9, 5, ""),
 ("outer_frame_left", "outer_frame_left", 1, Rx(-90) @ Rz(-135), "espelhos", "Quadro do espelho externo esquerdo", "Espelho do quadro direito.", "deitado de costas, aba para cima", "não", 4, 40, 0.9, 5, ""),
 ("inner_frame", "inner_frame", 1, I4, "espelhos", "Gaveta do V interno", "Trilho inferior em V, dois postes e o painel frontal. Entra pela frente da caixa com os dois espelhos internos.", "em pé (trilhos na mesa)", "não", 3, 20, 0.85, 6, ""),
 ("inner_top", "inner_top", 1, Rx(180), "espelhos", "Trilho superior do V interno", "Prende o topo dos dois vidros internos. É atravessado pelos 2 parafusos que descem da tampa até os postes da gaveta.", "de cabeça para baixo (ranhuras para cima)", "não", 3, 30, 0.9, 6, ""),
 ("pin_top_x2", "pin_top_right", 2, Rx(180), "espelhos", "Pino de pivô superior (×2)", "Pino com cabeça: entra pela tampa e encaixa no trilho superior do quadro externo.", "cabeça na mesa", "não", 3, 100, 1.0, 7, ""),
 ("cursor_x2", "cursor_right", 2, Rx(180) @ Rz(-S.LOCK_A0), "espelhos", "Cursor da escala (×2)", "Corre na fenda da tampa (as duas guias de baixo impedem que gire). A ponta lê a escala; o parafuso recartilhado passa por ele.", "face lisa na mesa (guias para cima)", "não", 3, 100, 1.0, 8, ""),
 ("filter_spacer_x2", "filter_spacer_1", 2, Rx(90), "anel", "Espaçador de filtro (×2)", "Placa em U de 2,8 mm: cada uma forma uma fenda para um filtro de 100 mm de largura.", "plano", "não", 3, 100, 1.0, 2, ""),
 ("filter_lip", "filter_lip", 1, Rx(90), "anel", "Lábio entre filtros", "Placa em U de 2 mm que separa os dois filtros.", "plano", "não", 3, 100, 1.0, 2, ""),
 ("rotor", "rotor", 1, Rx(-90), "anel", "Rotor — placa + engrenagem + flange cônico", "Gira junto com a caixa. Placa frontal que fecha a pilha de filtros, engrenagem 0.8 MOD de 175 dentes e flange em V que roda dentro do estator.", "placa frontal na mesa", "não", 5, 30, 0.55, 2, ""),
 ("stator_top", "stator_top", 1, Rx(180), "anel", "Estator — metade superior", "Metade de cima do mancal fixo, com base plana para imprimir e poços sextavados para as porcas.", "base plana (coroa) na mesa", "não", 5, 30, 0.6, 3, ""),
 ("stator_bottom_lws15", "stator_bottom_lws15", 1, I4, "anel", "Estator inferior — pé para rods 15 mm LWS", "Pé 72 mm abaixo do eixo óptico; furos de 1/4\" no centro e a ±30 mm (sobre cada rod). Imprima ESTE ou o de 19 mm.", "pé na mesa", "não", 5, 30, 0.6, 3, "escolha 1 dos 2 pés"),
 ("stator_bottom_studio19", "stator_bottom_studio19", 1, I4, "anel", "Estator inferior — pé para rods 19 mm studio", "Pé 103 mm abaixo do eixo óptico; furos de 1/4\" no centro e a ±52 mm. Imprima ESTE ou o de 15 mm.", "pé na mesa", "não", 5, 30, 0.6, 3, "escolha 1 dos 2 pés"),
 ("reducer_82", "reducer_82", 1, Rx(90), "anel", "Anel redutor — abertura 82,6 mm", "Encaixa por pressão atrás do rotor e centraliza a frente da lente. A abertura é o diâmetro EXTERNO do barril da lente (não a rosca de filtro).", "plano", "não", 3, 100, 1.0, 3, "imprima só o do seu barril"),
 ("reducer_77", "reducer_77", 1, Rx(90), "anel", "Anel redutor — abertura 77,6 mm", "Para barris de ~77 mm de diâmetro externo.", "plano", "não", 3, 100, 1.0, 3, "imprima só o do seu barril"),
 ("reducer_72", "reducer_72", 1, Rx(90), "anel", "Anel redutor — abertura 72,6 mm", "Para barris de ~72 mm de diâmetro externo.", "plano", "não", 3, 100, 1.0, 3, "imprima só o do seu barril"),
]
OPTIONAL = {"stator_bottom_studio19", "reducer_77", "reducer_72"}   # alternatives, not counted in totals
parts = []
for (pid, node, qty, M, group, title, desc, orient, sup, per, inf, ff, mstep, note) in PARTS:
    m = meshes[node]
    mp = m.copy(); mp.apply_transform(M)
    mp.apply_translation((-(mp.bounds[0][0] + mp.bounds[1][0]) / 2, -(mp.bounds[0][1] + mp.bounds[1][1]) / 2, -mp.bounds[0][2]))
    mp.export(os.path.join(STL, f"{pid}.stl"))
    low = mp.triangles_center[:, 2] < 0.05                      # contact area with the bed (sanity check of the orientation)
    bed_area = float(mp.area_faces[low & (mp.face_normals[:, 2] < -0.99)].sum())
    vol = m.volume / 1000
    grams = vol * 1.27 * ff
    parts.append({"id": pid, "node": node, "file": f"stl/{pid}.stl", "title": title, "desc": desc, "qty": qty, "group": group,
                  "dims": [round(float(x), 1) for x in m.extents], "print_dims": [round(float(x), 1) for x in mp.extents],
                  "vol": round(vol, 1), "grams": max(1, int(round(grams))), "hours": round(grams / 13.0 + 0.1, 1), "bed_cm2": round(bed_area / 100, 1),
                  "orient": orient, "supports": sup, "perims": per, "infill": inf, "optional": pid in OPTIONAL, "note": note,
                  "printM": [round(float(x), 6) for x in np.asarray(M).flatten()], "step": mstep, "cat": N[node][1]})
    look([("p", m.copy())], (0.3, 0.7, -0.55), W=800, H=600, light=(-0.3, -0.4, 0.85), margin=0.1).save(os.path.join(IMG, f"part_{pid}.jpg"), quality=85)
    bed = trimesh.creation.box(extents=(mp.extents[0] + 30, mp.extents[1] + 30, 1.5)); bed.apply_translation((0, 0, -0.75)); bed.visual.face_colors = hexrgba("#d9dde3")
    pm = mp.copy(); pm.visual.face_colors = hexrgba("#5a5a66" if N[node][1] in ("body", "lid") else COL[N[node][1]])
    look([("bed", bed), ("p", pm)], (0.45, 0.65, -0.6), W=800, H=600, light=(-0.3, -0.4, 0.85), margin=0.08).save(os.path.join(IMG, f"print_{pid}.jpg"), quality=85)
    print(f"{pid:24s} print {mp.extents[0]:6.1f} x {mp.extents[1]:6.1f} x {mp.extents[2]:6.1f}  bed {bed_area/100:6.1f} cm2  {grams:5.0f} g x{qty}")

tot_g = sum(p["grams"] * p["qty"] for p in parts if not p["optional"])
tot_h = sum(p["hours"] * p["qty"] for p in parts if not p["optional"])
n_pieces = sum(p["qty"] for p in parts if not p["optional"])

# ---- numbers for the manual ----
a, _ = T.trace(-18.0, 0.0); b, _ = T.trace(18.0, 0.0)
meta = {"pieces": n_pieces, "files": len(parts), "grams": int(tot_g), "hours": int(round(tot_h)),
        "box": [round(2 * (S.XF_IN + S.WOFF)), round(S.Y_FRONT + S.WALL), round(S.H_IN + 2 * S.WALL)],
        "depth_total": round(S.Y_FRONT - S.STA_B),
        "body_half": [round(S.XF_IN + S.WOFF, 1), round(S.Y_FRONT + S.WALL, 1), round(S.H_IN + S.WALL, 1)],
        "stereo_base": round(float(b[0][0] - a[0][0])),
        "conv": [{"deg": d, "m": round(T.converge_distance(d) / 1000, 2)} for d in (0.5, 1, 1.5, 2, 3, 4, 6, 8)],
        "glass_inner": [S.IN_L - 2, S.MIR_H], "glass_outer": [S.OUT_L, S.MIR_H],
        "geom": {"IN_L": S.IN_L, "AY": S.IN_APEX_Y, "PIV": list(S.OUT_PIV), "OL": S.OUT_L, "YF": S.Y_FRONT, "WX0": round(S.WX0, 2), "WOFF": round(S.WOFF, 2),
                 "PORT": S.PORT_D, "LENS_Y": S.Y_R1, "TIP": [round(x, 2) for x in S.IN_TIP], "POST_Y": round(S.IN_POST[1], 2),
                 "XB": round(S.XB_IN, 2), "Y_FP0": S.Y_FP0, "Y_FP1": S.Y_FP1, "Y_G1": S.Y_G1, "STA_F": S.STA_F, "STA_B": S.STA_B, "STA_R": S.STA_R,
                 "SWING": [S.SWING_NEG, S.SWING_POS], "Z_AX": S.Z_AX, "H_IN": S.H_IN, "LOCK_R": round(S.LOCK_R, 2)},
        "vignette": {str(th): [round(T.clean_fraction(th, c, c) * 100) for c in (0, 2, 8)] for th in (0, 4, 8, 12, 16, 20)}}
json.dump(parts, open(os.path.join(SITE, "parts.json"), "w"), indent=1, ensure_ascii=False)
json.dump(meta, open(os.path.join(SITE, "meta.json"), "w"), indent=1)
print("pieces", n_pieces, "files", len(parts), "grams", tot_g, "hours", round(tot_h), "box", meta["box"], "depth", meta["depth_total"], "base", meta["stereo_base"])

# ---- step renders (new parts highlighted, earlier parts faded) ----
VIEWS = {0: (-0.5, -0.6, -0.55), 1: (0.6, 0.6, -0.45), 2: (0.6, 0.6, -0.45), 3: (-0.3, -0.5, -0.8), 4: (-0.3, -0.5, -0.8), 5: (-0.5, -0.55, -0.6), 6: (-0.5, -0.55, -0.6)}
for step in range(7):
    ms = []
    for k, v in N.items():
        if 0 <= v[2] <= step:
            m = meshes[k].copy()
            if v[2] < step:
                c = np.array(m.visual.face_colors[0][:3]) * 0.35 + 150
                m.visual.face_colors = [int(c[0]), int(c[1]), int(c[2]), 255]
            elif v[1] != "glass":
                m.visual.face_colors = hexrgba("#f0a020")
            ms.append((k, m))
    look(ms, VIEWS[step], W=1400, H=950, light=(-0.3, -0.5, 0.8), margin=0.06).save(os.path.join(IMG, f"step_{step}.jpg"), quality=86)

allm = [(k, meshes[k].copy()) for k, v in N.items() if v[2] >= 0]
look(allm, (-0.55, -0.55, -0.45), W=1600, H=1100, light=(-0.3, -0.5, 0.8)).save(os.path.join(IMG, "hero.jpg"), quality=86)
look(allm, (0.55, 0.65, -0.4), W=1600, H=1100, light=(0.4, 0.6, 0.7)).save(os.path.join(IMG, "back.jpg"), quality=86)
look([(k, m) for k, m in allm if N[k][2] < 5], (-0.2, -0.4, -0.9), up=(0, 1, 0), W=1600, H=1000, light=(-0.3, -0.4, 0.85)).save(os.path.join(IMG, "open.jpg"), quality=86)
ex = []
for k, v in N.items():
    if v[2] >= 0:
        m = meshes[k].copy(); m.apply_translation(np.array(v[3]) * 1.15); ex.append((k, m))
look(ex, (-0.6, -0.5, -0.5), W=1800, H=1300, light=(-0.3, -0.5, 0.8)).save(os.path.join(IMG, "exploded.jpg"), quality=86)
print("renders ok")
