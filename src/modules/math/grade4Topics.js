import { addReward } from '../../state/progress.js';

// 人教版四年级上/下册核心知识点全分类互动实验
export function renderGrade4Topics(container) {
  let activeTopic = 'bignum';
  const visited = new Set(['bignum']);

  container.innerHTML = `
    <div class="card">
      <div class="card-title">人教版四年级全册专题实验</div>

      <div class="sub-tabs" id="g4-topic-tabs">
        <button class="sub-tab active-math" data-t="bignum">大数的认识（四上）</button>
        <button class="sub-tab" data-t="angle">角的度量（四上）</button>
        <button class="sub-tab" data-t="triangle">三角形三边关系（四下）</button>
        <button class="sub-tab" data-t="distributive">乘法分配律模型（四下）</button>
        <button class="sub-tab" data-t="chicken">鸡兔同笼抬脚法（四下）</button>
      </div>

      <div id="g4-topic-stage"></div>
    </div>
  `;

  const stage = container.querySelector('#g4-topic-stage');

  function switchTopic(key) {
    activeTopic = key;
    visited.add(key);
    if (visited.size === 5) {
      addReward({ mathExp: 30, stars: 3, badgeId: 'g4_math_all', toastText: '太棒了！你体验了全部人教四年级数学互动实验！' });
    }
    if (key === 'bignum') renderBigNum(stage);
    else if (key === 'angle') renderAngleLab(stage);
    else if (key === 'triangle') renderTriangleLab(stage);
    else if (key === 'distributive') renderDistributiveLab(stage);
    else if (key === 'chicken') renderChickenRabbit(stage);
  }

  container.querySelectorAll('#g4-topic-tabs .sub-tab').forEach((btn) => {
    btn.onclick = () => {
      container.querySelectorAll('#g4-topic-tabs .sub-tab').forEach((b) => b.classList.remove('active-math'));
      btn.classList.add('active-math');
      switchTopic(btn.dataset.t);
    };
  });

  switchTopic('bignum');
}

// 1. 大数的认识（四位分级法读数神器）
function renderBigNum(el) {
  function numToChinese4(str4) {
    const digits = '零一二三四五六七八九';
    const units = ['', '十', '百', '千'];
    let res = '';
    let zeroFlag = false;
    for (let i = 0; i < str4.length; i++) {
      const d = Number(str4[i]);
      const pos = str4.length - 1 - i;
      if (d === 0) {
        zeroFlag = true;
      } else {
        if (zeroFlag && res) res += '零';
        res += digits[d] + units[pos];
        zeroFlag = false;
      }
    }
    return res;
  }

  function readBigChinese(raw) {
    const clean = raw.replace(/\D/g, '').replace(/^0+/, '') || '0';
    if (clean === '0') return '零';
    const padded = clean.padStart(12, '0');
    const yi = padded.slice(0, 4);
    const wan = padded.slice(4, 8);
    const ge = padded.slice(8, 12);

    let out = '';
    const rYi = numToChinese4(yi);
    const rWan = numToChinese4(wan);
    const rGe = numToChinese4(ge);

    if (rYi) out += rYi + '亿';
    if (rWan) {
      if (out && wan[0] === '0') out += '零';
      out += rWan + '万';
    }
    if (rGe) {
      if (out && (ge[0] === '0' || !rWan)) out += '零';
      out += rGe;
    }
    return out.replace(/^一十/, '十');
  }

  el.innerHTML = `
    <div style="background:#f8fafc;border-radius:16px;padding:18px;border:1px solid var(--border);">
      <div style="font-weight:800;font-size:16px;margin-bottom:8px;">🔢 四位分级读数器（再也不怕中间有好几个 0！）</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <input id="bn-input" type="text" maxlength="12" value="305080040" style="flex:1;min-width:220px;padding:10px 14px;border-radius:12px;border:1.5px solid #93c5fd;font-size:20px;font-weight:800;letter-spacing:2px;" />
        <button class="btn btn-soft btn-sm" data-val="305080040">易错例1：305080040</button>
        <button class="btn btn-soft btn-sm" data-val="1008000500">易错例2：1008000500</button>
        <button class="btn btn-soft btn-sm" data-val="60040000">易错例3：60040000</button>
      </div>
      <div id="bn-table" style="overflow-x:auto;"></div>
      <div class="formula-box" id="bn-result"></div>
    </div>
  `;

  const inp = el.querySelector('#bn-input');
  function update() {
    const clean = (inp.value.replace(/\D/g, '') || '0').slice(0, 12);
    const padded = clean.padStart(12, ' ');
    const labels = ['千亿','百亿','十亿','亿','千万','百万','十万','万','千','百','十','个'];
    const colors = ['#ede9fe','#ede9fe','#ede9fe','#ede9fe','#dbeafe','#dbeafe','#dbeafe','#dbeafe','#d1fae5','#d1fae5','#d1fae5','#d1fae5'];

    el.querySelector('#bn-table').innerHTML = `
      <table style="width:100%;border-collapse:collapse;text-align:center;min-width:560px;">
        <tr>
          <th colspan="4" style="background:#7c3aed;color:#fff;padding:6px;border-radius:8px 0 0 0;">亿 级</th>
          <th colspan="4" style="background:#2563eb;color:#fff;padding:6px;">万 级</th>
          <th colspan="4" style="background:#059669;color:#fff;padding:6px;border-radius:0 8px 0 0;">个 级</th>
        </tr>
        <tr>
          ${labels.map((l, i) => `<td style="background:${colors[i]};font-size:12px;font-weight:700;padding:5px;border:1px solid #cbd5e1;">${l}</td>`).join('')}
        </tr>
        <tr>
          ${padded.split('').map((ch) => `<td style="font-size:22px;font-weight:900;padding:10px 4px;background:#fff;border:1px solid #cbd5e1;color:${ch === '0' ? '#dc2626' : '#0f172a'};">${ch}</td>`).join('')}
        </tr>
      </table>
    `;

    el.querySelector('#bn-result').innerHTML = `
      <div class="formula-main">📣 正确读作：${readBigChinese(clean)}</div>
      <div class="formula-sub">💡 <strong>海淀口诀：</strong>先从右往左<strong>每四位画一条分级线</strong>！每级末尾的 0 都不读，其他数位连续几个 0 只读一个零！</div>
    `;
  }

  inp.oninput = update;
  el.querySelectorAll('[data-val]').forEach((b) => {
    b.onclick = () => { inp.value = b.dataset.val; update(); };
  });
  update();
}

