import { getProgress, unlockCylinderShape, markMathChallenge } from '../../state/progress.js';

// ================= 轻量高精度 3D 网格剖切引擎 =================
function vecAdd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function vecSub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function vecScale(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
function vecDot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function vecCross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}
function vecNorm(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

// 生成封闭 3D 多面体网格（每个面为顶点数组，法线朝外）
function buildSolidMesh(type) {
  const faces = [];
  if (type === 'cylinder') {
    const N = 40;
    const R = 1.05;
    const H = 1.35; // y from -H to +H
    const topRing = [];
    const botRing = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      topRing.push([Math.cos(a) * R, H, Math.sin(a) * R]);
      botRing.push([Math.cos(a) * R, -H, Math.sin(a) * R]);
    }
    // 顶面与底面
    faces.push({ pts: [...topRing].reverse(), kind: 'cap' });
    faces.push({ pts: [...botRing], kind: 'cap' });
    // 侧面
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      faces.push({
        pts: [botRing[i], topRing[i], topRing[j], botRing[j]],
        kind: 'side',
      });
    }
  } else if (type === 'cone') {
    const N = 40;
    const R = 1.15;
    const H = 1.45;
    const apex = [0, H, 0];
    const botRing = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      botRing.push([Math.cos(a) * R, -H * 0.85, Math.sin(a) * R]);
    }
    faces.push({ pts: [...botRing], kind: 'cap' });
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      faces.push({ pts: [botRing[i], apex, botRing[j]], kind: 'side' });
    }
  } else {
    // cube or box
    const sx = type === 'box' ? 1.45 : 1.1;
    const sy = type === 'box' ? 0.95 : 1.1;
    const sz = type === 'box' ? 1.0 : 1.1;
    const v = [
      [-sx, -sy, -sz], [sx, -sy, -sz], [sx, sy, -sz], [-sx, sy, -sz],
      [-sx, -sy, sz],  [sx, -sy, sz],  [sx, sy, sz],  [-sx, sy, sz],
    ];
    const idxFaces = [
      [0, 3, 2, 1], [4, 5, 6, 7],
      [0, 1, 5, 4], [2, 3, 7, 6],
      [1, 2, 6, 5], [0, 4, 7, 3],
    ];
    idxFaces.forEach((f, i) => faces.push({ pts: f.map((k) => v[k]), kind: i < 2 ? 'cap' : 'side' }));
  }
  return faces;
}

// 用平面 n·p - d >= 0 或 <= 0 裁剪凸多边形
function clipPoly(pts, n, d, keepPositive) {
  const out = [];
  const len = pts.length;
  for (let i = 0; i < len; i++) {
    const A = pts[i];
    const B = pts[(i + 1) % len];
    const da = (vecDot(n, A) - d) * (keepPositive ? 1 : -1);
    const db = (vecDot(n, B) - d) * (keepPositive ? 1 : -1);
    const inA = da >= -1e-6;
    const inB = db >= -1e-6;
    if (inA && inB) {
      out.push(B);
    } else if (inA && !inB) {
      const t = da / (da - db);
      out.push([
        A[0] + (B[0] - A[0]) * t,
        A[1] + (B[1] - A[1]) * t,
        A[2] + (B[2] - A[2]) * t,
      ]);
    } else if (!inA && inB) {
      const t = da / (da - db);
      out.push([
        A[0] + (B[0] - A[0]) * t,
        A[1] + (B[1] - A[1]) * t,
        A[2] + (B[2] - A[2]) * t,
      ]);
      out.push(B);
    }
  }
  return out;
}

