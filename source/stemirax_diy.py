"""
STEMIRAX-style 4-mirror periscope (DIY, printable) — parametric CadQuery model  (v3)

Coordinates: X lateral, Y = optical axis (+Y toward the scene), Z up.
Interior floor top at z=0. Lens looks from -Y through the port in the back wall (y=0).

v3 changes (after design audit):
  * outer mirrors pivot at their back-inner end (no wall collision when converging), lock + scale near the front
  * lid bosses moved out of the light path; port is a printable teardrop
  * filter stage = 3 flat plates (no bridges), compact V-groove bearing ring, foot for 15 mm LWS or 19 mm studio rods

Run:  python3 stemirax_diy.py   -> writes out/*.stl
"""
import math, os
import cadquery as cq

S2 = math.sqrt(0.5)

# ---------------- PARAMETERS (mm) ----------------
WALL = 3.0
GLASS_T = 2.0                 # mirror glass thickness
GROOVE = GLASS_T + 0.6
MIR_H = 102.0                 # glass height (all four mirrors)
RAIL = 8.0                    # frame rail width (across the glass)
RAIL_H = 8.0                  # rail height
GZ0 = RAIL_H - 2.5            # glass bottom edge z (5.5)
TOPZ = GZ0 + MIR_H - 2.5      # underside of top rails (105)
H_IN = TOPZ + RAIL_H + 1.0    # interior height (114)
Z_AX = GZ0 + MIR_H / 2        # optical axis height (56.5) = glass centre
PORT_D = 86.0                 # lens port diameter

# inner V (apex toward the lens)
IN_L = 70.0
IN_APEX_Y = 17.0                              # apex set forward so off-axis rays still reach the outer mirrors
IN_TIP = (IN_L * S2, IN_APEX_Y + IN_L * S2)
IN_POST = (IN_TIP[0] - RAIL / 2, IN_TIP[1])          # front post centre (right)

# outer mirrors: pivot at the back-inner end, mirror runs at 45 deg from there
OUT_L = 125.0
OUT_PIV = (67.0, 7.0)                                 # mirror line: x = y + 60
SWING_NEG, SWING_POS = 4.0, 8.0                       # degrees (diverge / converge)
LOCK_LX, LOCK_LY = 85.0, 9.0                          # lock point in frame-local coords
LOCK_R = math.hypot(LOCK_LX, LOCK_LY)
LOCK_A0 = 45.0 + math.degrees(math.atan2(LOCK_LY, LOCK_LX))   # world angle of lock point at 0 deg (right side)

Y_FRONT = 112.0               # interior front edge (open)
WALL_OFF = 15.7               # clearance mirror line -> side wall
WX0 = (OUT_PIV[0] - OUT_PIV[1]) + WALL_OFF * math.sqrt(2)     # side wall inner line: x = y + WX0
XB_IN = WX0
XF_IN = WX0 + Y_FRONT
WOFF = WALL * math.sqrt(2)

M3 = 3.4
M3_TAP = 2.6

# stack behind the back wall (y < -WALL): filter plates, rotor, stator
Y_BW = -WALL
SP_T, LIP_T = 2.8, 2.0
Y_FP0 = Y_BW - (SP_T + LIP_T + SP_T)       # rotor face plate front (-10.6)
FP_T, GEAR_T, NECK_T, CONE_T, FLG_T = 6.0, 8.0, 4.0, 6.0, 3.0
Y_FP1 = Y_FP0 - FP_T
Y_G1 = Y_FP1 - GEAR_T
Y_N1 = Y_G1 - NECK_T
Y_C1 = Y_N1 - CONE_T
Y_R1 = Y_C1 - FLG_T                         # rotor back face (-37.6)
FP_HW, FP_ZB, FP_ZT = 66.0, -58.0, 56.0     # filter-stage rectangle (rel. to axis in z)
FILT_HW, FILT_ZB = 51.0, -52.0              # slot for 100 mm filters
GEAR_R, GEAR_N = 70.0, 175                  # 0.8 MOD
NECK_R, FLG_R = 51.0, 57.0
BOLTS = [(56.0, 33.0), (56.0, -33.0)]       # stack bolts (x, z rel. axis), mirrored in x
STA_R = 66.0
STA_F, STA_B = Y_G1 - 0.5, Y_R1 - 2.5       # stator front / back faces
STA_C = 0.5                                  # bearing clearance

OUT = "out"
os.makedirs(OUT, exist_ok=True)