// 2. 角的度量（互动量角器）
function renderAngleLab(el) {
  let deg = 60;
  el.innerHTML = `
    <div class="grid-2">
      <div class="canvas-box light-canvas">
        <canvas id="angle-canvas" width="540" height="310"></canvas>
      </div>
      <div style="background:#f8fafc;border-radius:14px;padding:16px;border:1px solid var(--border);">
        <div class="control-row">
          <div class="control-label">
            <span>📐 旋转射线调整角度</span>
            <span class="val" id="ang-val">60°</span>
          </div>
          <input type="range" id="rng-ang" min="0" max="360" step="1" value="60" />
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
          <button class="btn btn-soft btn-sm" data-d="35">锐角 35°</button>
          <button class="btn btn-soft btn-sm" data-d="90">直角 90°</button>
          <button class="btn btn-soft btn-sm" data-d="135">钝角 135°</button>
          <button class="btn btn-soft btn-sm" data-d="180">平角 180°</button>
          <button class="btn btn-soft btn-sm" data-d="360">周角 360°</button>
        </div>
        <div class="formula-box" id="ang-info"></div>
      </div>
    </div>
  `;

  const c = el.querySelector('#angle-canvas');
  const ctx = c.getContext('2d');
  const rng = el.querySelector('#rng-ang');

  function draw() {
    ctx.clearRect(0, 0, c.width, c.height);
    const cx = c.width / 2;
    const cy = 225;
    const R = 145;

    // 半圆量角器底盘
    ctx.fillStyle = 'rgba(59,130,246,0.08)';
    ctx.beginPath();
    ctx.arc(cx, cy, R, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 刻度线
    for (let a = 0; a <= 180; a += 10) {
      const r = (a * Math.PI) / 180;
      const len = a % 30 === 0 ? 14 : 7;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(r) * (R - len), cy - Math.sin(r) * (R - len));
      ctx.lineTo(cx + Math.cos(r) * R, cy - Math.sin(r) * R);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = a % 30 === 0 ? 2 : 1;
      ctx.stroke();
      if (a % 30 === 0) {
        ctx.fillStyle = '#334155';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${a}°`, cx + Math.cos(r) * (R - 26), cy - Math.sin(r) * (R - 26) + 4);
      }
    }

    // 扇形高亮
    const rad = (deg * Math.PI) / 180;
    ctx.fillStyle = 'rgba(245,158,11,0.32)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 68, 0, -rad, true);
    ctx.closePath();
    ctx.fill();

    // 基准边 0°
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + R + 24, cy);
    ctx.stroke();

    // 旋转边
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(rad) * (R + 20), cy - Math.sin(rad) * (R + 20));
    ctx.stroke();

    // 顶点
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();

    let kind = '零角';
    let tip = '两条边重合在一起啦。';
    if (deg > 0 && deg < 90) { kind = '锐角（尖尖的）'; tip = '大于 0° 且小于 90° 的角叫锐角。'; }
    else if (deg === 90) { kind = '直角（方方正正）'; tip = '等于 90° 的角叫直角，就像课本的四个角！'; }
    else if (deg > 90 && deg < 180) { kind = '钝角（张开很大）'; tip = '大于 90° 且小于 180° 的角叫钝角。'; }
    else if (deg === 180) { kind = '平角（一条直线）'; tip = '1 平角 = 2 直角 = 180°！记住：平角不是直线，它有一个顶点和两条射线！'; }
    else if (deg > 180 && deg < 360) { kind = '优角（超过平角）'; tip = '大于 180° 且小于 360°。'; }
    else if (deg === 360) { kind = '周角（转了一整圈）'; tip = '1 周角 = 2 平角 = 4 直角 = 360°！'; }

    el.querySelector('#ang-val').textContent = `${deg}°`;
    el.querySelector('#ang-info').innerHTML = `
      <div class="formula-main">当前角度：${deg}° → 【${kind}】</div>
      <div class="formula-sub">${tip}<br>💡 量角口诀：<strong>中心对顶点，零线对一边，它边看度数！</strong></div>
    `;
  }

  rng.oninput = () => { deg = Number(rng.value); draw(); };
  el.querySelectorAll('[data-d]').forEach((b) => {
    b.onclick = () => { deg = Number(b.dataset.d); rng.value = deg; draw(); };
  });
  draw();
}

// 3. 三角形三边关系实验
function renderTriangleLab(el) {
  let a = 6, b = 5, c = 8;
  el.innerHTML = `
    <div class="grid-2">
      <div class="canvas-box light-canvas">
        <canvas id="tri-canvas" width="540" height="300"></canvas>
      </div>
      <div style="background:#f8fafc;border-radius:14px;padding:16px;border:1px solid var(--border);">
        <div class="control-row">
          <div class="control-label"><span>🔴 边 a</span><span class="val" id="tv-a">6 cm</span></div>
          <input type="range" id="tr-a" min="1" max="12" value="6" />
        </div>
        <div class="control-row">
          <div class="control-label"><span>🔵 边 b</span><span class="val" id="tv-b">5 cm</span></div>
          <input type="range" id="tr-b" min="1" max="12" value="5" />
        </div>
        <div class="control-row">
          <div class="control-label"><span>🟢 底边 c</span><span class="val" id="tv-c">8 cm</span></div>
          <input type="range" id="tr-c" min="2" max="14" value="8" />
        </div>
        <div class="formula-box" id="tri-info"></div>
      </div>
    </div>
  `;
  const cv = el.querySelector('#tri-canvas');
  const ctx = cv.getContext('2d');

  function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    const scale = 28;
    const baseY = 235;
    const xL = cv.width / 2 - (c * scale) / 2;
    const xR = cv.width / 2 + (c * scale) / 2;

    // 底边 c
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(xL, baseY); ctx.lineTo(xR, baseY); ctx.stroke();

    const canForm = a + b > c && a + c > b && b + c > a;
    if (canForm) {
      // 余弦定理求顶点
      const cosL = (a * a + c * c - b * b) / (2 * a * c);
      const angL = Math.acos(Math.max(-1, Math.min(1, cosL)));
      const px = xL + Math.cos(angL) * a * scale;
      const py = baseY - Math.sin(angL) * a * scale;

      ctx.fillStyle = 'rgba(59,130,246,0.14)';
      ctx.beginPath(); ctx.moveTo(xL, baseY); ctx.lineTo(px, py); ctx.lineTo(xR, baseY); ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(xL, baseY); ctx.lineTo(px, py); ctx.stroke();
      ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(xR, baseY); ctx.lineTo(px, py); ctx.stroke();

      ctx.fillStyle = '#065f46';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✅ 拼成三角形啦！内角和永远 = 180°', cv.width / 2, 34);
    } else {
      // 塌下来：两根木棒够不着！
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(xL, baseY - 6); ctx.lineTo(xL + a * scale, baseY - 26); ctx.stroke();
      ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(xR, baseY - 6); ctx.lineTo(xR - b * scale, baseY - 26); ctx.stroke();

      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('❌ 够不着！塌下来了，拼不成三角形！', cv.width / 2, 34);
    }

    el.querySelector('#tv-a').textContent = `${a} cm`;
    el.querySelector('#tv-b').textContent = `${b} cm`;
    el.querySelector('#tv-c').textContent = `${c} cm`;
    el.querySelector('#tri-info').innerHTML = canForm
      ? `<div class="formula-main">✅ 能拼成三角形！(${a} + ${b} > ${c})</div><div class="formula-sub">记住铁律：<strong>三角形任意两边之和大于第三边</strong>！</div>`
      : `<div class="formula-main" style="color:#dc2626">❌ 拼不成！因为最短两边之和 ≤ 最长边</div><div class="formula-sub">试着把红边或蓝边拉长一点，让它们在空中顺利牵手吧！</div>`;
  }

  ['a', 'b', 'c'].forEach((k) => {
    el.querySelector(`#tr-${k}`).oninput = (e) => {
      if (k === 'a') a = Number(e.target.value);
      if (k === 'b') b = Number(e.target.value);
      if (k === 'c') c = Number(e.target.value);
      draw();
    };
  });
  draw();
}

