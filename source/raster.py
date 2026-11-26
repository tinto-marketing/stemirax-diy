"""Tiny numpy z-buffer rasterizer (orthographic) for verification renders."""
import numpy as np
from PIL import Image

def look(meshes, view_dir, up=(0, 0, 1), W=1400, H=1000, light=(0.3, -0.5, 0.8), bg=(245, 245, 247), margin=0.06):
    d = np.array(view_dir, float); d /= np.linalg.norm(d)      # direction from camera toward scene
    u = np.array(up, float)
    r = np.cross(d, u); r /= np.linalg.norm(r)
    uu = np.cross(r, d)
    R = np.stack([r, uu, -d])          # rows: screen x, screen y, depth(toward camera)
    L = np.array(light, float); L /= np.linalg.norm(L)
    allv = np.vstack([m.vertices for _, m in meshes])
    p = allv @ R.T
    mn, mx = p.min(0), p.max(0)
    span = max(mx[0] - mn[0], mx[1] - mn[1]) * (1 + 2 * margin)
    cx, cy = (mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2
    scale = min(W, H) / span
    zbuf = np.full((H, W), -1e9)
    img = np.empty((H, W, 3), np.uint8); img[:] = bg
    for name, m in meshes:
        col = np.array(m.visual.face_colors[0][:3], float) / 255
        V = m.vertices @ R.T
        sx = (V[:, 0] - cx) * scale + W / 2
        sy = H / 2 - (V[:, 1] - cy) * scale
        sz = V[:, 2]
        F = m.faces
        n = m.face_normals
        shade = 0.35 + 0.65 * np.clip(n @ L, 0, 1)
        # back-facing-ish darker rim: none
        for fi in range(len(F)):
            i0, i1, i2 = F[fi]
            x0, y0, x1, y1, x2, y2 = sx[i0], sy[i0], sx[i1], sy[i1], sx[i2], sy[i2]
            xmin, xmax = int(max(0, np.floor(min(x0, x1, x2)))), int(min(W - 1, np.ceil(max(x0, x1, x2))))
            ymin, ymax = int(max(0, np.floor(min(y0, y1, y2)))), int(min(H - 1, np.ceil(max(y0, y1, y2))))
            if xmax < xmin or ymax < ymin:
                continue
            det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
            if abs(det) < 1e-9:
                continue
            xs = np.arange(xmin, xmax + 1) + 0.5
            ys = np.arange(ymin, ymax + 1) + 0.5
            X, Y = np.meshgrid(xs, ys)
            w0 = ((x1 - X) * (y2 - Y) - (x2 - X) * (y1 - Y)) / det
            w1 = ((x2 - X) * (y0 - Y) - (x0 - X) * (y2 - Y)) / det
            w2 = 1 - w0 - w1
            inside = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
            if not inside.any():
                continue
            z = w0 * sz[i0] + w1 * sz[i1] + w2 * sz[i2]
            sub = zbuf[ymin:ymax + 1, xmin:xmax + 1]
            upd = inside & (z > sub)
            sub[upd] = z[upd]
            c = np.clip(col * shade[fi], 0, 1) * 255
            img[ymin:ymax + 1, xmin:xmax + 1][upd] = c.astype(np.uint8)
    return Image.fromarray(img)