# ---------------- helpers ----------------
def wp_xy(z=0):
    return cq.Workplane("XY").workplane(offset=z)


def box3(x0, x1, y0, y1, z0, z1):
    return wp_xy(z0).center((x0 + x1) / 2, (y0 + y1) / 2).rect(x1 - x0, y1 - y0).extrude(z1 - z0)


def cyl_z(r, z0, z1, cx=0, cy=0):
    return wp_xy(z0).center(cx, cy).circle(r).extrude(z1 - z0)


def cyl_y(r, y0, y1, cx=0, cz=Z_AX):
    return cq.Workplane("XZ").workplane(offset=-y1).center(cx, cz).circle(r).extrude(y1 - y0)


def poly_y(pts, y0, y1):
    """prism along Y from polygon given in (x, z)"""
    return cq.Workplane("XZ").workplane(offset=-y1).polyline(pts).close().extrude(y1 - y0)


def poly_z(pts, z0, z1):
    return wp_xy(z0).polyline(pts).close().extrude(z1 - z0)


def revolve_y(pts):
    """solid of revolution about the optical axis from (r, y) profile"""
    return cq.Workplane("XY").polyline(pts).close().revolve(360, (0, 0, 0), (0, 1, 0)).translate((0, 0, Z_AX))


def loc2w(x, y, ang=0.0):
    """outer-frame local coords -> world (right side), optionally rotated by ang degrees about the pivot"""
    a = math.radians(45 + ang)
    return (OUT_PIV[0] + x * math.cos(a) - y * math.sin(a), OUT_PIV[1] + x * math.sin(a) + y * math.cos(a))


def place_outer(obj, ang=0.0):
    return obj.rotate((0, 0, 0), (0, 0, 1), 45 + ang).translate((OUT_PIV[0], OUT_PIV[1], 0))


def mirror_x(obj):
    return obj.mirror("YZ")


def vrot(obj, sign):
    return obj.rotate((0, 0, 0), (0, 0, 1), 135 if sign < 0 else 45).translate((0, IN_APEX_Y, 0))


B_BACK = loc2w(25, -11.7)                                   # lid boss in the dead zone behind the outer mirror
B_FRONT = (103 + WX0 - 4 * S2, 103 + 4 * S2)                # lid boss on the side wall near the front
BODY_OUTLINE = [(0, -WALL), (XB_IN + WOFF - WALL, -WALL), (XF_IN + WOFF, Y_FRONT), (0, Y_FRONT)]


# ---------------- BODY HALF (right, x >= 0) ----------------
def body_half():
    b = poly_z(BODY_OUTLINE, -WALL, H_IN)
    b = b.cut(poly_z([(-1, 0), (XB_IN, 0), (XF_IN + 2, Y_FRONT + 2), (-1, Y_FRONT + 2)], 0, H_IN + 2))
    for c in (B_BACK, B_FRONT):                                         # lid bosses (outside the light path)
        b = b.union(cyl_z(4.5, 0, H_IN, *c))
    b = b.intersect(poly_z(BODY_OUTLINE, -WALL, H_IN))
    for c in (B_BACK, B_FRONT):
        b = b.cut(cyl_z(M3_TAP / 2, H_IN - 12, H_IN + 1, *c))
    b = b.union(cyl_z(2.5, 0, 4.5, *OUT_PIV))                           # pivot stub for the outer frame
    # lens port: circle + 45 deg roof (printable without support, open to the top edge)
    r = PORT_D / 2 + 2
    b = b.cut(cyl_y(r, -WALL - 1, 1))
    b = b.cut(poly_y([(-r * S2, Z_AX + r * S2), (r * S2, Z_AX + r * S2), (0, Z_AX + r / S2)], -WALL - 1, 1))
    for (x, dz) in BOLTS:                                                # stack bolts
        b = b.cut(cyl_y(M3 / 2, -WALL - 1, 1, cx=x, cz=Z_AX + dz))
    for y in (20, 70):                                                   # joint plate: countersunk M3 from inside
        b = b.cut(cyl_z(M3 / 2, -WALL - 1, 1, 7, y))
        b = b.cut(cq.Solid.makeCone(1.7, 3.4, 1.7, cq.Vector(7, y, -1.7), cq.Vector(0, 0, 1)))
    b = b.cut(cyl_z(M3 / 2, -WALL - 1, 1, 25, IN_APEX_Y + 25))                      # inner drawer screw (from below)
    return b


