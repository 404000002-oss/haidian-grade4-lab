import { markMathChallenge } from '../../state/progress.js';

// 经典重量实物参照物（全部带直观图标与说明）
const WEIGHT_REFS = [
  { name: '1 个普通鸡蛋', grams: 50, icon: '🥚', tip: '拿在手里轻轻的，约 50 克（1 两）' },
  { name: '1 个中等苹果', grams: 250, icon: '🍎', tip: '约 250 克（半斤），大约等于 5 个鸡蛋' },
  { name: '1 瓶矿泉水 (500mL)', grams: 500, icon: '💧', tip: '正好 500 克 = 1 斤 = 10 个鸡蛋' },
  { name: '1 个小菠萝 / 2瓶水', grams: 1000, icon: '🍍', tip: '1000 克 = 1 公斤(千克) = 2 斤' },
  { name: '1 个小西瓜 / 满书包', grams: 2500, icon: '🍉', tip: '2500 克 = 2.5 公斤 = 5 斤！拎起来有点沉' },
  { name: '1 袋家用小袋大米', grams: 5000, icon: '🍚', tip: '5000 克 = 5 公斤 = 10 斤' },
  { name: '1 位四年级小朋友', grams: 30000, icon: '🧒', tip: '约 30 公斤 = 60 斤' },
  { name: '1 辆紧凑型小汽车', grams: 1000000, icon: '🚗', tip: '约 1 吨 = 1000 公斤 = 2000 斤（约 33 个小朋友）' },
];

const WEIGHT_PRESETS = [
  { label: '1 个鸡蛋 (50克)', grams: 50 },
  { label: '1 斤 (500克)', grams: 500 },
  { label: '1 公斤 (2斤)', grams: 1000 },
  { label: '5 斤 (2.5公斤)', grams: 2500 },
  { label: '10 斤大米 (5公斤)', grams: 5000 },
  { label: '1 吨 (1000公斤)', grams: 1000000 },
];

const VOLUME_PRESETS = [
  {
    ml: 10,
    label: '10 毫升',
    icon: '🥄',
    equiv: '约 2 汤匙水 / 1 小盖口服液',
    canDo: '刚好够喝一小口水、吃一勺糖浆，或者滴湿一块小海绵。',
  },
  {
    ml: 100,
    label: '100 毫升',
    icon: '🥛',
    equiv: '约 1 瓶养乐多 / 半杯一次性纸杯',
    canDo: '大约够【刷牙漱口一次】、【给一盆小多肉浇透水】或【冲半杯热牛奶】。',
  },
  {
    ml: 250,
    label: '250 毫升',
    icon: '🧃',
    equiv: '1 盒标准纯牛奶 / 1 满杯纸杯',
    canDo: '刚好是小朋友早餐喝完的一盒牛奶量，约等于半瓶矿泉水。',
  },
  {
    ml: 500,
    label: '500 毫升',
    icon: '💧',
    equiv: '1 瓶标准矿泉水（重约 1 斤）',
    canDo: '大约够小学生上午在学校喝完一瓶水，或者煮一碗小面条的汤底。',
  },
  {
    ml: 1000,
    label: '1 升 (1000mL)',
    icon: '🫖',
    equiv: '2 瓶矿泉水 / 1 大盒鲜奶（重约 1 公斤）',
    canDo: '大约够烧满一壶小电水壶的水，可以泡 4 杯茶，或洗干净一把青菜。',
  },
  {
    ml: 5000,
    label: '5 升 (5000mL)',
    icon: '🪣',
    equiv: '1 大桶家庭装食用油 / 10 瓶矿泉水',
    canDo: '大约够一家三口做一顿饭+洗菜煲汤，或者冲一次节水型马桶。',
  },
];

