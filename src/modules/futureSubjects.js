export const FUTURE_SUBJECTS = [
  {
    id: 'physics',
    name: '物理实验室',
    gradeHint: '科学 / 初中物理',
    desc: '光路折射反射、杠杆与滑轮、串并联电路与浮力推演。',
    plans: ['光的直线传播与平面镜成像互动', '串并联电路沙盒拼装实验', '杠杆省力与动滑轮受力动画'],
  },
  {
    id: 'chemistry',
    name: '化学实验室',
    gradeHint: '物质科学 / 化学',
    desc: '3D 分子球棍模型、酸碱指示剂变色与元素周期表交互。',
    plans: ['水分子与二氧化碳 3D 结构模型', '酸碱指示剂变色模拟实验', '燃烧条件与反应过程可视化'],
  },
  {
    id: 'geography',
    name: '地理地球仪',
    gradeHint: '自然与区域地理',
    desc: '中国地形阶梯、行政区拼图与地球公转四季动画。',
    plans: ['中国 34 个省级行政区交互地图', '地球公转与昼夜长短变化模拟', '长江黄河流域与地形立体剖面'],
  },
  {
    id: 'history',
    name: '历史时间轴',
    gradeHint: '中国与世界历史',
    desc: '朝代交互时间轴、丝绸之路路线图与古诗词历史背景联动。',
    plans: ['上下五千年朝代时间轴与关键节点', '丝绸之路与大运河动态地图', '课本古诗词背后的历史事件联动'],
  },
];

export function renderFutureSubjectView(container, subjectId, onBack) {
  const s = FUTURE_SUBJECTS.find((x) => x.id === subjectId) || FUTURE_SUBJECTS[0];
  container.innerHTML = `
    <div class="page-head">
      <div>
        <h1>${s.name}</h1>
        <p>${s.gradeHint} · 扩展模块预留</p>
      </div>
      <button class="btn btn-soft btn-sm" id="btn-back-home">← 返回概览</button>
    </div>

    <div class="card">
      <p style="font-size:15px;color:var(--ink-secondary);margin-bottom:20px;">${s.desc}</p>

      <div class="panel-soft" style="margin-bottom:16px;">
        <div style="font-weight:700;font-size:14px;margin-bottom:10px;">后续规划的可视化实验</div>
        <ul style="padding-left:18px;line-height:2;font-size:14px;color:var(--ink-secondary);">
          ${s.plans.map((p) => `<li>${p}</li>`).join('')}
        </ul>
      </div>

      <div style="font-size:13px;color:var(--ink-muted);">
        架构已在 <code>src/modules/</code> 下预留标准扩展接口，后续可直接接入新学科实验。
      </div>
    </div>
  `;
  container.querySelector('#btn-back-home').onclick = onBack;
}