def joint_plate():
    t = 4.5
    p = box3(-15, 15, 2, 96, -WALL - t, -WALL)
    for x in (-7, 7):
        for y in (20, 70):
            p = p.cut(cyl_z(M3 / 2, -WALL - t - 1, -WALL + 1, x, y))
            p = p.cut(wp_xy(-WALL - t - 0.01).center(x, y).polygon(6, 6.4).extrude(2.4))
    return p


# ---------------- LID ----------------
def _lid_blank():
    l = poly_z(BODY_OUTLINE, H_IN, H_IN + WALL)
    for c in (B_BACK, B_FRONT, IN_POST):
        l = l.cut(cyl_z(M3 / 2, H_IN - 1, H_IN + WALL + 1, *c))
        l = l.cut(cyl_z(3.2, H_IN + WALL - 1.0, H_IN + WALL + 1, *c))
    l = l.cut(cyl_z(3.2, H_IN - 1, H_IN + WALL + 1, *OUT_PIV))          # top pivot pin
    pts = []                                                             # lock slot (arc about the pivot)
    a_lo, a_hi, n = LOCK_A0 - SWING_NEG - 3.4, LOCK_A0 + SWING_POS + 3.4, 32
    for i in range(n + 1):
        a = math.radians(a_lo + (a_hi - a_lo) * i / n)
        pts.append((OUT_PIV[0] + LOCK_R * math.cos(a), OUT_PIV[1] + LOCK_R * math.sin(a)))
    l = l.cut(wp_xy(H_IN - 1).polyline(pts).offset2D(M3 / 2 + 0.2).extrude(WALL + 2))
    for d in range(-int(SWING_NEG), int(SWING_POS) + 1):                 # scale ticks, 1 deg
        a = LOCK_A0 + d
        r1 = LOCK_R + 11.0
        r2 = r1 + (4.5 if d % 4 == 0 else (3.2 if d % 2 == 0 else 2.2))
        rm = (r1 + r2) / 2
        c = (OUT_PIV[0] + rm * math.cos(math.radians(a)), OUT_PIV[1] + rm * math.sin(math.radians(a)))
        t = wp_xy(H_IN + WALL - 0.6).center(*c).rect(r2 - r1, 0.6).extrude(1)
        l = l.cut(t.rotate((c[0], c[1], 0), (c[0], c[1], 1), a))
    for y in (40, 95):                                                   # joint strip
        l = l.cut(cyl_z(M3 / 2, H_IN - 1, H_IN + WALL + 1, 7, y))
    return l


def lid_half(right=True):
    l = _lid_blank()
    if not right:
        l = mirror_x(l)
    sx = 1 if right else -1
    for d in (-4, 0, 4, 8):                                              # labels (never mirrored)
        a = math.radians(LOCK_A0 + d)
        c = (sx * (OUT_PIV[0] + (LOCK_R + 20) * math.cos(a)), OUT_PIV[1] + (LOCK_R + 20) * math.sin(a))
        l = l.cut(wp_xy(H_IN + WALL - 0.6).center(*c).text(str(d), 4.6, 1, kind="bold", halign="center", valign="center"))
    return l


def lid_joint_strip():
    p = box3(-15, 15, 30, 105, H_IN + WALL, H_IN + WALL + 2.5)
    for x in (-7, 7):
        for y in (40, 95):
            p = p.cut(cyl_z(M3 / 2, H_IN, H_IN + 10, x, y))
    return p


# ---------------- OUTER MIRROR FRAME (local: origin = pivot, x along mirror, +y = reflective/interior side) ----------------
def outer_frame_local():
    f = None
    for z0 in (0, TOPZ):
        r = box3(0, OUT_L, -RAIL / 2, RAIL / 2, z0, z0 + RAIL_H).union(cyl_z(5.5, z0, z0 + RAIL_H))
        f = r if f is None else f.union(r)
    f = f.cut(box3(-10, 10, -10, -RAIL / 2, -1, TOPZ + RAIL_H + 1))                     # flat back (print face)
    f = f.union(box3(-4, 14, -RAIL / 2, -GROOVE / 2, 0, TOPZ + RAIL_H))                 # back post, behind the glass
    f = f.union(box3(LOCK_LX - 7, LOCK_LX + 7, RAIL / 2, 16, TOPZ, TOPZ + RAIL_H))      # lock tab
    f = f.cut(box3(-3.5, OUT_L + 1, -GROOVE / 2, GROOVE / 2, GZ0, TOPZ + 3))            # glass channel (open at front)
    f = f.cut(cyl_z(2.75, -1, 5.0))                                                      # floor stub socket
    f = f.cut(cyl_z(3.0, TOPZ + 3.5, TOPZ + RAIL_H + 1))                                 # top pin socket
    f = f.cut(cyl_z(M3 / 2, TOPZ - 1, TOPZ + RAIL_H + 1, LOCK_LX, LOCK_LY))              # lock screw
    f = f.cut(box3(LOCK_LX - 2.9, LOCK_LX + 2.9, LOCK_LY - 3.3, 17, TOPZ + RAIL_H - 4.6, TOPZ + RAIL_H - 2.0))  # nut slot
    f = f.cut(cq.Workplane("XZ").workplane(offset=-5).center(OUT_L - 1.5, 6.8).circle(M3_TAP / 2).extrude(10))  # glass retainer
    return f


