const STORAGE_KEY = 'haidian_g4_lab_progress_v1';

const DEFAULT_STATE = {
  stars: 0,
  mathExp: 0,
  chineseExp: 0,
  unlockedShapes: [], // 圆柱切出的形状图鉴
  completedMathChallenges: [],
  completedChineseQuizzes: [],
  mySentences: [], // 孩子自己造的诗句好句
  badges: [],
};

const TITLES = [
  { min: 0, name: '星际小书童', icon: '🌱' },
  { min: 60, name: '探索小能手', icon: '🔭' },
  { min: 150, name: '思维小达人', icon: '🚀' },
  { min: 300, name: '海淀小学霸', icon: '🏆' },
  { min: 500, name: '博学小状元', icon: '👑' },
];

const BADGE_DEFS = {
  motion_master: { id: 'motion_master', name: '行程追击大师', icon: '🚄', desc: '完成行程问题可视化挑战' },
  cylinder_detective: { id: 'cylinder_detective', name: '立体透视眼', icon: '🧊', desc: '解锁圆柱体全部4种截面并揭开三角形之谜' },
  g4_math_all: { id: 'g4_math_all', name: '人教数学通', icon: '📐', desc: '体验人教版四年级全部核心数学实验' },
  poetry_mage: { id: 'poetry_mage', name: '诗词魔法师', icon: '📜', desc: '在作文造句工坊中成功运用古诗词' },
  writer_star: { id: 'writer_star', name: '妙笔生花星', icon: '✍️', desc: '收藏3条属于自己的诗意好句' },
  classical_scholar: { id: 'classical_scholar', name: '文言小秀才', icon: '🏮', desc: '掌握四年级经典文言文并完成运用' },
};

let state = loadState();
const listeners = new Set();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 忽略隐私模式或文件协议限制
  }
  listeners.forEach((fn) => fn(state));
}

export function getProgress() {
  return state;
}

export function getBadgeDefs() {
  return BADGE_DEFS;
}

export function getUserTitle() {
  const total = state.mathExp + state.chineseExp;
  let current = TITLES[0];
  let next = TITLES[1];
  for (let i = 0; i < TITLES.length; i++) {
    if (total >= TITLES[i].min) {
      current = TITLES[i];
      next = TITLES[i + 1] || null;
    }
  }
  return { current, next, total };
}

export function subscribeProgress(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function addReward({ mathExp = 0, chineseExp = 0, stars = 0, badgeId = null, toastText = '' }) {
  state.mathExp += mathExp;
  state.chineseExp += chineseExp;
  state.stars += stars;
  let newBadge = null;
  if (badgeId && BADGE_DEFS[badgeId] && !state.badges.includes(badgeId)) {
    state.badges.push(badgeId);
    newBadge = BADGE_DEFS[badgeId];
  }
  saveState();
  if (toastText || newBadge) {
    showRewardToast(toastText, newBadge);
  }
}

export function unlockCylinderShape(shapeKey) {
  if (!state.unlockedShapes.includes(shapeKey)) {
    state.unlockedShapes.push(shapeKey);
    const allFour = ['circle', 'ellipse', 'rectangle', 'arch'].every((k) =>
      state.unlockedShapes.includes(k)
    );
    addReward({
      mathExp: 20,
      stars: 2,
      badgeId: allFour ? 'cylinder_detective' : null,
      toastText: `解锁圆柱新截面图鉴！数学逻辑力 +20，星星 +2 ⭐`,
    });
  }
}

export function markMathChallenge(id, reward = 25) {
  if (!state.completedMathChallenges.includes(id)) {
    state.completedMathChallenges.push(id);
    addReward({
      mathExp: reward,
      stars: 3,
      badgeId: id.startsWith('motion') ? 'motion_master' : null,
      toastText: `数学挑战通关！逻辑力 +${reward}，星星 +3 ⭐`,
    });
  }
}

export function saveChildSentence(entry) {
  state.mySentences.unshift({
    ...entry,
    id: Date.now().toString(36),
    date: new Date().toLocaleDateString('zh-CN'),
  });
  const gotWriterStar = state.mySentences.length >= 3;
  addReward({
    chineseExp: 35,
    stars: 4,
    badgeId: gotWriterStar ? 'writer_star' : 'poetry_mage',
    toastText: `太棒了！文采值 +35 ✨ 作文亮点显著提升！`,
  });
}

export function markChineseQuiz(id, isClassical = false) {
  if (!state.completedChineseQuizzes.includes(id)) {
    state.completedChineseQuizzes.push(id);
    addReward({
      chineseExp: 25,
      stars: 3,
      badgeId: isClassical ? 'classical_scholar' : 'poetry_mage',
      toastText: `答对啦！文采值 +25 ✨ 星星 +3 ⭐`,
    });
  }
}

export function showRewardToast(text, badge = null) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  el.className = 'reward-toast';
  el.innerHTML = `
    <div class="toast-icon">${badge ? badge.icon : '🎉'}</div>
    <div class="toast-body">
      <div class="toast-title">${badge ? `解锁新勋章：${badge.name}！` : '学习大进步！'}</div>
      <div class="toast-text">${text || (badge ? badge.desc : '')}</div>
    </div>
  `;
  container.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 350);
  }, 3600);
}
