import { renderMotionLab } from './motionLab.js';
import { renderSolidCutLab } from './solidCutLab.js';
import { renderMeasureLab } from './measureLab.js';
import { renderGrade4Topics } from './grade4Topics.js';

export function renderMathHub(container) {
  let subTab = 'motion';
  let cleanup = null;

  function render() {
    if (cleanup) {
      cleanup();
      cleanup = null;
    }

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1>数学可视化实验室</h1>
          <p>人教版四年级上/下册与海淀思维重点 · 通过交互推演建立空间、数量与生活直觉</p>
        </div>
      </div>

      <div class="sub-tabs" id="math-tabs">
        <button class="sub-tab ${subTab === 'motion' ? 'active-math' : ''}" data-tab="motion">行程可视化（追及 / 相遇 / 同向）</button>
        <button class="sub-tab ${subTab === 'solid' ? 'active-math' : ''}" data-tab="solid">3D 立体切一刀（圆柱 / 圆锥 / 正方体）</button>
        <button class="sub-tab ${subTab === 'measure' ? 'active-math' : ''}" data-tab="measure">重量与容积生活感知（克 / 斤 / 吨 / 毫升）</button>
        <button class="sub-tab ${subTab === 'topics' ? 'active-math' : ''}" data-tab="topics">四年级全册分类专题</button>
      </div>
      <div id="math-stage"></div>
    `;

    container.querySelectorAll('#math-tabs .sub-tab').forEach((btn) => {
      btn.onclick = () => {
        subTab = btn.dataset.tab;
        render();
      };
    });

    const stage = container.querySelector('#math-stage');
    if (subTab === 'motion') cleanup = renderMotionLab(stage);
    else if (subTab === 'solid') cleanup = renderSolidCutLab(stage);
    else if (subTab === 'measure') renderMeasureLab(stage);
    else renderGrade4Topics(stage);
  }

  render();
  return () => {
    if (cleanup) cleanup();
  };
}