def outer_frame(right=True):
    f = place_outer(outer_frame_local())
    return f if right else mirror_x(f)


def glass_outer(right=True, ang=0.0):
    g = place_outer(box3(-3, OUT_L - 3, -GLASS_T / 2, GLASS_T / 2, GZ0, GZ0 + MIR_H), ang)
    return g if right else mirror_x(g)


def pin_top():
    """headed pivot pin, print orientation: head down"""
    return cyl_z(5.0, 0, 1.5).union(cyl_z(2.85, 1.5, 1.5 + WALL + 1.0 + 4.3))


def pin_top_placed(right=True):
    p = pin_top().rotate((0, 0, 0), (1, 0, 0), 180).translate((OUT_PIV[0], OUT_PIV[1], H_IN + WALL + 1.5))
    return p if right else mirror_x(p)


def cursor():
    """index cursor riding in the lid slot; assembly orientation (key down). +x = radially outward."""
    c = box3(-7, 5, -6, 6, 0, 3).union(poly_z([(5, -3), (9.5, 0), (5, 3)], 0, 3))
    for y0, y1 in ((2.4, 4.5), (-4.5, -2.4)):
        c = c.union(box3(-1.5, 1.5, y0, y1, -1.6, 0))
    return c.cut(cyl_z(M3 / 2, -2, 4))


def cursor_placed(right=True, ang=0.0):
    a = LOCK_A0 + ang
    c = cursor().rotate((0, 0, 0), (0, 0, 1), a).translate(
        (OUT_PIV[0] + LOCK_R * math.cos(math.radians(a)), OUT_PIV[1] + LOCK_R * math.sin(math.radians(a)), H_IN + WALL + 0.2))
    return c if right else mirror_x(c)


# ---------------- INNER V (front drawer) ----------------
def inner_frame():
    f = None
    for s in (-1, 1):
        r = vrot(box3(0, IN_L + 2, -RAIL / 2, RAIL / 2, 0, RAIL_H), s)
        f = r if f is None else f.union(r)
        f = f.union(box3(s * IN_POST[0] - 4, s * IN_POST[0] + 4, IN_POST[1] - 4, IN_POST[1] + 4, 0, TOPZ))
    f = f.union(box3(-IN_TIP[0], IN_TIP[0], IN_POST[1] + 4 - 2.4, IN_POST[1] + 4, 0, TOPZ))   # front panel
    for s in (-1, 1):
        f = f.cut(vrot(box3(0, IN_L - 0.2, -GROOVE / 2, GROOVE / 2, GZ0, TOPZ + 5), s))
        f = f.cut(cyl_z(M3_TAP / 2, TOPZ - 10, TOPZ + 1, s * IN_POST[0], IN_POST[1]))
        f = f.cut(cyl_z(M3_TAP / 2, -1, 5.0, s * 25, IN_APEX_Y + 25))
    return f


def inner_top():
    z0, z1 = TOPZ, TOPZ + 8.5
    t = box3(-IN_TIP[0], IN_TIP[0], IN_POST[1], IN_POST[1] + 4, z0, z1)
    for s in (-1, 1):
        t = t.union(vrot(box3(0, IN_L + 2, -RAIL / 2, RAIL / 2, z0, z1), s))
        t = t.union(box3(s * IN_POST[0] - 4, s * IN_POST[0] + 4, IN_POST[1] - 4, IN_POST[1] + 4, z0, z1))
    for s in (-1, 1):
        t = t.cut(vrot(box3(0, IN_L - 0.2, -GROOVE / 2, GROOVE / 2, z0 - 1, z0 + 3), s))
        t = t.cut(cyl_z(M3 / 2, z0 - 1, z1 + 1, s * IN_POST[0], IN_POST[1]))
    return t


