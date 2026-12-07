import './styles/main.css';
import { getProgress, getBadgeDefs, getUserTitle, subscribeProgress } from './state/progress.js';
import { renderMathHub } from './modules/math/mathHub.js';
import { renderChineseStudio } from './modules/chinese/chineseStudio.js';
import { FUTURE_SUBJECTS, renderFutureSubjectView } from './modules/futureSubjects.js';

let currentRoute = 'home';
let activeCleanup = null;

function navigate(route) {
  currentRoute = route;
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
  renderApp();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderTopNav() {
  const prog = getProgress();
  const { current } = getUserTitle();

  return `
    <header class="top-nav">
      <div class="brand" id="nav-brand">
        <div class="brand-mark">知</div>
        <div class="brand-title">知行学堂</div>
        <span class="brand-divider"></span>
        <div class="brand-sub">北京海淀 · 四年级人教版</div>
      </div>

      <nav class="nav-links">
        <button class="nav-link ${currentRoute === 'home' ? 'active' : ''}" data-route="home">概览</button>
        <button class="nav-link ${currentRoute === 'math' ? 'active-math' : ''}" data-route="math">数学实验室</button>
        <button class="nav-link ${currentRoute === 'chinese' ? 'active-chinese' : ''}" data-route="chinese">语文诗词屋</button>
      </nav>

      <div class="nav-meta">
        <span class="meta-pill">${current.name}</span>
        <span class="meta-pill">★ ${prog.stars}</span>
      </div>
    </header>
  `;
}

function renderHome(container) {
  const prog = getProgress();
  const { current, next, total } = getUserTitle();
  const badgeDefs = getBadgeDefs();

  container.innerHTML = `
    <section class="home-header">
      <span class="eyebrow">Grade 4 · Interactive Learning Studio</span>
      <h1>把抽象的知识变得看得见，<br>让每一次思考都有回响。</h1>
      <p>
        紧扣人教版四年级课程与海淀思维重点。选择下方学科进入对应工作台：数学用动态图形与 3D 截面化解空间与行程难点，语文将必背古诗词与文言文直接融入作文表达。
      </p>
    </section>

    <div class="section-label">核心学科分支</div>
    <section class="subject-grid">
      <article class="subject-card math-card" id="enter-math">
        <div>
          <div class="subject-kicker">
            <span class="subject-dot">数学 · 人教版四上 / 四下</span>
            <span class="subject-arrow">→</span>
          </div>
          <h2>数学可视化实验室</h2>
          <p class="desc">将行程关系与三维立体图形转化为可拖拽、可切割的直观模型，彻底告别“脑中无图”。</p>
          <ul class="subject-points">
            <li>行程动态推演：追及、相遇、同向而行与环形跑道</li>
            <li>3D 立体切一刀：圆柱体截面规律与正方体/圆锥对比</li>
            <li>四年级全册专题：大数分级、量角器、三角形、分配律与鸡兔同笼</li>
          </ul>
        </div>
      </article>

      <article class="subject-card chinese-card" id="enter-chinese">
        <div>
          <div class="subject-kicker">
            <span class="subject-dot">语文 · 古诗词与作文赋能</span>
            <span class="subject-arrow">→</span>
          </div>
          <h2>语文诗词与作文魔法屋</h2>
          <p class="desc">从“会背”走向“会用”。读懂诗意与意境，按作文主题精准配诗，在造句实战中收获成就感。</p>
          <ul class="subject-points">
            <li>四年级必背古诗词与文言文精讲，支持语音朗读</li>
            <li>作文主题智能配诗：标注适用位置、意境与普通句升级对比</li>
            <li>造句实战工坊与个人金句手账本，实时文采值反馈</li>
          </ul>
        </div>
      </article>
    </section>

    <div class="section-label">成长扩展学科（架构预留）</div>
    <section class="future-row">
      ${FUTURE_SUBJECTS.map((s) => `
        <div class="future-item" data-future="${s.id}">
          <div class="f-top">
            <h3>${s.name}</h3>
            <span class="tag-muted">规划中</span>
          </div>
          <p>${s.desc}</p>
        </div>
      `).join('')}
    </section>

    <div class="section-label">学习成长记录</div>
    <section class="progress-strip">
      <div class="progress-numbers">
        <div class="metric-block">
          <div class="m-label">当前阶段</div>
          <div class="m-val">${current.name}</div>
        </div>
        <div class="metric-block">
          <div class="m-label">数学逻辑力</div>
          <div class="m-val">${prog.mathExp}</div>
        </div>
        <div class="metric-block">
          <div class="m-label">语文文采值</div>
          <div class="m-val">${prog.chineseExp}</div>
        </div>
        <div class="metric-block">
          <div class="m-label">下一阶段</div>
          <div class="m-val" style="font-size:15px;padding-top:4px;color:var(--ink-secondary);">${next ? `距「${next.name}」差 ${Math.max(0, next.min - total)}` : '已达最高殿堂'}</div>
        </div>
      </div>

      <div class="badge-pills">
        ${Object.values(badgeDefs).map((b) => {
          const earned = prog.badges.includes(b.id);
          return `<span class="badge-pill ${earned ? 'earned' : ''}" title="${b.desc}">${earned ? '✓ ' : ''}${b.name}</span>`;
        }).join('')}
      </div>
    </section>
  `;

  container.querySelector('#enter-math').onclick = () => navigate('math');
  container.querySelector('#enter-chinese').onclick = () => navigate('chinese');
  container.querySelectorAll('[data-future]').forEach((card) => {
    card.onclick = () => navigate(`future:${card.dataset.future}`);
  });
}

function updateHeaderStats() {
  const bar = document.querySelector('.nav-meta');
  if (!bar) return;
  const prog = getProgress();
  const { current } = getUserTitle();
  bar.innerHTML = `
    <span class="meta-pill">${current.name}</span>
    <span class="meta-pill">★ ${prog.stars}</span>
  `;
}

function renderApp() {
  const root = document.getElementById('app');
  root.innerHTML = `${renderTopNav()}<main class="container" id="page-content"></main>`;

  root.querySelector('#nav-brand').onclick = () => navigate('home');
  root.querySelectorAll('[data-route]').forEach((btn) => {
    btn.onclick = () => navigate(btn.dataset.route);
  });

  const main = root.querySelector('#page-content');
  if (currentRoute === 'home') {
    renderHome(main);
  } else if (currentRoute === 'math') {
    activeCleanup = renderMathHub(main);
  } else if (currentRoute === 'chinese') {
    renderChineseStudio(main);
  } else if (currentRoute.startsWith('future:')) {
    const id = currentRoute.split(':')[1];
    renderFutureSubjectView(main, id, () => navigate('home'));
  }
}

subscribeProgress(() => {
  updateHeaderStats();
});

renderApp();
