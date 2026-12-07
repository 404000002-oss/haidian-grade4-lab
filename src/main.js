import './styles/main.css';
import { getProgress, getBadgeDefs, getUserTitle, subscribeProgress } from './state/progress.js';
import { renderMathHub } from './modules/math/mathHub.js';
import { renderChineseStudio } from './modules/chinese/chineseStudio.js';
import { FUTURE_SUBJECTS, renderFutureSubjectView } from './modules/futureSubjects.js';

let currentRoute = 'home';
let activeCleanup = null;

const ICON_ARROW = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;
const ICON_MATH = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05"/><path d="M12 22.08V12"/></svg>`;
const ICON_BOOK = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`;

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
      <div class="nav-inner">
        <div class="brand" id="nav-brand">
          <div class="brand-mark">知</div>
          <div class="brand-title">知行学堂</div>
          <span class="brand-divider"></span>
          <div class="brand-sub">北京海淀 · 人教版四年级</div>
        </div>

        <nav class="nav-links" aria-label="主导航">
          <button class="nav-link ${currentRoute === 'home' ? 'active' : ''}" data-route="home">概览</button>
          <button class="nav-link ${currentRoute === 'math' ? 'active-math' : ''}" data-route="math">数学实验室</button>
          <button class="nav-link ${currentRoute === 'chinese' ? 'active-chinese' : ''}" data-route="chinese">语文诗词屋</button>
        </nav>

        <div class="nav-meta">
          <span class="meta-pill">${current.name}</span>
          <span class="meta-pill">星徽 <strong>${prog.stars}</strong></span>
        </div>
      </div>
    </header>
  `;
}

function renderHome(container) {
  const prog = getProgress();
  const { current, next, total } = getUserTitle();
  const badgeDefs = getBadgeDefs();

  container.innerHTML = `
    <section class="hero-editorial reveal">
      <div>
        <span class="eyebrow">ZhiXing Learning Studio · Grade 4</span>
        <h1>
          让抽象的知识<span class="serif-accent">看得见</span>，<br>
          让每一次思考都有回响。
        </h1>
      </div>
      <div class="hero-aside">
        <p>
          面向北京海淀小学四年级（人教版）打造的可视化交互学习空间。数学通过动态推演与 3D 截面建立空间直觉，语文将必背古诗词与文言文自然融入作文表达。
        </p>
        <div class="hero-stats-inline">
          <div class="hero-stat">
            <div class="num">11</div>
            <div class="lbl">数学可视化模型</div>
          </div>
          <div class="hero-stat">
            <div class="num">12</div>
            <div class="lbl">必背诗词与文言</div>
          </div>
          <div class="hero-stat">
            <div class="num">04</div>
            <div class="lbl">预留拓展学科</div>
          </div>
        </div>
      </div>
    </section>

    <div class="section-header first reveal">
      <span class="section-label">核心学科分支</span>
      <span class="section-hint">点击进入对应交互工作台</span>
    </div>

    <section class="subject-grid reveal">
      <article class="subject-card math-card" id="enter-math">
        <div>
          <div class="subject-top">
            <span class="subject-badge">${ICON_MATH} 数学 · 人教版四上 / 四下</span>
            <span class="subject-icon-box">${ICON_ARROW}</span>
          </div>
          <h2>数学可视化实验室</h2>
          <p class="desc">把追及相遇与三维立体图形转化为可拖拽、可旋转、可亲手切开的直观实验，彻底攻克“脑中无图”难题。</p>
        </div>
        <ul class="subject-points">
          <li><span class="idx">01</span> 行程动态推演：追及、相遇、同向而行与环形跑道</li>
          <li><span class="idx">02</span> 3D 立体切一刀：圆柱体截面规律与圆锥/正方体对比</li>
          <li><span class="idx">03</span> 重量与容积感知：鸡蛋/5斤/1吨/100毫升实物对照</li>
          <li><span class="idx">04</span> 四年级全册专题：大数分级、量角器、三角形与鸡兔同笼</li>
        </ul>
      </article>

      <article class="subject-card chinese-card" id="enter-chinese">
        <div>
          <div class="subject-top">
            <span class="subject-badge">${ICON_BOOK} 语文 · 古诗词与作文赋能</span>
            <span class="subject-icon-box">${ICON_ARROW}</span>
          </div>
          <h2>语文诗词与作文魔法屋</h2>
          <p class="desc">从“会背诵”走向“会化用”。透彻理解字词与意境，按作文主题精准配诗，在造句实战中积累个人金句。</p>
        </div>
        <ul class="subject-points">
          <li><span class="idx">01</span> 四年级必背古诗词与文言文精讲，支持语音朗读</li>
          <li><span class="idx">02</span> 作文主题配诗器：标注适用位置、意境与普通句升级对比</li>
          <li><span class="idx">03</span> 造句实战工坊与个人金句手账本，实时文采值反馈</li>
        </ul>
      </article>
    </section>

    <div class="section-header reveal">
      <span class="section-label">未来拓展学科</span>
      <span class="section-hint">随年级成长持续接入</span>
    </div>

    <section class="future-row reveal">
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

    <div class="section-header reveal">
      <span class="section-label">学习成长档案</span>
      <span class="section-hint">${next ? `距「${next.name}」还差 ${Math.max(0, next.min - total)} 经验` : '已达最高殿堂'}</span>
    </div>

    <section class="progress-strip reveal">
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
    <span class="meta-pill">星徽 <strong>${prog.stars}</strong></span>
  `;
}

function renderApp() {
  const root = document.getElementById('app');
  root.innerHTML = `
    ${renderTopNav()}
    <main class="container" id="page-content"></main>
    <footer class="site-footer">
      <span>知行学堂 · 人教版小学四年级全科可视化学习实验室</span>
      <span>支持离线单文件与线上双端同步使用</span>
    </footer>
  `;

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
