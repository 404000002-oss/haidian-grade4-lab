import { markMathChallenge } from '../../state/progress.js';

const PRESETS = {
  chase: [
    {
      name: '海淀经典·追及1：快车追慢车',
      v1: 80, v2: 50, dist: 150,
      desc: '快车速度 80 米/分，慢车在前面 150 米，速度 50 米/分，同向而行。几分钟追上？'
    },
    {
      name: '海淀经典·追及2：小明追爸爸',
      v1: 90, v2: 60, dist: 120,
      desc: '爸爸先走 120 米，小明骑滑板车以 90 米/分去追，爸爸 60 米/分。多久追上？'
    }
  ],
  meet: [
    {
      name: '人教四上·相遇：两车相向而行',
      v1: 65, v2: 55, dist: 480,
      desc: '甲乙两地相距 480 米，红车 65 米/分，蓝车 55 米/分，相向而行。几分钟相遇？'
    },
    {
      name: '海淀经典·相遇：公园散步',
      v1: 70, v2: 50, dist: 360,
      desc: '两人从 360 米长的林荫道两端同时出发相向而行，多久碰面？'
    }
  ],
  same: [
    {
      name: '同向而行：同时同地出发拉开差距',
      v1: 85, v2: 55, dist: 0,
      desc: '红车 85 米/分、蓝车 55 米/分同时从起点出发同向而行，看看每过1分钟距离怎么拉开！'
    }
  ],
  ring: [
    {
      name: '海淀进阶·400米环形跑道同向追及',
      v1: 100, v2: 60, dist: 400,
      desc: '400米跑道，两人同时同地同向出发，快者必须多跑整整一圈（400米）才能再次追上！'
    }
  ]
};

const MOTION_QUIZZES = [
  {
    id: 'motion_q1',
    q: '【追及问题】哥哥每秒跑 7 米，弟弟在哥哥前面 24 米，每秒跑 4 米，两人同向而跑。哥哥几秒追上弟弟？',
    options: ['6 秒', '8 秒', '12 秒', '4 秒'],
    ans: 1,
    explain: '每秒钟哥哥比弟弟多跑 7 - 4 = 3 米（速度差），要追回 24 米（路程差），所以 24 ÷ 3 = 8 秒！'
  },
  {
    id: 'motion_q2',
    q: '【相遇问题】甲、乙两车从相距 300 千米的两地同时相向而行，甲车每小时 60 千米，乙车每小时 40 千米，几小时相遇？',
    options: ['2 小时', '3 小时', '5 小时', '15 小时'],
    ans: 1,
    explain: '相向而行时两车一起缩短距离！每小时共同靠近 60 + 40 = 100 千米（速度和），300 ÷ 100 = 3 小时相遇！'
  },
  {
    id: 'motion_q3',
    q: '【同向而行】小明每分钟走 80 米，小红每分钟走 65 米，两人同时从学校出发向图书馆走，经过 6 分钟后两人相距多少米？',
    options: ['90 米', '15 米', '870 米', '120 米'],
    ans: 0,
    explain: '同向而行看速度差！每分钟拉开 80 - 65 = 15 米，6 分钟就拉开 15 × 6 = 90 米！'
  }
];