// 4. 乘法分配律面积模型
function renderDistributiveLab(el) {
  let a = 6, b = 4, c = 5;
  let split = false;
  el.innerHTML = `
    <div style="background:#f8fafc;border-radius:16px;padding:18px;border:1px solid var(--border);">
      <div style="font-weight:800;font-size:16px;margin-bottom:10px;">🧩 乘法分配律可视化：(a + b) × c = a × c + b × c</div>
      <div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:12px;">
        <label style="font-weight:700;font-size:13.5px;">a = <input type="range" id="da" min="2" max="10" value="6" style="width:90px;"> <span id="dav">6</span></label>
        <label style="font-weight:700;font-size:13.5px;">b = <input type="range" id="db" min="2" max="10" value="4" style="width:90px;"> <span id="dbv">4</span></label>
        <label style="font-weight:700;font-size:13.5px;">c = <input type="range" id="dc" min="2" max="8" value="5" style="width:90px;"> <span id="dcv">5</span></label>
        <button class="btn btn-primary btn-sm" id="btn-dsplit">✂️ 拆开 / 合体看面积</button>
      </div>
      <div id="dist-visual" style="display:flex;align-items:center;justify-content:center;min-height:190px;background:#fff;border-radius:14px;border:1px solid var(--border);padding:18px;transition:all 0.3s;"></div>
      <div class="formula-box" id="dist-formula"></div>
    </div>
  `;

  function render() {
    const unit = 22;
    const vis = el.querySelector('#dist-visual');
    vis.style.gap = split ? '28px' : '0px';
    vis.innerHTML = `
      <div style="width:${a * unit}px;height:${c * unit}px;background:linear-gradient(135deg,#60a5fa,#3b82f6);color:#fff;display:grid;place-items:center;font-weight:900;font-size:15px;border-radius:${split ? '10px' : '10px 0 0 10px'};transition:all 0.3s;">
        ${a} × ${c} = ${a * c}
      </div>
      <div style="width:${b * unit}px;height:${c * unit}px;background:linear-gradient(135deg,#fb923c,#f97316);color:#fff;display:grid;place-items:center;font-weight:900;font-size:15px;border-radius:${split ? '10px' : '0 10px 10px 0'};transition:all 0.3s;">
        ${b} × ${c} = ${b * c}
      </div>
    `;
    el.querySelector('#dav').textContent = a;
    el.querySelector('#dbv').textContent = b;
    el.querySelector('#dcv').textContent = c;
    el.querySelector('#dist-formula').innerHTML = `
      <div class="formula-main">(${a} + ${b}) × ${c} = ${a + b} × ${c} = ${(a + b) * c} &nbsp; | &nbsp; ${a}×${c} + ${b}×${c} = ${a * c} + ${b * c} = ${(a + b) * c}</div>
      <div class="formula-sub">👀 无论合起来算大长方形面积，还是拆成蓝、橙两块分别算再相加，<strong>总面积完全一样！</strong>这就是乘法分配律！</div>
    `;
  }

  el.querySelector('#da').oninput = (e) => { a = Number(e.target.value); render(); };
  el.querySelector('#db').oninput = (e) => { b = Number(e.target.value); render(); };
  el.querySelector('#dc').oninput = (e) => { c = Number(e.target.value); render(); };
  el.querySelector('#btn-dsplit').onclick = () => { split = !split; render(); };
  render();
}