def glass_inner(s):
    return vrot(box3(1, IN_L - 1, -GLASS_T / 2, GLASS_T / 2, GZ0, GZ0 + MIR_H), s)


# ---------------- FILTER STAGE (3 flat plates between back wall and rotor) ----------------
def _stage_outline(y0, y1):
    p = box3(-FP_HW, FP_HW, y0, y1, Z_AX + FP_ZB, Z_AX + FP_ZT)
    return p.intersect(cyl_y(86, y0 - 1, y1 + 1))


def _stage_plate(y0, y1, half_w, zb):
    p = _stage_outline(y0, y1).cut(box3(-half_w, half_w, y0 - 1, y1 + 1, Z_AX + zb, Z_AX + FP_ZT + 5))
    for (x, dz) in BOLTS:
        for s in (-1, 1):
            p = p.cut(cyl_y(M3 / 2, y0 - 1, y1 + 1, cx=s * x, cz=Z_AX + dz))
    return p


def filter_spacer(slot=1):
    y1 = Y_BW if slot == 1 else Y_BW - SP_T - LIP_T
    return _stage_plate(y1 - SP_T, y1, FILT_HW, FILT_ZB)


def filter_lip():
    y1 = Y_BW - SP_T
    return _stage_plate(y1 - LIP_T, y1, FILT_HW - 5, FILT_ZB + 6)


# ---------------- ROTOR ----------------
def gear_profile_pts(r_pitch, n, mod=0.8):
    ra, rr = r_pitch + mod, r_pitch - 1.25 * mod
    pts = []
    for i in range(n):
        a, da = 2 * math.pi * i / n, 2 * math.pi / n
        for (r_, frac) in [(rr, 0.0), (rr, 0.2), (ra, 0.35), (ra, 0.65), (rr, 0.8)]:
            pts.append((r_ * math.cos(a + frac * da), r_ * math.sin(a + frac * da)))
    return pts


def rotor():
    r = _stage_outline(Y_FP1, Y_FP0).union(cyl_y(72, Y_FP1, Y_FP0))                      # face plate
    r = r.union(cq.Workplane("XZ").workplane(offset=-Y_FP1).center(0, Z_AX)
                .polyline(gear_profile_pts(GEAR_R, GEAR_N)).close().extrude(Y_FP1 - Y_G1))
    r = r.union(revolve_y([(0, Y_G1 + 0.1), (NECK_R, Y_G1 + 0.1), (NECK_R, Y_N1), (FLG_R, Y_C1), (FLG_R, Y_R1), (0, Y_R1)]))
    r = r.cut(cyl_y(PORT_D / 2, Y_R1 - 1, Y_FP0 + 1))                                     # port
    r = r.cut(cyl_y(PORT_D / 2 + 3, Y_R1 - 1, Y_R1 + 3))                                  # reducer seat
    for (x, dz) in BOLTS:
        for s in (-1, 1):
            r = r.cut(cyl_y(M3_TAP / 2, Y_FP0 - 12, Y_FP0 + 1, cx=s * x, cz=Z_AX + dz))
    return r


def reducer_ring(inner_d):
    ro = PORT_D / 2 + 3 - 0.1
    ring = cyl_y(ro, Y_R1, Y_R1 + 3).cut(cyl_y(inner_d / 2, Y_R1 - 1, Y_R1 + 4))
    for i in range(6):                                                                    # crush ribs
        a = math.radians(i * 60 + 30)
        ring = ring.union(cyl_y(0.6, Y_R1, Y_R1 + 3, cx=(ro - 0.3) * math.cos(a), cz=Z_AX + (ro - 0.3) * math.sin(a)))
    return ring


# ---------------- STATOR (fixed V-groove bearing, two halves) ----------------
def _bearing_void():
    c = STA_C
    return revolve_y([(0, STA_F + 1), (NECK_R + c, STA_F + 1), (NECK_R + c, Y_N1), (FLG_R + c, Y_C1), (FLG_R + c, Y_R1 - 0.4),
                      (NECK_R + 1, Y_R1 - 0.4), (NECK_R + 1, STA_B - 1), (0, STA_B - 1)])


def _stator_ring():
    return cyl_y(STA_R, STA_B, STA_F)