export function renderMotionLab(container) {
  let mode = 'chase'; // chase | meet | same | ring
  let v1 = 80;
  let v2 = 50;
  let dist = 150;
  let t = 0;
  let playing = false;
  let rafId = null;
  let lastTs = 0;
  let quizIndex = 0;

  container.innerHTML = `
    <div class="card">
      <div class="card-title">行程动态推演</div>

      <div class="sub-tabs" id="motion-modes" style="margin-bottom:18px;">
        <button class="sub-tab active-math" data-mode="chase">追及问题</button>
        <button class="sub-tab" data-mode="meet">相遇问题</button>
        <button class="sub-tab" data-mode="same">同向而行</button>
        <button class="sub-tab" data-mode="ring">环形跑道</button>
      </div>

      <div class="grid-2">
        <div>
          <div class="canvas-box">
            <canvas id="motion-canvas" width="680" height="340"></canvas>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
            <button class="btn btn-primary" id="btn-play">开始推演</button>
            <button class="btn btn-soft" id="btn-step">单步 +1 分钟</button>
            <button class="btn btn-soft" id="btn-reset">重置起点</button>
          </div>

          <div class="formula-box" id="motion-formula"></div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="panel-soft">
            <div style="font-size:13.5px;font-weight:700;margin-bottom:12px;">参数调节</div>

            <div class="control-row">
              <div class="control-label">
                <span>红车速度 (v₁)</span>
                <span class="val" id="val-v1">80 米/分</span>
              </div>
              <input type="range" id="rng-v1" min="20" max="120" step="5" value="80" />
            </div>

            <div class="control-row">
              <div class="control-label">
                <span>蓝车速度 (v₂)</span>
                <span class="val" id="val-v2">50 米/分</span>
              </div>
              <input type="range" id="rng-v2" min="10" max="110" step="5" value="50" />
            </div>

            <div class="control-row" id="row-dist">
              <div class="control-label">
                <span id="lbl-dist">初始相距（路程差）</span>
                <span class="val" id="val-dist">150 米</span>
              </div>
              <input type="range" id="rng-dist" min="60" max="500" step="10" value="150" />
            </div>

            <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
              <div style="font-size:12px;font-weight:600;color:var(--ink-muted);margin-bottom:8px;">经典例题预设</div>
              <div id="preset-btns" style="display:flex;flex-direction:column;gap:6px;"></div>
            </div>
          </div>

          <div class="panel-soft">
            <div style="font-size:13px;font-weight:700;margin-bottom:6px;">核心规律</div>
            <div id="motion-tip" style="font-size:13px;color:var(--ink-secondary);line-height:1.65;"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">随堂检测</div>
      <div id="motion-quiz-box"></div>
    </div>
  `;

  const canvas = container.querySelector('#motion-canvas');
  const ctx = canvas.getContext('2d');
  const rngV1 = container.querySelector('#rng-v1');
  const rngV2 = container.querySelector('#rng-v2');
  const rngDist = container.querySelector('#rng-dist');
  const btnPlay = container.querySelector('#btn-play');

  function getTargetTime() {
    if (mode === 'chase') return v1 > v2 ? dist / (v1 - v2) : Infinity;
    if (mode === 'meet') return dist / (v1 + v2);
    if (mode === 'same') return 8;
    if (mode === 'ring') return v1 !== v2 ? dist / Math.abs(v1 - v2) : Infinity;
    return 10;
  }

  function updateLabels() {
    container.querySelector('#val-v1').textContent = `${v1} 米/分`;
    container.querySelector('#val-v2').textContent = `${v2} 米/分`;
    container.querySelector('#val-dist').textContent = `${dist} 米`;
    const rowDist = container.querySelector('#row-dist');
    const lblDist = container.querySelector('#lbl-dist');
    if (mode === 'same') {
      rowDist.style.display = 'none';
    } else {
      rowDist.style.display = 'block';
      lblDist.textContent = mode === 'ring' ? '🏟️ 跑道一圈长度' : mode === 'meet' ? '📏 两地总路程' : '📏 初始相距（路程差）';
    }

    const presets = PRESETS[mode] || [];
    const presetBox = container.querySelector('#preset-btns');
    presetBox.innerHTML = presets.map((p, i) => `
      <button class="btn btn-soft btn-sm" style="justify-content:flex-start;text-align:left;" data-preset="${i}">
        📌 ${p.name}
      </button>
    `).join('');
    presetBox.querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        const p = presets[Number(b.dataset.preset)];
        v1 = p.v1; v2 = p.v2; dist = p.dist || 150;
        rngV1.value = v1; rngV2.value = v2; rngDist.value = dist;
        resetSim();
      };
    });

    const tips = {
      chase: '<strong>追及问题看“速度差”：</strong>快车每分钟多走 (v₁ - v₂) 米，就像把两人之间的距离一点点“吃掉”！<br>核心公式：<code>追及时间 = 路程差 ÷ 速度差</code>',
      meet: '<strong>相遇问题看“速度和”：</strong>两人面对面跑，每分钟共同消灭 (v₁ + v₂) 米的距离！<br>核心公式：<code>相遇时间 = 总路程 ÷ 速度和</code>',
      same: '<strong>同向而行看“速度差”：</strong>同时同地出发，快的每分钟比慢的多甩出 (v₁ - v₂) 米。<br>核心公式：<code>相距路程 = 速度差 × 时间</code>',
      ring: '<strong>环形跑道同向追及：</strong>快者第一次追上慢者，正好比慢者<strong>多跑一整圈</strong>！所以路程差 = 跑道周长！'
    };
    container.querySelector('#motion-tip').innerHTML = tips[mode];
    updateFormula();
  }

  function updateFormula() {
    const fEl = container.querySelector('#motion-formula');
    const s1 = (v1 * t).toFixed(1);
    const s2 = (v2 * t).toFixed(1);
    const target = getTargetTime();

    if (mode === 'chase') {
      const diffV = v1 - v2;
      const remain = Math.max(0, dist - diffV * t).toFixed(1);
      fEl.innerHTML = diffV <= 0
        ? `<div class="formula-main">⚠️ 红车速度 (${v1}) ≤ 蓝车速度 (${v2})，永远追不上哦！</div><div class="formula-sub">试试把红车速度调大一些！</div>`
        : `<div class="formula-main">追及时间 = 路程差 ${dist} ÷ 速度差 (${v1} - ${v2}) = <span style="color:#dc2626">${target.toFixed(2)} 分钟</span></div>
           <div class="formula-sub">当前已过 <b>${t.toFixed(2)} 分</b>：红车跑了 <b>${s1} 米</b>，蓝车跑了 <b>${s2} 米</b>，两车还差 <b>${remain} 米</b>！</div>`;
    } else if (mode === 'meet') {
      const sumV = v1 + v2;
      const remain = Math.max(0, dist - sumV * t).toFixed(1);
      fEl.innerHTML = `
        <div class="formula-main">相遇时间 = 总路程 ${dist} ÷ 速度和 (${v1} + ${v2}) = <span style="color:#dc2626">${target.toFixed(2)} 分钟</span></div>
        <div class="formula-sub">当前已过 <b>${t.toFixed(2)} 分</b>：红车走了 <b>${s1} 米</b>，蓝车走了 <b>${s2} 米</b>，两人还相距 <b>${remain} 米</b>！</div>
      `;
    } else if (mode === 'same') {
      const diffV = Math.abs(v1 - v2);
      const gap = (diffV * t).toFixed(1);
      fEl.innerHTML = `
        <div class="formula-main">拉开距离 = 速度差 |${v1} - ${v2}| × 时间 ${t.toFixed(2)} = <span style="color:#dc2626">${gap} 米</span></div>
        <div class="formula-sub">红车走了 <b>${s1} 米</b>，蓝车走了 <b>${s2} 米</b>，每过 1 分钟就拉开 <b>${diffV} 米</b>！</div>
      `;
    } else {
      const diffV = Math.abs(v1 - v2);
      fEl.innerHTML = diffV === 0
        ? `<div class="formula-main">⚠️ 两人速度一样，永远并排跑，不会套圈哦！</div>`
        : `<div class="formula-main">套圈追及时间 = 一圈长度 ${dist} ÷ 速度差 |${v1} - ${v2}| = <span style="color:#dc2626">${target.toFixed(2)} 分钟</span></div>
           <div class="formula-sub">当前已过 <b>${t.toFixed(2)} 分</b>：快者比慢者多跑了 <b>${(diffV * t).toFixed(1)} 米</b>（满 ${dist} 米即套圈追上！）</div>`;
    }
  }

  function drawCar(x, y, color, label) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x - 20, y - 13, 40, 22, 7);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(x - 10, y - 10, 20, 8, 3);
    ctx.fill();
    // 轮子
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(x - 11, y + 10, 4.5, 0, Math.PI * 2);
    ctx.arc(x + 11, y + 10, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // 标签
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y - 19);
    ctx.restore();
  }

  function draw() {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // 深蓝星空背景
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(1, '#1e293b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 顶部时间牌
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.roundRect(16, 14, 175, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`⏱ 时间：${t.toFixed(2)} 分钟`, 28, 36);

    if (mode === 'ring') {
      const cx = W / 2;
      const cy = H / 2 + 12;
      const R = 112;
      // 跑道
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 起点线
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - R - 16);
      ctx.lineTo(cx, cy - R + 16);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('起点', cx, cy - R - 22);

      const a1 = -Math.PI / 2 + ((v1 * t) / dist) * Math.PI * 2;
      const a2 = -Math.PI / 2 + ((v2 * t) / dist) * Math.PI * 2;

      const x1 = cx + Math.cos(a1) * (R - 6);
      const y1 = cy + Math.sin(a1) * (R - 6);
      const x2 = cx + Math.cos(a2) * (R + 6);
      const y2 = cy + Math.sin(a2) * (R + 6);

      // 红点 & 蓝点
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(x1, y1, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(x2, y2, 10, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`周长 ${dist} 米`, cx, cy - 6);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px sans-serif';
      ctx.fillText(`多跑了 ${(Math.abs(v1 - v2) * t).toFixed(1)} 米`, cx, cy + 16);

      const target = getTargetTime();
      if (isFinite(target) && t >= target - 0.01) {
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('🎉 套圈追上啦！', cx, cy + 42);
      }
      return;
    }

    // 直线公路模式（chase / meet / same）
    const padL = 54;
    const padR = 54;
    const trackW = W - padL - padR;
    const target = getTargetTime();

    let maxDist = 600;
    if (mode === 'meet') maxDist = Math.max(dist, 100);
    else if (mode === 'chase') {
      maxDist = isFinite(target) ? Math.max(v1 * target * 1.12, dist * 1.5, 300) : Math.max(dist + v2 * 6, 400);
    } else if (mode === 'same') {
      maxDist = Math.max(Math.max(v1, v2) * 8.5, 300);
    }

    const toX = (m) => padL + (m / maxDist) * trackW;

    // 公路
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(padL - 10, 92, trackW + 20, 68, 12);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(padL, 126);
    ctx.lineTo(padL + trackW, 126);
    ctx.stroke();
    ctx.setLineDash([]);

    // 计算两车位置
    let pos1 = 0;
    let pos2 = 0;
    if (mode === 'chase') {
      pos1 = v1 * t;
      pos2 = dist + v2 * t;
    } else if (mode === 'meet') {
      pos1 = v1 * t;
      pos2 = dist - v2 * t;
    } else if (mode === 'same') {
      pos1 = v1 * t;
      pos2 = v2 * t;
    }

    const x1 = toX(pos1);
    const x2 = toX(pos2);

    drawCar(x1, 109, '#ef4444', `红(${v1})`);
    drawCar(x2, 143, '#38bdf8', `蓝(${v2})`);

    // 下方动态线段图（小学数学最核心的解题法宝！）
    const segY1 = 218;
    const segY2 = 266;

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('📐 实时线段图（看懂路程关系）：', padL, 192);

    if (mode === 'chase') {
      // 红车总线段
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(toX(0), segY1); ctx.lineTo(x1, segY1); ctx.stroke();
      ctx.fillStyle = '#fca5a5';
      ctx.fillText(`红车路程 ${(v1 * t).toFixed(0)}m`, toX(0), segY1 - 10);

      // 初始路程差（黄色虚框）
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(toX(0), segY2); ctx.lineTo(toX(dist), segY2); ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.fillText(`原相距 ${dist}m`, toX(0), segY2 + 22);

      // 蓝车走的线段
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(toX(dist), segY2); ctx.lineTo(x2, segY2); ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(`蓝车路程 ${(v2 * t).toFixed(0)}m`, toX(dist) + 4, segY2 - 10);

      if (isFinite(target) && t >= target - 0.01) {
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎉 追上啦！红车路程 = 原相距 + 蓝车路程！', W / 2, 318);
      }
    } else if (mode === 'meet') {
      // 总路程底线
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(toX(0), segY2); ctx.lineTo(toX(dist), segY2); ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.fillText(`总路程 ${dist} 米`, (toX(0) + toX(dist)) / 2, segY2 + 22);

      // 红车从左向右
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(toX(0), segY1); ctx.lineTo(x1, segY1); ctx.stroke();
      // 蓝车从右向左
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(toX(dist), segY1); ctx.lineTo(x2, segY1); ctx.stroke();

      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#fca5a5';
      ctx.textAlign = 'left';
      ctx.fillText(`红 ${(v1 * t).toFixed(0)}m`, toX(0), segY1 - 12);
      ctx.fillStyle = '#7dd3fc';
      ctx.textAlign = 'right';
      ctx.fillText(`蓝 ${(v2 * t).toFixed(0)}m`, toX(dist), segY1 - 12);

      if (t >= target - 0.01) {
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🤝 相遇啦！红车路程 + 蓝车路程 = 总路程！', W / 2, 318);
      }
    } else if (mode === 'same') {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(toX(0), segY1); ctx.lineTo(x1, segY1); ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(toX(0), segY2); ctx.lineTo(x2, segY2); ctx.stroke();

      // 差距高亮
      const minX = Math.min(x1, x2);
      const maxX = Math.max(x1, x2);
      if (maxX - minX > 4) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(minX, segY2);
        ctx.lineTo(maxX, segY2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#fde68a';
        ctx.textAlign = 'center';
        ctx.fillText(`相距 ${(Math.abs(v1 - v2) * t).toFixed(0)}m`, (minX + maxX) / 2, segY2 + 22);
      }
    }
  }

  function loop(ts) {
    if (!playing) return;
    if (!lastTs) lastTs = ts;
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;

    const target = getTargetTime();
    const speedScale = isFinite(target) ? Math.max(target / 4.5, 0.8) : 1.5;
    t += dt * speedScale;

    if (isFinite(target) && t >= target) {
      t = target;
      playing = false;
      btnPlay.textContent = '▶ 重新播放';
    } else if (!isFinite(target) && t >= 6) {
      playing = false;
      btnPlay.textContent = '▶ 开始动画';
    }

    updateFormula();
    draw();
    if (playing) rafId = requestAnimationFrame(loop);
  }

  function resetSim() {
    playing = false;
    cancelAnimationFrame(rafId);
    t = 0;
    lastTs = 0;
    btnPlay.textContent = '▶ 开始动画';
    updateLabels();
    draw();
  }

  // 事件绑定
  container.querySelectorAll('#motion-modes .sub-tab').forEach((btn) => {
    btn.onclick = () => {
      container.querySelectorAll('#motion-modes .sub-tab').forEach((b) => b.classList.remove('active-math'));
      btn.classList.add('active-math');
      mode = btn.dataset.mode;
      const p = PRESETS[mode][0];
      if (p) {
        v1 = p.v1; v2 = p.v2; dist = p.dist || 150;
        rngV1.value = v1; rngV2.value = v2; rngDist.value = dist;
      }
      resetSim();
    };
  });

  rngV1.oninput = () => { v1 = Number(rngV1.value); resetSim(); };
  rngV2.oninput = () => { v2 = Number(rngV2.value); resetSim(); };
  rngDist.oninput = () => { dist = Number(rngDist.value); resetSim(); };

  btnPlay.onclick = () => {
    const target = getTargetTime();
    if (playing) {
      playing = false;
      cancelAnimationFrame(rafId);
      btnPlay.textContent = '▶ 继续动画';
    } else {
      if (isFinite(target) && t >= target - 0.01) t = 0;
      playing = true;
      lastTs = 0;
      btnPlay.textContent = '⏸ 暂停';
      rafId = requestAnimationFrame(loop);
    }
  };

  container.querySelector('#btn-step').onclick = () => {
    playing = false;
    cancelAnimationFrame(rafId);
    btnPlay.textContent = '▶ 继续动画';
    const target = getTargetTime();
    t = Math.min(isFinite(target) ? target : 10, Math.floor(t) + 1);
    updateFormula();
    draw();
  };

  container.querySelector('#btn-reset').onclick = resetSim;

  // 随堂小测验
  function renderQuiz() {
    const q = MOTION_QUIZZES[quizIndex];
    const box = container.querySelector('#motion-quiz-box');
    box.innerHTML = `
      <div style="font-size:15.5px;font-weight:800;margin-bottom:12px;">第 ${quizIndex + 1}/${MOTION_QUIZZES.length} 题：${q.q}</div>
      <div id="mq-opts">
        ${q.options.map((opt, idx) => `<button class="quiz-option" data-idx="${idx}">${String.fromCharCode(65 + idx)}. ${opt}</button>`).join('')}
      </div>
      <div id="mq-feedback" style="margin-top:8px;font-size:14px;"></div>
    `;
    box.querySelectorAll('.quiz-option').forEach((btn) => {
      btn.onclick = () => {
        const chosen = Number(btn.dataset.idx);
        const fb = box.querySelector('#mq-feedback');
        box.querySelectorAll('.quiz-option').forEach((b) => (b.disabled = true));
        if (chosen === q.ans) {
          btn.classList.add('correct');
          markMathChallenge(q.id, 25);
          fb.innerHTML = `<div style="color:#065f46;background:#ecfdf5;padding:10px 14px;border-radius:10px;">✅ <strong>太棒了！</strong>${q.explain}</div>`;
        } else {
          btn.classList.add('wrong');
          box.querySelectorAll('.quiz-option')[q.ans].classList.add('correct');
          fb.innerHTML = `<div style="color:#991b1b;background:#fef2f2;padding:10px 14px;border-radius:10px;">💡 <strong>再想想：</strong>${q.explain}</div>`;
        }
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn btn-primary btn-sm';
        nextBtn.style.marginTop = '10px';
        nextBtn.textContent = quizIndex < MOTION_QUIZZES.length - 1 ? '下一题 ➔' : '重新练习';
        nextBtn.onclick = () => {
          quizIndex = (quizIndex + 1) % MOTION_QUIZZES.length;
          renderQuiz();
        };
        fb.appendChild(nextBtn);
      };
    });
  }

  resetSim();
  renderQuiz();

  return () => cancelAnimationFrame(rafId);
}