// 收集平面与所有面的交点并排序成凸多边形（截面）
function sliceMesh(mesh, n, d) {
  const posFaces = [];
  const negFaces = [];
  const sectionPts = [];

  for (const f of mesh) {
    const p1 = clipPoly(f.pts, n, d, true);
    const p2 = clipPoly(f.pts, n, d, false);
    if (p1.length >= 3) posFaces.push({ pts: p1, kind: f.kind });
    if (p2.length >= 3) negFaces.push({ pts: p2, kind: f.kind });

    // 收集落在切面上的交点
    for (let i = 0; i < f.pts.length; i++) {
      const A = f.pts[i];
      const B = f.pts[(i + 1) % f.pts.length];
      const da = vecDot(n, A) - d;
      const db = vecDot(n, B) - d;
      if (Math.abs(da) < 1e-5) {
        sectionPts.push(A);
      } else if ((da > 0 && db < 0) || (da < 0 && db > 0)) {
        const t = da / (da - db);
        sectionPts.push([
          A[0] + (B[0] - A[0]) * t,
          A[1] + (B[1] - A[1]) * t,
          A[2] + (B[2] - A[2]) * t,
        ]);
      }
    }
  }

  // 去重 & 构造切面局部坐标系 (u, v) 按极角排序
  const unique = [];
  for (const p of sectionPts) {
    if (!unique.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-3)) {
      unique.push(p);
    }
  }

  let capPoly = [];
  let poly2D = [];
  if (unique.length >= 3) {
    const center = unique.reduce((acc, p) => [acc[0] + p[0], acc[1] + p[1], acc[2] + p[2]], [0, 0, 0])
      .map((v) => v / unique.length);
    const ref = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u = vecNorm(vecCross(ref, n));
    const v = vecNorm(vecCross(n, u));

    const items = unique.map((p) => {
      const rel = vecSub(p, center);
      const x = vecDot(rel, u);
      const y = vecDot(rel, v);
      return { p, x, y, ang: Math.atan2(y, x) };
    });
    items.sort((a, b) => a.ang - b.ang);
    capPoly = items.map((it) => it.p);
    poly2D = items.map((it) => [it.x, it.y]);
  }

  return { posFaces, negFaces, capPoly, poly2D };
}

// 统计多边形（忽略近似共线点）的“直边顶点数”，用于区分正方体截面的三角形/四边形/五边形/六边形
function countPolygonCorners(poly2D) {
  if (poly2D.length < 3) return 0;
  let corners = 0;
  const n = poly2D.length;
  for (let i = 0; i < n; i++) {
    const prev = poly2D[(i - 1 + n) % n];
    const curr = poly2D[i];
    const next = poly2D[(i + 1) % n];
    const v1 = [curr[0] - prev[0], curr[1] - prev[1]];
    const v2 = [next[0] - curr[0], next[1] - curr[1]];
    const l1 = Math.hypot(v1[0], v1[1]);
    const l2 = Math.hypot(v2[0], v2[1]);
    if (l1 < 1e-3 || l2 < 1e-3) continue;
    const cosA = (v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2);
    if (cosA < 0.996) corners++;
  }
  return corners;
}