def stator_top():
    s = _stator_ring().union(box3(-48, 48, STA_B, STA_F, Z_AX + 30, Z_AX + STA_R + 2))    # flat crown = print base
    ym = (STA_F + STA_B) / 2
    for sx in (-1, 1):
        x0, x1 = (60, 78) if sx > 0 else (-78, -60)
        s = s.union(box3(x0, x1, STA_B, STA_F, Z_AX, Z_AX + 7))
        s = s.union(poly_y([(sx * 60, Z_AX + 7), (sx * 78, Z_AX + 7), (sx * 60, Z_AX + 25)], STA_B, STA_F))   # 45 deg gusset
        s = s.cut(cyl_z(M3 / 2, Z_AX - 1, Z_AX + 8, sx * 72, ym))
        s = s.cut(wp_xy(Z_AX + 4.4).center(sx * 72, ym).polygon(6, 6.5).extrude(40))     # hex well for the M3 nut
    s = s.cut(_bearing_void())
    return s.intersect(box3(-200, 200, -100, 50, Z_AX, Z_AX + 200))


def stator_bottom(drop, holes, tab_hw):
    """drop = distance from optical axis down to the foot's underside; holes = x positions of 1/4" holes"""
    zb = Z_AX - drop
    s = _stator_ring().union(box3(-48, 48, STA_B, STA_F, zb, Z_AX - 30))                  # riser
    s = s.union(box3(-tab_hw, tab_hw, STA_B - 24, STA_F, zb, zb + 10))                    # foot tab (extends toward camera)
    for sx in (-1, 1):
        x0, x1 = (60, 78) if sx > 0 else (-78, -60)
        s = s.union(box3(x0, x1, STA_B, STA_F, Z_AX - 7, Z_AX))
        s = s.union(poly_y([(sx * 60, Z_AX - 7), (sx * 78, Z_AX - 7), (sx * 60, Z_AX - 25)], STA_B, STA_F))   # 45 deg gusset
        s = s.cut(cyl_z(M3 / 2, Z_AX - 40, Z_AX + 1, sx * 72, (STA_F + STA_B) / 2))
        s = s.cut(cyl_z(3.3, Z_AX - 40, Z_AX - 6, sx * 72, (STA_F + STA_B) / 2))
    s = s.cut(_bearing_void())
    for hx in holes:
        s = s.cut(cyl_z(3.3, zb - 1, zb + 11, hx, STA_B - 12))
    return s.intersect(box3(-200, 200, -100, 50, zb - 1, Z_AX))


def stator_bottom_lws15():
    return stator_bottom(72.0, (0, -30, 30), 48)


def stator_bottom_studio19():
    return stator_bottom(103.0, (0, -52, 52), 62)


# ---------------- catalogue ----------------
def build_all():
    P = {}
    P["body_right"] = body_half()
    P["body_left"] = mirror_x(body_half())
    P["joint_plate_floor"] = joint_plate()
    P["lid_right"] = lid_half(True)
    P["lid_left"] = lid_half(False)
    P["lid_joint_strip"] = lid_joint_strip()
    P["outer_frame_right"] = outer_frame(True)
    P["outer_frame_left"] = outer_frame(False)
    P["pin_top_x2"] = pin_top()
    P["cursor_x2"] = cursor()
    P["inner_frame"] = inner_frame()
    P["inner_top"] = inner_top()
    P["filter_spacer_x2"] = filter_spacer(1)
    P["filter_lip"] = filter_lip()
    P["rotor"] = rotor()
    P["stator_top"] = stator_top()
    P["stator_bottom_lws15"] = stator_bottom_lws15()
    P["stator_bottom_studio19"] = stator_bottom_studio19()
    P["reducer_82"] = reducer_ring(82.6)
    P["reducer_77"] = reducer_ring(77.6)
    P["reducer_72"] = reducer_ring(72.6)
    return P


if __name__ == "__main__":
    for f in os.listdir(OUT):
        if f.endswith(".stl"):
            os.remove(os.path.join(OUT, f))
    for name, obj in build_all().items():
        bb = obj.val().BoundingBox()
        print(f"{name:24s} {bb.xlen:7.1f} x {bb.ylen:7.1f} x {bb.zlen:7.1f} mm   solids={obj.solids().size()}")
        cq.exporters.export(obj, os.path.join(OUT, f"{name}.stl"), tolerance=0.05, angularTolerance=0.2)
    print("H_IN", H_IN, "Z_AX", Z_AX, "LOCK_R", round(LOCK_R, 2), "LOCK_A0", round(LOCK_A0, 2), "B_BACK", B_BACK, "B_FRONT", B_FRONT)
