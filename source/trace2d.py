"""2D ray trace (plan view) of the 4-mirror periscope — vignetting and convergence distance.
Same geometry as stemirax_diy.py.  Run: python3 trace2d.py"""
import math
import numpy as np
import stemirax_diy as S

S2 = S.S2
inner_R = ((0.0, S.IN_APEX_Y), S.IN_TIP)
inner_L = ((0.0, S.IN_APEX_Y), (-S.IN_TIP[0], S.IN_TIP[1]))
# opaque parts of the drawer: front panel + outer faces of the posts
BLOCK = [((-S.IN_TIP[0], S.IN_POST[1] + 4), (S.IN_TIP[0], S.IN_POST[1] + 4)),
         ((S.IN_TIP[0], S.IN_POST[1] - 4), (S.IN_TIP[0], S.IN_POST[1] + 4)),
         ((-S.IN_TIP[0], S.IN_POST[1] - 4), (-S.IN_TIP[0], S.IN_POST[1] + 4))]
LENS_Y = S.Y_R1          # entrance pupil plane ~ back of the rotor
PUPIL_R = S.PORT_D / 2


def outer_seg(side, deg):
    a = S.loc2w(-3, 1, deg)
    b = S.loc2w(S.OUT_L - 3, 1, deg)          # reflective face is 1 mm in front of the glass centre line
    return ((side * a[0], a[1]), (side * b[0], b[1]))


def hit(p, d, seg):
    a, b = np.array(seg[0]), np.array(seg[1])
    e = b - a
    M = np.array([[d[0], -e[0]], [d[1], -e[1]]])
    if abs(np.linalg.det(M)) < 1e-9:
        return None
    t, u = np.linalg.solve(M, a - p)
    return t if (t > 1e-6 and 0 <= u <= 1) else None


def reflect(d, seg):
    a, b = np.array(seg[0]), np.array(seg[1])
    e = (b - a) / np.linalg.norm(b - a)
    n = np.array([-e[1], e[0]])
    return d - 2 * np.dot(d, n) * n


def trace(x0, th_deg, ang_l=0.0, ang_r=0.0):
    p = np.array([x0, LENS_Y], float)
    d = np.array([math.sin(math.radians(th_deg)), math.cos(math.radians(th_deg))])
    best = None
    for seg, side in ((inner_R, 1), (inner_L, -1)):
        t = hit(p, d, seg)
        if t is not None and (best is None or t < best[0]):
            best = (t, seg, side)
    if best is None:
        return None, "miss_inner"
    p = p + best[0] * d
    d = reflect(d, best[1])
    side = best[2]
    seg = outer_seg(side, ang_r if side > 0 else ang_l)
    t = hit(p, d, seg)
    if t is None:
        return None, "miss_outer"
    p = p + t * d
    d = reflect(d, seg)
    if d[1] <= 0.05:
        return None, "back"
    for s in (inner_R, inner_L, *BLOCK):
        if hit(p, d, s) is not None:
            return None, "drawer"
    tt = (S.Y_FRONT - p[1]) / d[1]
    for k in np.linspace(0, 1, 20):
        q = p + k * tt * d
        if abs(q[0]) > q[1] + S.WX0 - 1:
            return None, "wall"
    return (p, d), "ok"


def clean_fraction(th, ang_l=0.0, ang_r=0.0, side=None):
    xs = [x for x in np.arange(-PUPIL_R + 1, PUPIL_R, 1.0) if abs(x) > 0.5 and (side is None or x * side > 0)]
    return sum(trace(x, th, ang_l, ang_r)[1] == "ok" for x in xs) / len(xs)


def converge_distance(deg):
    a, _ = trace(-18.0, 0.0, deg, deg)
    b, _ = trace(18.0, 0.0, deg, deg)
    if a is None or b is None:
        return None
    (p1, d1), (p2, d2) = a, b
    M = np.array([[d1[0], -d2[0]], [d1[1], -d2[1]]])
    if abs(np.linalg.det(M)) < 1e-9:
        return float("inf")
    t, _u = np.linalg.solve(M, p2 - p1)
    return (p1 + t * d1)[1] - S.Y_FRONT if t > 0 else float("-inf")


if __name__ == "__main__":
    print("clean pupil fraction (both halves) vs field angle, mirrors at 0 / +2 / +8 deg")
    for th in (0, 4, 8, 12, 16, 20):
        print(f"  field {th:2d} deg: " + "  ".join(f"{clean_fraction(th, c, c) * 100:5.1f}%" for c in (0, 2, 8)))
    print("convergence distance from the front of the box")
    for deg in (0.5, 1, 1.5, 2, 3, 4, 6, 8):
        dist = converge_distance(deg)
        print(f"  +{deg:>3} deg -> {dist / 1000:5.2f} m" if dist else f"  +{deg} deg -> blocked")
    a, _ = trace(-18.0, 0.0)
    b, _ = trace(18.0, 0.0)
    print("stereo base (centre of each half pupil):", round(b[0][0] - a[0][0], 1), "mm")