const MEASURE_QUIZZES = [
  {
    id: 'measure_q1',
    q: '一个普通鸡蛋大约重多少？',
    options: ['5 克', '50 克', '500 克', '5 千克'],
    ans: 1,
    explain: '1 个普通鸡蛋大约重 50 克（1 两），10 个鸡蛋合起来大约是 500 克（1 斤），20 个鸡蛋大约 1 公斤！',
  },
  {
    id: 'measure_q2',
    q: '妈妈买回来 5 斤西瓜，换算成国际单位是多少？大约相当于什么重量？',
    options: ['2.5 公斤，约等于 5 瓶 500mL 矿泉水', '5 公斤，约等于 10 瓶矿泉水', '500 克，约等于 1 瓶矿泉水', '25 公斤，约等于一位小朋友'],
    ans: 0,
    explain: '记住口诀：1 公斤 = 2 斤 = 1000 克！所以 5 斤 = 2.5 公斤 = 2500 克，正好等于 5 瓶 500mL 矿泉水或一个装满书的书包！',
  },
  {
    id: 'measure_q3',
    q: '1 吨（1000 千克）大约相当于下面哪一个物体的重量？',
    options: ['1 袋大米', '1 位四年级小学生', '1 辆紧凑型小轿车', '10 个大西瓜'],
    ans: 2,
    explain: '1 吨 = 1000 公斤 = 2000 斤！大约相当于 1 辆小轿车（约 1~1.2 吨），或者约 33 位四年级小朋友的体重总和！',
  },
  {
    id: 'measure_q4',
    q: '100 毫升的水大约是多少？能做什么？',
    options: ['约等于 1 大桶饮水机水', '约等于 1 瓶养乐多或半纸杯，够刷牙漱一次口', '约等于 2 瓶矿泉水', '约等于 1 滴眼药水'],
    ans: 1,
    explain: '1 瓶矿泉水是 500 毫升，所以 100 毫升是它的五分之一，正好约等于 1 瓶养乐多或半个一次性纸杯！',
  },
];

function fmtNum(n) {
  if (n >= 1000) return Math.round(n).toLocaleString('zh-CN');
  if (n >= 10) return Number(n.toFixed(1)).toString();
  if (n >= 0.1) return Number(n.toFixed(2)).toString();
  return Number(n.toFixed(4)).toString();
}

function repeatIcons(icon, count) {
  const n = Math.max(1, Math.round(count));
  if (n <= 12) return icon.repeat(n);
  return `${icon.repeat(5)} … 共约 ${n.toLocaleString('zh-CN')} 个`;
}