// 识别当前切面形状
function classifySection(solidType, tiltDeg, offset, poly2D) {
  if (poly2D.length < 3) {
    return {
      key: 'none',
      name: '切刀在立体外面（未切到）',
      reason: '把“切刀位置”滑块往中间移一移，就能切进立体图形啦！',
      color: '#94a3b8',
    };
  }

  if (solidType === 'cylinder') {
    const R = 1.05;
    const H = 1.35;
    if (tiltDeg <= 2) {
      return {
        key: 'circle',
        name: '圆形 ⭕',
        reason: '切刀水平（平行于上下底面）横切，切出的截面和底面一模一样，是一个标准圆形！',
        color: '#34d399',
      };
    }
    if (tiltDeg >= 88) {
      return {
        key: 'rectangle',
        name: '长方形 ▭',
        reason: '切刀竖直（垂直于底面）纵切！上下两条边是底面的弦，左右两条边是圆柱的高，组成了长方形（如果宽和高刚好相等就是正方形）！',
        color: '#38bdf8',
      };
    }
    // 判断斜切是否穿过了上下底面：平面方程 x*sin(a) + y*cos(a) = d
    const rad = (tiltDeg * Math.PI) / 180;
    const s = Math.sin(rad);
    const c = Math.cos(rad);
    const yMax = (offset + R * s) / c;
    const yMin = (offset - R * s) / c;
    if (yMax <= H - 0.02 && yMin >= -H + 0.02) {
      return {
        key: 'ellipse',
        name: '椭圆形 🥚',
        reason: '切刀斜着切，而且完全没有碰到上下底面，只切到了圆圆的侧面，切出的就是拉长了的圆——椭圆形！',
        color: '#fbbf24',
      };
    }
    return {
      key: 'arch',
      name: '拱形 / 截断椭圆 🌙',
      reason: '切刀斜着切并且穿过了底面！注意看：它有一边是直的（切到底面），但另一边依然是圆弧线，所以它不是三角形也不是梯形！',
      color: '#f472b6',
    };
  }

  if (solidType === 'cone') {
    if (tiltDeg <= 2) {
      return { key: 'cone_circle', name: '圆形 ⭕', reason: '水平横切圆锥，切面是一个变小了的圆形！', color: '#34d399' };
    }
    if (tiltDeg >= 86 && Math.abs(offset) <= 0.08) {
      return { key: 'cone_tri', name: '等腰三角形 🔺', reason: '看！从圆锥顶点竖直切下去，就能切出完美的等腰三角形！对比圆柱，圆柱没有尖顶，所以切不出三角形！', color: '#fb923c' };
    }
    if (tiltDeg >= 70) {
      return { key: 'cone_arch', name: '抛物拱形 🌈', reason: '竖直或大角度斜切圆锥（不经过顶点），切面是一条优美的拱形曲线加一条底边！', color: '#f472b6' };
    }
    return { key: 'cone_ellipse', name: '椭圆形 🥚', reason: '小角度斜切圆锥侧面，得到椭圆形截面！', color: '#fbbf24' };
  }

  // 正方体 / 长方体
  const corners = countPolygonCorners(poly2D);
  const map = {
    3: { name: '三角形 🔺', reason: '斜着切掉正方体/长方体的一个“角”，切到了3个平面，就能轻松切出三角形！', color: '#fb923c' },
    4: { name: '四边形（长方形/正方形/梯形）▭', reason: '切刀穿过4个平面，得到长方形、正方形或梯形！', color: '#38bdf8' },
    5: { name: '五边形 ⬠', reason: '厉害！切刀同时穿过了5个平面，切出了五边形！', color: '#a78bfa' },
    6: { name: '六边形 ⬡', reason: '超强空间感！切刀同时穿过了6个平面，切出了六边形！', color: '#34d399' },
  };
  const info = map[corners] || { name: `${corners}边形`, reason: `切刀穿过了 ${corners} 个平面！`, color: '#38bdf8' };
  return { key: `poly_${corners}`, ...info };
}