// 5. 鸡兔同笼（抬脚法动画）
function renderChickenRabbit(el) {
  let chickens = 5;
  let rabbits = 3;
  let lifted = false;

  el.innerHTML = `
    <div style="background:#f8fafc;border-radius:16px;padding:18px;border:1px solid var(--border);">
      <div style="font-weight:800;font-size:16px;margin-bottom:10px;">🐔🐰 鸡兔同笼——神奇“抬脚法”一眼看懂！</div>
      <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-bottom:14px;">
        <label style="font-weight:700;font-size:13.5px;">设定鸡：<input type="range" id="cr-c" min="1" max="8" value="5" style="width:90px;"> <span id="cr-cv">5</span> 只</label>
        <label style="font-weight:700;font-size:13.5px;">设定兔：<input type="range" id="cr-r" min="1" max="8" value="3" style="width:90px;"> <span id="cr-rv">3</span> 只</label>
        <button class="btn btn-gold" id="btn-lift">📢 吹口哨：全体抬起 2 只脚！</button>
      </div>
      <div id="cr-stage" style="display:flex;flex-wrap:wrap;gap:10px;background:#fff;padding:16px;border-radius:14px;border:1px solid var(--border);min-height:110px;"></div>
      <div class="formula-box" id="cr-formula"></div>
    </div>
  `;

  function render() {
    const heads = chickens + rabbits;
    const legs = chickens * 2 + rabbits * 4;
    const remainLegs = legs - heads * 2;
    el.querySelector('#cr-cv').textContent = chickens;
    el.querySelector('#cr-rv').textContent = rabbits;

    const stage = el.querySelector('#cr-stage');
    const items = [];
    for (let i = 0; i < chickens; i++) {
      items.push(`<div style="padding:8px 10px;border-radius:12px;background:${lifted ? '#fef3c7' : '#f1f5f9'};text-align:center;min-width:68px;transition:all 0.3s;transform:${lifted ? 'translateY(-8px)' : 'none'};">
        <div style="font-size:26px;">🐔</div>
        <div style="font-size:11.5px;font-weight:700;color:${lifted ? '#b45309' : '#475569'};">${lifted ? '飞起来 0 脚' : '地上 2 脚'}</div>
      </div>`);
    }
    for (let i = 0; i < rabbits; i++) {
      items.push(`<div style="padding:8px 10px;border-radius:12px;background:${lifted ? '#dcfce7' : '#f1f5f9'};text-align:center;min-width:68px;transition:all 0.3s;">
        <div style="font-size:26px;">🐰</div>
        <div style="font-size:11.5px;font-weight:700;color:${lifted ? '#047857' : '#475569'};">${lifted ? '还剩 2 脚！' : '地上 4 脚'}</div>
      </div>`);
    }
    stage.innerHTML = items.join('');

    el.querySelector('#cr-formula').innerHTML = !lifted
      ? `<div class="formula-main">题目：笼子里共有 ${heads} 个头，${legs} 只脚，鸡和兔各几只？</div>
         <div class="formula-sub">点击上面的<strong>“全体抬起 2 只脚”</strong>，看看神奇的事情怎么发生！</div>`
      : `<div class="formula-main">神奇推理：抬起 ${heads}×2 = ${heads * 2} 只脚 → 地上还剩 ${legs} - ${heads * 2} = ${remainLegs} 只脚！</div>
         <div class="formula-sub">小鸡的脚全抬空了，地上剩下的全都是兔子的（每只兔剩 2 只脚），所以<strong>兔子 = ${remainLegs} ÷ 2 = ${rabbits} 只</strong>，<strong>鸡 = ${heads} - ${rabbits} = ${chickens} 只</strong>！</div>`;
  }

  el.querySelector('#cr-c').oninput = (e) => { chickens = Number(e.target.value); lifted = false; render(); };
  el.querySelector('#cr-r').oninput = (e) => { rabbits = Number(e.target.value); lifted = false; render(); };
  el.querySelector('#btn-lift').onclick = () => { lifted = !lifted; render(); };
  render();
}