export function renderMeasureLab(container) {
  let weightGrams = 1000; // 默认 1 公斤
  let inputUnit = 'kg';   // g | jin | kg | t
  let volumeMl = 100;     // 默认 100 毫升
  let quizIdx = 0;

  container.innerHTML = `
    <div class="card">
      <div class="card-title">重量换算与生活实物感知（克 · 两 · 斤 · 公斤 · 吨）</div>
      <p style="font-size:14px;color:var(--ink-secondary);margin-bottom:16px;">
        输入任意重量或点击下方常见重量，立刻看懂它等于多少斤、多少克，以及<strong>在生活中大约是什么东西</strong>！
      </p>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;" id="w-presets">
        ${WEIGHT_PRESETS.map((p) => `<button class="theme-pill ${p.grams === weightGrams ? 'active' : ''}" data-g="${p.grams}">${p.label}</button>`).join('')}
      </div>

      <div class="panel-soft" style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;">
        <label style="font-size:13.5px;font-weight:700;color:var(--ink-secondary);">自定义重量：</label>
        <input id="w-num" type="number" min="1" step="any" value="1" style="width:130px;padding:8px 12px;border-radius:10px;border:1px solid var(--border-strong);font-size:16px;font-weight:700;background:#fff;" />
        <select id="w-unit" style="padding:8px 12px;border-radius:10px;border:1px solid var(--border-strong);font-size:14px;font-weight:600;background:#fff;">
          <option value="g">克 (g)</option>
          <option value="jin">斤</option>
          <option value="kg" selected>公斤 / 千克 (kg)</option>
          <option value="t">吨 (t)</option>
        </select>
        <span style="font-size:13px;color:var(--ink-muted);">换算铁律：1 吨 = 1000 公斤 ｜ 1 公斤 = 2 斤 = 1000 克 ｜ 1 斤 = 10 两 = 500 克</span>
      </div>

      <div class="unit-readout-grid" id="w-readouts"></div>

      <div style="margin-top:18px;">
        <div style="font-size:13.5px;font-weight:700;color:var(--ink);margin-bottom:10px;">直观感知：这个重量大约相当于什么？</div>
        <div class="grid-equal" id="w-equivs"></div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">容积与“水”的生活感知器（毫升 mL · 升 L）</div>
      <p style="font-size:14px;color:var(--ink-secondary);margin-bottom:16px;">
        点击不同水量，观察透明刻度量杯水位变化，直观记住 100 毫升、500 毫升、1 升水大约能做什么！
      </p>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;" id="v-presets">
        ${VOLUME_PRESETS.map((v) => `<button class="theme-pill ${v.ml === volumeMl ? 'active' : ''}" data-ml="${v.ml}">${v.label}</button>`).join('')}
      </div>

      <div class="beaker-stage" id="beaker-view"></div>
    </div>

    <div class="card">
      <div class="card-title">生活常见重量速查图鉴</div>
      <div class="grid-equal" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));">
        ${WEIGHT_REFS.map((r) => `
          <div class="equiv-card" style="cursor:pointer;" data-refg="${r.grams}">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="font-size:30px;">${r.icon}</span>
              <div>
                <div style="font-weight:700;font-size:14.5px;">${r.name}</div>
                <div style="font-family:var(--font-mono);font-size:12.5px;color:var(--math);font-weight:700;">
                  ${r.grams >= 1000000 ? `${r.grams / 1000000} 吨` : r.grams >= 1000 ? `${r.grams / 1000} 公斤 (${r.grams / 500} 斤)` : `${r.grams} 克`}
                </div>
              </div>
            </div>
            <div style="font-size:12.5px;color:var(--ink-secondary);">${r.tip}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-title">趣味估重小挑战</div>
      <div id="measure-quiz-box"></div>
    </div>
  `;

  const wNum = container.querySelector('#w-num');
  const wUnit = container.querySelector('#w-unit');

  function updateWeightUI() {
    const g = Math.max(1, weightGrams);
    const liang = g / 50;
    const jin = g / 500;
    const kg = g / 1000;
    const ton = g / 1000000;

    container.querySelector('#w-readouts').innerHTML = `
      <div class="unit-box ${g < 500 ? 'highlight' : ''}">
        <div class="u-val">${fmtNum(g)}</div>
        <div class="u-name">克 (g)</div>
      </div>
      <div class="unit-box">
        <div class="u-val">${fmtNum(liang)}</div>
        <div class="u-name">两 (1两=50克)</div>
      </div>
      <div class="unit-box ${g >= 500 && g < 10000 ? 'highlight' : ''}">
        <div class="u-val">${fmtNum(jin)}</div>
        <div class="u-name">斤 (1斤=500克)</div>
      </div>
      <div class="unit-box ${g >= 1000 && g < 1000000 ? 'highlight' : ''}">
        <div class="u-val">${fmtNum(kg)}</div>
        <div class="u-name">公斤 / 千克 (kg)</div>
      </div>
      <div class="unit-box ${g >= 1000000 ? 'highlight' : ''}">
        <div class="u-val">${fmtNum(ton)}</div>
        <div class="u-name">吨 (t)</div>
      </div>
    `;

    // 挑选最贴切的 3 个实物进行图形化展示
    const cards = [];
    if (g <= 5000) {
      cards.push({
        title: `约等于 ${fmtNum(g / 50)} 个鸡蛋`,
        icons: repeatIcons('🥚', g / 50),
        desc: '1 个普通鸡蛋约 50 克，是最容易记住的“重量标尺”。',
      });
    }
    if (g >= 200 && g <= 30000) {
      cards.push({
        title: `约等于 ${fmtNum(g / 500)} 瓶矿泉水 (500mL)`,
        icons: repeatIcons('💧', g / 500),
        desc: '1 瓶标准矿泉水正好约 500 克（1 斤），2 瓶就是 1 公斤！',
      });
    }
    if (g >= 1500 && g <= 100000) {
      cards.push({
        title: `约等于 ${fmtNum(g / 2500)} 个小西瓜 / 满书包`,
        icons: repeatIcons('🍉', g / 2500),
        desc: '1 个 5 斤的小西瓜或装满课本的四年级书包约 2.5 公斤。',
      });
    }
    if (g >= 5000 && g <= 500000) {
      cards.push({
        title: `约等于 ${fmtNum(g / 5000)} 袋小袋大米`,
        icons: repeatIcons('🍚', g / 5000),
        desc: '超市常见小袋装大米为 5 公斤（10 斤）。',
      });
    }
    if (g >= 20000) {
      cards.push({
        title: `约等于 ${fmtNum(g / 30000)} 位四年级小朋友`,
        icons: repeatIcons('🧒', g / 30000),
        desc: '一位四年级小学生平均体重约 30 公斤（60 斤）。',
      });
    }
    if (g >= 500000) {
      cards.push({
        title: `约等于 ${fmtNum(g / 1000000)} 辆紧凑型小轿车`,
        icons: repeatIcons('🚗', g / 1000000),
        desc: '1 吨 = 1000 公斤 = 2000 斤，大约是一辆家用小轿车的重量！',
      });
    }
    // 补足小重量时的苹果参照
    if (cards.length < 3 && g < 2000) {
      cards.push({
        title: `约等于 ${fmtNum(g / 250)} 个中等苹果`,
        icons: repeatIcons('🍎', g / 250),
        desc: '1 个中等大小的红富士苹果大约重 250 克（半斤）。',
      });
    }

    container.querySelector('#w-equivs').innerHTML = cards.slice(0, 3).map((c) => `
      <div class="equiv-card">
        <div class="equiv-icons">${c.icons}</div>
        <div style="font-weight:700;font-size:15px;color:var(--ink);">${c.title}</div>
        <div style="font-size:13px;color:var(--ink-secondary);">${c.desc}</div>
      </div>
    `).join('');

    container.querySelectorAll('#w-presets .theme-pill').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.g) === weightGrams);
    });
  }

  function setFromGrams(g) {
    weightGrams = g;
    if (g >= 1000000) { inputUnit = 't'; wNum.value = g / 1000000; }
    else if (g >= 1000) { inputUnit = 'kg'; wNum.value = g / 1000; }
    else { inputUnit = 'g'; wNum.value = g; }
    wUnit.value = inputUnit;
    updateWeightUI();
  }

  function readCustomInput() {
    const v = Math.max(0.001, Number(wNum.value) || 1);
    const mult = { g: 1, jin: 500, kg: 1000, t: 1000000 }[wUnit.value] || 1;
    weightGrams = v * mult;
    updateWeightUI();
  }

  wNum.oninput = readCustomInput;
  wUnit.onchange = readCustomInput;

  container.querySelectorAll('#w-presets .theme-pill').forEach((btn) => {
    btn.onclick = () => setFromGrams(Number(btn.dataset.g));
  });
  container.querySelectorAll('[data-refg]').forEach((card) => {
    card.onclick = () => {
      setFromGrams(Number(card.dataset.refg));
      container.querySelector('#w-readouts').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
  });

  // 容积刻度量杯视图
  function updateVolumeUI() {
    const item = VOLUME_PRESETS.find((v) => v.ml === volumeMl) || VOLUME_PRESETS[1];
    // 水位高度按对数比例映射到 12% ~ 92% 以便小水量和大水量都好看
    const pct = Math.min(92, Math.max(12, Math.round((Math.log10(item.ml) / Math.log10(5000)) * 88)));
    const waterWeightG = item.ml; // 1mL 纯水 = 1克

    container.querySelector('#beaker-view').innerHTML = `
      <div class="beaker">
        <div class="beaker-water" style="height:${pct}%;"></div>
        <div class="beaker-ticks">
          <span>MAX</span>
          <span>—</span>
          <span>MID</span>
          <span>—</span>
          <span>0</span>
        </div>
      </div>
      <div style="flex:1;min-width:260px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
          <span style="font-size:32px;">${item.icon}</span>
          <div>
            <div style="font-size:22px;font-weight:800;color:var(--math);">${item.label} = ${item.ml / 1000} 升 (L)</div>
            <div style="font-size:13px;color:var(--ink-muted);">如果是水，重量正好约等于 <strong>${waterWeightG >= 1000 ? `${waterWeightG / 1000} 公斤 (${waterWeightG / 500} 斤)` : `${waterWeightG} 克`}</strong></div>
          </div>
        </div>
        <div style="background:#fff;border:1px solid var(--border);border-radius:12px;padding:14px 16px;margin-bottom:10px;">
          <div style="font-size:13px;font-weight:700;color:var(--ink-muted);margin-bottom:4px;">相当于什么容器？</div>
          <div style="font-size:15px;font-weight:700;color:var(--ink);">${item.equiv}</div>
        </div>
        <div style="background:#fff;border:1px solid var(--border);border-radius:12px;padding:14px 16px;">
          <div style="font-size:13px;font-weight:700;color:var(--ink-muted);margin-bottom:4px;">这些水大约能做什么？</div>
          <div style="font-size:14px;color:var(--ink-secondary);line-height:1.65;">${item.canDo}</div>
        </div>
      </div>
    `;

    container.querySelectorAll('#v-presets .theme-pill').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.ml) === volumeMl);
    });
  }

  container.querySelectorAll('#v-presets .theme-pill').forEach((btn) => {
    btn.onclick = () => {
      volumeMl = Number(btn.dataset.ml);
      updateVolumeUI();
    };
  });

  // 趣味估重小测验
  function renderQuiz() {
    const q = MEASURE_QUIZZES[quizIdx];
    const box = container.querySelector('#measure-quiz-box');
    box.innerHTML = `
      <div style="font-size:15px;font-weight:700;margin-bottom:12px;">第 ${quizIdx + 1}/${MEASURE_QUIZZES.length} 题：${q.q}</div>
      <div>
        ${q.options.map((opt, idx) => `<button class="quiz-option" data-idx="${idx}">${String.fromCharCode(65 + idx)}. ${opt}</button>`).join('')}
      </div>
      <div id="msq-fb" style="margin-top:8px;"></div>
    `;
    box.querySelectorAll('.quiz-option').forEach((btn) => {
      btn.onclick = () => {
        box.querySelectorAll('.quiz-option').forEach((b) => (b.disabled = true));
        const chosen = Number(btn.dataset.idx);
        const fb = box.querySelector('#msq-fb');
        if (chosen === q.ans) {
          btn.classList.add('correct');
          markMathChallenge(q.id, 20);
          fb.innerHTML = `<div style="background:var(--success-tint);color:var(--success);padding:10px 14px;border-radius:10px;font-size:13.5px;"><strong>回答正确：</strong>${q.explain}</div>`;
        } else {
          btn.classList.add('wrong');
          box.querySelectorAll('.quiz-option')[q.ans].classList.add('correct');
          fb.innerHTML = `<div style="background:var(--chinese-tint);color:var(--chinese);padding:10px 14px;border-radius:10px;font-size:13.5px;"><strong>解析：</strong>${q.explain}</div>`;
        }
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn btn-soft btn-sm';
        nextBtn.style.marginTop = '10px';
        nextBtn.textContent = quizIdx < MEASURE_QUIZZES.length - 1 ? '下一题 →' : '重新练习';
        nextBtn.onclick = () => {
          quizIdx = (quizIdx + 1) % MEASURE_QUIZZES.length;
          renderQuiz();
        };
        fb.appendChild(nextBtn);
      };
    });
  }

  updateWeightUI();
  updateVolumeUI();
  renderQuiz();
}