export function renderSolidCutLab(container) {
  let solidType = 'cylinder';
  let tiltDeg = 0;     // 切刀倾角 0 ~ 90
  let yawCutDeg = 0;   // 水平旋转切刀（对正方体斜切角超有用）
  let offset = 0;      // 切刀平移 -1.2 ~ 1.2
  let isSplit = true;  // 是否切开分离
  let splitAnim = 1;   // 0 ~ 1 动画插值

  // 3D 观察视角
  let rotX = -0.38;
  let rotY = 0.62;
  let dragging = false;
  let lastMX = 0;
  let lastMY = 0;
  let rafId = null;

  container.innerHTML = `
    <div class="card">
      <div class="card-title">3D 立体截面实验室</div>

      <div class="sub-tabs" id="solid-selector" style="margin-bottom:18px;">
        <button class="sub-tab active-math" data-solid="cylinder">圆柱体</button>
        <button class="sub-tab" data-solid="cone">圆锥体</button>
        <button class="sub-tab" data-solid="cube">正方体</button>
        <button class="sub-tab" data-solid="box">长方体</button>
      </div>

      <div class="grid-2">
        <div>
          <div class="canvas-box" style="cursor:grab;" id="canvas3d-wrap">
            <canvas id="solid-3d-canvas" width="620" height="400"></canvas>
            <div style="position:absolute;left:12px;bottom:10px;background:rgba(17,24,39,0.75);color:#d1d5db;font-size:12px;padding:4px 10px;border-radius:999px;pointer-events:none;">
              按住拖动可 360° 旋转观察
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
            <button class="btn btn-gold" id="btn-toggle-cut">切开 / 合上</button>
            <button class="btn btn-soft btn-sm" id="preset-h">水平横切 (0°)</button>
            <button class="btn btn-soft btn-sm" id="preset-oblique">斜切侧面 (35°)</button>
            <button class="btn btn-soft btn-sm" id="preset-arch">斜切穿底 (55°)</button>
            <button class="btn btn-soft btn-sm" id="preset-v">竖直纵切 (90°)</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="panel-soft">
            <div style="font-size:13.5px;font-weight:700;margin-bottom:12px;">切面控制</div>

            <div class="control-row">
              <div class="control-label">
                <span>切刀倾斜角度（0° 横切 → 90° 竖切）</span>
                <span class="val" id="val-tilt">0°</span>
              </div>
              <input type="range" id="rng-tilt" min="0" max="90" step="1" value="0" />
            </div>

            <div class="control-row">
              <div class="control-label">
                <span>切刀平移位置</span>
                <span class="val" id="val-offset">0.00</span>
              </div>
              <input type="range" id="rng-offset" min="-1.15" max="1.15" step="0.03" value="0" />
            </div>

            <div class="control-row" id="row-yaw" style="display:none;">
              <div class="control-label">
                <span>切刀水平旋转角</span>
                <span class="val" id="val-yaw">0°</span>
              </div>
              <input type="range" id="rng-yaw" min="0" max="90" step="1" value="0" />
            </div>
          </div>

          <div style="background:#111827;color:#fff;border-radius:14px;padding:16px;display:flex;gap:14px;align-items:center;">
            <canvas id="section-2d-canvas" width="150" height="150" style="width:124px;height:124px;background:#1f2937;border-radius:10px;flex-shrink:0;"></canvas>
            <div>
              <div style="font-size:11.5px;color:#9ca3af;font-weight:600;letter-spacing:0.04em;">2D 正视截面</div>
              <div id="sec-shape-name" style="font-size:19px;font-weight:800;color:#34d399;margin:4px 0;">圆形</div>
              <div id="sec-shape-reason" style="font-size:12.5px;color:#d1d5db;line-height:1.55;"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card" id="cylinder-mystery-card">
      <div class="card-title">圆柱体截面规律总结（海淀高频考点）</div>
      <p style="font-size:13.5px;color:var(--ink-secondary);margin-bottom:10px;">
        调整上方切刀，亲手切出圆柱体的 4 种有效截面以点亮图鉴：
      </p>
      <div class="checklist-grid" id="cylinder-checklist"></div>

      <div class="panel-soft" style="margin-top:16px;border-color:var(--chinese-border);background:var(--chinese-tint);">
        <div style="font-weight:700;color:var(--chinese);font-size:14px;margin-bottom:6px;">
          为什么圆柱体一刀绝对切不出「三角形」和「梯形」？
        </div>
        <div style="font-size:13.5px;color:var(--ink-secondary);line-height:1.7;">
          1. 三角形需要 3 条直边，梯形需要 4 条直边且仅有一组对边平行。<br>
          2. 圆柱体侧面是曲面：竖直纵切（90°）时两侧切痕互相平行且等长，只能得到长方形或正方形；只要斜切，曲面切痕立刻变成弧线，永远无法构成三角形或梯形。<br>
          <button class="btn btn-soft btn-sm" id="btn-compare-cone" style="margin-top:10px;">切换至圆锥体，对比查看如何切出三角形 →</button>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">随堂检测</div>
      <div id="solid-quiz-box"></div>
    </div>
  `;

  const canvas3d = container.querySelector('#solid-3d-canvas');
  const ctx3d = canvas3d.getContext('2d');
  const canvas2d = container.querySelector('#section-2d-canvas');
  const ctx2d = canvas2d.getContext('2d');

  const rngTilt = container.querySelector('#rng-tilt');
  const rngOffset = container.querySelector('#rng-offset');
  const rngYaw = container.querySelector('#rng-yaw');
  const rowYaw = container.querySelector('#row-yaw');

  function getPlane() {
    const rad = (tiltDeg * Math.PI) / 180;
    const yaw = (yawCutDeg * Math.PI) / 180;
    // 法线 n：tilt=0 时为 (0, 1, 0) 水平面；tilt=90 时为 (cos yaw, 0, sin yaw) 竖直面
    const n = [
      Math.sin(rad) * Math.cos(yaw),
      Math.cos(rad),
      Math.sin(rad) * Math.sin(yaw),
    ];
    return { n: vecNorm(n), d: offset };
  }

  function project3D(p, W, H) {
    // 绕 Y 轴旋转 rotY，再绕 X 轴旋转 rotX
    const cy = Math.cos(rotY), sy = Math.sin(rotY);
    const cx = Math.cos(rotX), sx = Math.sin(rotX);
    const x1 = p[0] * cy - p[2] * sy;
    const z1 = p[0] * sy + p[2] * cy;
    const y2 = p[1] * cx - z1 * sx;
    const z2 = p[1] * sx + z1 * cx;

    const camDist = 5.4;
    const fov = 370;
    const scale = fov / (camDist - z2);
    return {
      x: W / 2 + x1 * scale,
      y: H / 2 - y2 * scale,
      z: z2,
    };
  }

  function renderChecklist() {
    const unlocked = getProgress().unlockedShapes;
    const items = [
      { key: 'circle', label: '⭕ 圆形（水平切）', ok: true },
      { key: 'ellipse', label: '🥚 椭圆形（斜切侧面）', ok: true },
      { key: 'rectangle', label: '▭ 长方形（竖直切）', ok: true },
      { key: 'arch', label: '🌙 拱形（斜切穿底）', ok: true },
      { key: 'tri', label: '❌ 三角形（不可能！）', ok: false },
      { key: 'trap', label: '❌ 梯形（不可能！）', ok: false },
    ];
    container.querySelector('#cylinder-checklist').innerHTML = items.map((it) => {
      if (!it.ok) return `<div class="shape-badge impossible">${it.label}</div>`;
      const done = unlocked.includes(it.key);
      return `<div class="shape-badge ${done ? 'unlocked' : ''}">${done ? '✅ ' : '🔒 '}${it.label}</div>`;
    }).join('');
  }

  function draw2DSection(poly2D, color) {
    const W = canvas2d.width;
    const H = canvas2d.height;
    ctx2d.clearRect(0, 0, W, H);
    ctx2d.fillStyle = '#1e293b';
    ctx2d.fillRect(0, 0, W, H);

    // 网格线
    ctx2d.strokeStyle = 'rgba(148,163,184,0.15)';
    ctx2d.lineWidth = 1;
    for (let i = 25; i < W; i += 25) {
      ctx2d.beginPath(); ctx2d.moveTo(i, 0); ctx2d.lineTo(i, H); ctx2d.stroke();
      ctx2d.beginPath(); ctx2d.moveTo(0, i); ctx2d.lineTo(W, i); ctx2d.stroke();
    }

    if (poly2D.length < 3) {
      ctx2d.fillStyle = '#94a3b8';
      ctx2d.font = '12px sans-serif';
      ctx2d.textAlign = 'center';
      ctx2d.fillText('未切到图形', W / 2, H / 2);
      return;
    }

    let maxAbs = 0.01;
    poly2D.forEach(([x, y]) => {
      maxAbs = Math.max(maxAbs, Math.abs(x), Math.abs(y));
    });
    const scale = (W * 0.38) / Math.max(maxAbs, 1.0);

    ctx2d.save();
    ctx2d.beginPath();
    poly2D.forEach(([x, y], i) => {
      const px = W / 2 + x * scale;
      const py = H / 2 - y * scale;
      if (i === 0) ctx2d.moveTo(px, py);
      else ctx2d.lineTo(px, py);
    });
    ctx2d.closePath();
    ctx2d.fillStyle = color + '55';
    ctx2d.fill();
    ctx2d.strokeStyle = color;
    ctx2d.lineWidth = 3;
    ctx2d.stroke();
    ctx2d.restore();
  }

  function renderScene() {
    const W = canvas3d.width;
    const H = canvas3d.height;
    ctx3d.clearRect(0, 0, W, H);

    const bg = ctx3d.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, W * 0.65);
    bg.addColorStop(0, '#1e293b');
    bg.addColorStop(1, '#0f172a');
    ctx3d.fillStyle = bg;
    ctx3d.fillRect(0, 0, W, H);

    const mesh = buildSolidMesh(solidType);
    const { n, d } = getPlane();
    const { posFaces, negFaces, capPoly, poly2D } = sliceMesh(mesh, n, d);

    const info = classifySection(solidType, tiltDeg, offset, poly2D);
    container.querySelector('#sec-shape-name').textContent = info.name;
    container.querySelector('#sec-shape-name').style.color = info.color;
    container.querySelector('#sec-shape-reason').textContent = info.reason;
    draw2DSection(poly2D, info.color);

    if (solidType === 'cylinder' && ['circle', 'ellipse', 'rectangle', 'arch'].includes(info.key) && isSplit) {
      unlockCylinderShape(info.key);
      renderChecklist();
    }

    const gap = splitAnim * 0.42;
    const shiftPos = vecScale(n, gap);
    const shiftNeg = vecScale(n, -gap);

    const drawList = [];
    const lightDir = vecNorm([0.45, 0.75, 0.5]);

    const pushFaces = (faceArr, shift, baseColor, capColor) => {
      for (const f of faceArr) {
        const pts3 = f.pts.map((p) => vecAdd(p, shift));
        const e1 = vecSub(pts3[1], pts3[0]);
        const e2 = vecSub(pts3[2], pts3[0]);
        const fn = vecNorm(vecCross(e1, e2));
        const proj = pts3.map((p) => project3D(p, W, H));
        const avgZ = proj.reduce((s, p) => s + p.z, 0) / proj.length;
        const lum = Math.max(0.28, Math.min(1, 0.48 + 0.52 * Math.abs(vecDot(fn, lightDir))));
        drawList.push({ proj, avgZ, color: f.kind === 'section' ? capColor : baseColor, lum, isSection: f.kind === 'section' });
      }
    };

    pushFaces(posFaces, shiftPos, [59, 130, 246], info.color);
    pushFaces(negFaces, shiftNeg, [37, 99, 235], info.color);

    // 封闭两侧截面
    if (capPoly.length >= 3) {
      pushFaces([{ pts: capPoly, kind: 'section' }], shiftPos, [0, 0, 0], info.color);
      pushFaces([{ pts: [...capPoly].reverse(), kind: 'section' }], shiftNeg, [0, 0, 0], info.color);
    }

    // 未切开时画半透明激光切刀平面
    if (gap < 0.05) {
      const ref = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const u = vecNorm(vecCross(ref, n));
      const v = vecNorm(vecCross(n, u));
      const c = vecScale(n, d);
      const S = 1.65;
      const planePts = [
        vecAdd(c, vecAdd(vecScale(u, -S), vecScale(v, -S))),
        vecAdd(c, vecAdd(vecScale(u, S), vecScale(v, -S))),
        vecAdd(c, vecAdd(vecScale(u, S), vecScale(v, S))),
        vecAdd(c, vecAdd(vecScale(u, -S), vecScale(v, S))),
      ];
      const proj = planePts.map((p) => project3D(p, W, H));
      drawList.push({ proj, avgZ: 0.2, isKnife: true });
    }

    // 深度排序（远到近）
    drawList.sort((a, b) => a.avgZ - b.avgZ);

    for (const item of drawList) {
      ctx3d.beginPath();
      item.proj.forEach((p, idx) => {
        if (idx === 0) ctx3d.moveTo(p.x, p.y);
        else ctx3d.lineTo(p.x, p.y);
      });
      ctx3d.closePath();

      if (item.isKnife) {
        ctx3d.fillStyle = 'rgba(251, 191, 36, 0.22)';
        ctx3d.fill();
        ctx3d.strokeStyle = '#fbbf24';
        ctx3d.lineWidth = 2;
        ctx3d.stroke();
      } else if (item.isSection) {
        ctx3d.fillStyle = item.color;
        ctx3d.globalAlpha = 0.92;
        ctx3d.fill();
        ctx3d.globalAlpha = 1;
        ctx3d.strokeStyle = '#ffffff';
        ctx3d.lineWidth = 2;
        ctx3d.stroke();
      } else {
        const [r, g, b] = item.color;
        ctx3d.fillStyle = `rgb(${Math.round(r * item.lum)}, ${Math.round(g * item.lum)}, ${Math.round(b * item.lum)})`;
        ctx3d.fill();
        ctx3d.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx3d.lineWidth = 0.8;
        ctx3d.stroke();
      }
    }
  }

  function animateSplit() {
    const target = isSplit ? 1 : 0;
    const diff = target - splitAnim;
    if (Math.abs(diff) > 0.01) {
      splitAnim += diff * 0.16;
      renderScene();
      rafId = requestAnimationFrame(animateSplit);
    } else {
      splitAnim = target;
      renderScene();
    }
  }

  function syncUI() {
    container.querySelector('#val-tilt').textContent = `${tiltDeg}°`;
    container.querySelector('#val-offset').textContent = offset.toFixed(2);
    container.querySelector('#val-yaw').textContent = `${yawCutDeg}°`;
    rngTilt.value = tiltDeg;
    rngOffset.value = offset;
    rngYaw.value = yawCutDeg;
    rowYaw.style.display = (solidType === 'cube' || solidType === 'box') ? 'block' : 'none';
    renderScene();
  }

  // 鼠标/触摸旋转
  const wrap = container.querySelector('#canvas3d-wrap');
  const startDrag = (x, y) => { dragging = true; lastMX = x; lastMY = y; wrap.style.cursor = 'grabbing'; };
  const moveDrag = (x, y) => {
    if (!dragging) return;
    rotY += (x - lastMX) * 0.012;
    rotX = Math.max(-1.4, Math.min(1.4, rotX + (y - lastMY) * 0.012));
    lastMX = x; lastMY = y;
    renderScene();
  };
  const endDrag = () => { dragging = false; wrap.style.cursor = 'grab'; };

  canvas3d.onmousedown = (e) => startDrag(e.clientX, e.clientY);
  window.addEventListener('mousemove', (e) => moveDrag(e.clientX, e.clientY));
  window.addEventListener('mouseup', endDrag);
  canvas3d.ontouchstart = (e) => { if (e.touches[0]) startDrag(e.touches[0].clientX, e.touches[0].clientY); };
  canvas3d.ontouchmove = (e) => { if (e.touches[0]) { e.preventDefault(); moveDrag(e.touches[0].clientX, e.touches[0].clientY); } };
  canvas3d.ontouchend = endDrag;

  // 控件绑定
  container.querySelectorAll('#solid-selector .sub-tab').forEach((btn) => {
    btn.onclick = () => {
      container.querySelectorAll('#solid-selector .sub-tab').forEach((b) => b.classList.remove('active-math'));
      btn.classList.add('active-math');
      solidType = btn.dataset.solid;
      if (solidType === 'cube') { tiltDeg = 48; yawCutDeg = 45; offset = 0.72; }
      else { tiltDeg = 0; yawCutDeg = 0; offset = 0; }
      syncUI();
    };
  });

  rngTilt.oninput = () => { tiltDeg = Number(rngTilt.value); syncUI(); };
  rngOffset.oninput = () => { offset = Number(rngOffset.value); syncUI(); };
  rngYaw.oninput = () => { yawCutDeg = Number(rngYaw.value); syncUI(); };

  container.querySelector('#btn-toggle-cut').onclick = () => {
    isSplit = !isSplit;
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(animateSplit);
  };
  container.querySelector('#preset-h').onclick = () => { tiltDeg = 0; offset = 0; isSplit = true; splitAnim = 1; syncUI(); };
  container.querySelector('#preset-oblique').onclick = () => { tiltDeg = 35; offset = 0; isSplit = true; splitAnim = 1; syncUI(); };
  container.querySelector('#preset-arch').onclick = () => { tiltDeg = 55; offset = 0.45; isSplit = true; splitAnim = 1; syncUI(); };
  container.querySelector('#preset-v').onclick = () => { tiltDeg = 90; offset = 0; isSplit = true; splitAnim = 1; syncUI(); };

  container.querySelector('#btn-compare-cone').onclick = () => {
    solidType = 'cone';
    tiltDeg = 90;
    offset = 0;
    isSplit = true;
    splitAnim = 1;
    container.querySelectorAll('#solid-selector .sub-tab').forEach((b) => {
      b.classList.toggle('active-math', b.dataset.solid === 'cone');
    });
    syncUI();
    canvas3d.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // 随堂测试
  const quizBox = container.querySelector('#solid-quiz-box');
  quizBox.innerHTML = `
    <div style="font-size:15.5px;font-weight:800;margin-bottom:10px;">
      【海淀期末真题】把一个实心圆柱体用一把直刀“一刀切开”，切出来的截面<strong>不可能</strong>是下面哪一种图形？
    </div>
    <button class="quiz-option" data-ok="0">A. 圆形</button>
    <button class="quiz-option" data-ok="0">B. 长方形</button>
    <button class="quiz-option" data-ok="0">C. 椭圆形</button>
    <button class="quiz-option" data-ok="1">D. 三角形</button>
    <div id="sq-fb" style="margin-top:8px;"></div>
  `;
  quizBox.querySelectorAll('.quiz-option').forEach((btn) => {
    btn.onclick = () => {
      quizBox.querySelectorAll('.quiz-option').forEach((b) => (b.disabled = true));
      const ok = btn.dataset.ok === '1';
      if (ok) {
        btn.classList.add('correct');
        markMathChallenge('solid_cyl_q1', 30);
        quizBox.querySelector('#sq-fb').innerHTML = `<div style="background:#ecfdf5;color:#065f46;padding:10px 14px;border-radius:10px;">✅ <strong>完全正确！</strong>圆柱体一刀可以切出圆形、长方形、椭圆形和拱形，但因为侧面是曲面且没有尖顶，绝对切不出三角形！</div>`;
      } else {
        btn.classList.add('wrong');
        quizBox.querySelector('[data-ok="1"]').classList.add('correct');
        quizBox.querySelector('#sq-fb').innerHTML = `<div style="background:#fef2f2;color:#991b1b;padding:10px 14px;border-radius:10px;">💡 <strong>再观察一下 3D 模型哦：</strong>你选的形状在上面都可以切出来，只有 <strong>D. 三角形</strong> 永远切不出来！</div>`;
      }
    };
  });

  renderChecklist();
  syncUI();
  return () => cancelAnimationFrame(rafId);
}
