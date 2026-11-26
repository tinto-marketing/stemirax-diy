"""Pairwise interference check of the assembly at several mirror angles."""
import sys, itertools
sys.path.insert(0, ".")
import cadquery as cq
import stemirax_diy as S


def assembly(ang):
    A = {}
    A["body_right"] = S.body_half(); A["body_left"] = S.mirror_x(S.body_half())
    A["joint_plate"] = S.joint_plate()
    A["lid_right"] = S.lid_half(True); A["lid_left"] = S.lid_half(False); A["lid_strip"] = S.lid_joint_strip()
    for right, n in ((True, "right"), (False, "left")):
        f = S.place_outer(S.outer_frame_local(), ang)
        A[f"outer_frame_{n}"] = f if right else S.mirror_x(f)
        A[f"glass_outer_{n}"] = S.glass_outer(right, ang)
        A[f"pin_top_{n}"] = S.pin_top_placed(right)
        A[f"cursor_{n}"] = S.cursor_placed(right, ang)
    A["inner_frame"] = S.inner_frame(); A["inner_top"] = S.inner_top()
    A["glass_inner_right"] = S.glass_inner(1); A["glass_inner_left"] = S.glass_inner(-1)
    A["spacer1"] = S.filter_spacer(1); A["lip"] = S.filter_lip(); A["spacer2"] = S.filter_spacer(2)
    A["rotor"] = S.rotor(); A["stator_top"] = S.stator_top(); A["stator_bottom"] = S.stator_bottom_lws15()
    A["reducer"] = S.reducer_ring(82.6)
    return A


def bb_overlap(a, b):
    return not (a.xmax < b.xmin or b.xmax < a.xmin or a.ymax < b.ymin or b.ymax < a.ymin or a.zmax < b.zmin or b.zmax < a.zmin)


worst = {}
for ang in (-S.SWING_NEG, 0.0, S.SWING_POS):
    A = assembly(ang)
    bbs = {k: v.val().BoundingBox() for k, v in A.items()}
    for a, b in itertools.combinations(A, 2):
        if not bb_overlap(bbs[a], bbs[b]):
            continue
        try:
            inter = A[a].intersect(A[b])
            vol = sum(s.Volume() for s in inter.solids().vals()) if inter.solids().size() else 0.0
        except Exception as e:
            vol = -1
        if abs(vol) > 0.5:
            worst[(a, b, ang)] = vol
for k, v in sorted(worst.items(), key=lambda kv: -abs(kv[1])):
    print(f"{k[0]:20s} x {k[1]:20s} @ {k[2]:+.0f} deg : {v:8.1f} mm3")
print("pairs with interference:", len(worst))
