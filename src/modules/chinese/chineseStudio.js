import { CHINESE_WORKS, ESSAY_THEMES, CHINESE_QUIZZES } from '../../data/chineseData.js';
import { getProgress, saveChildSentence, markChineseQuiz } from '../../state/progress.js';

function speakText(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  u.rate = 0.85;
  window.speechSynthesis.speak(u);
}

export function renderChineseStudio(container) {
  let subTab = 'library';
  let filterGrade = 'all';
  let selectedId = CHINESE_WORKS[0].id;
  let activeTheme = ESSAY_THEMES[0].key;
  let workshopWorkId = CHINESE_WORKS[0].id;
  let quizIdx = 0;

  function render() {
    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1>语文诗词与作文魔法屋</h1>
          <p>人教版四年级必背古诗词与文言文 · 读懂意境，精准融入作文表达</p>
        </div>
      </div>

      <div class="sub-tabs" id="cn-tabs">
        <button class="sub-tab ${subTab === 'library' ? 'active-chinese' : ''}" data-tab="library">必背诗词与文言</button>
        <button class="sub-tab ${subTab === 'essay' ? 'active-chinese' : ''}" data-tab="essay">作文主题配诗</button>
        <button class="sub-tab ${subTab === 'workshop' ? 'active-chinese' : ''}" data-tab="workshop">造句实战工坊</button>
        <button class="sub-tab ${subTab === 'notebook' ? 'active-chinese' : ''}" data-tab="notebook">我的金句本 (${getProgress().mySentences.length})</button>
      </div>
      <div id="cn-stage"></div>
    `;

    container.querySelectorAll('#cn-tabs .sub-tab').forEach((btn) => {
      btn.onclick = () => {
        subTab = btn.dataset.tab;
        render();
      };
    });

    const stage = container.querySelector('#cn-stage');
    if (subTab === 'library') renderLibrary(stage);
    else if (subTab === 'essay') renderEssayHelper(stage);
    else if (subTab === 'workshop') renderWorkshop(stage);
    else renderNotebook(stage);
  }

  function renderLibrary(el) {
    const list = CHINESE_WORKS.filter((w) => {
      if (filterGrade === 'all') return true;
      if (filterGrade === '文言文') return w.type === '文言文';
      return w.grade === filterGrade;
    });
    const current = CHINESE_WORKS.find((w) => w.id === selectedId) || list[0];

    el.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;padding-bottom:14px;border-bottom:1px solid var(--border);">
          <div style="font-size:15px;font-weight:700;">篇目目录</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${['all', '四上', '四下', '文言文'].map((f) => `
              <button class="theme-pill ${filterGrade === f ? 'active' : ''}" data-f="${f}">
                ${f === 'all' ? '全部 (' + CHINESE_WORKS.length + ')' : f}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="grid-2" style="grid-template-columns: 0.78fr 1.45fr;">
          <div class="poem-list">
            ${list.map((w) => `
              <div class="poem-card ${w.id === current.id ? 'selected' : ''}" data-id="${w.id}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:3px;">
                  <strong style="font-size:14.5px;color:var(--ink);">${w.title}</strong>
                  <span class="pill-badge ${w.type === '文言文' ? 'gold' : ''}">${w.grade} · ${w.type}</span>
                </div>
                <div style="font-size:12px;color:var(--ink-muted);">${w.author}</div>
              </div>
            `).join('')}
          </div>

          <div style="padding:4px 6px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">
              <div>
                <h2 style="font-size:24px;font-weight:800;letter-spacing:-0.02em;">${current.title}</h2>
                <div style="font-size:13px;color:var(--ink-secondary);margin-top:4px;">
                  ${current.author} &nbsp;·&nbsp; <span class="pill-badge red">${current.mood}</span>
                </div>
              </div>
              <button class="btn btn-soft btn-sm" id="btn-read-aloud">语音朗读</button>
            </div>

            <div class="poem-verse">
              ${current.content.map((line) => `<div>${line}</div>`).join('')}
            </div>

            <div style="margin:18px 0;">
              <div style="font-size:12.5px;font-weight:700;color:var(--ink-muted);margin-bottom:8px;">重点字词</div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                ${current.keywords.map((k) => `
                  <div style="background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:6px 10px;font-size:13px;">
                    <strong style="color:var(--chinese);">${k.w}</strong>：${k.m}
                  </div>
                `).join('')}
              </div>
            </div>

            <div style="margin-bottom:20px;">
              <div style="font-size:12.5px;font-weight:700;color:var(--ink-muted);margin-bottom:6px;">白话译文</div>
              <div style="font-size:14px;color:var(--ink-secondary);line-height:1.75;">${current.translation}</div>
            </div>

            <div class="panel-soft" style="border-color:var(--chinese-border);background:var(--chinese-tint);">
              <div style="font-weight:700;font-size:14.5px;color:var(--chinese);margin-bottom:6px;">作文运用指南</div>
              <div style="font-size:13.5px;color:var(--ink-secondary);margin-bottom:10px;">
                <strong>适用位置：</strong>${current.whereToUse}
              </div>
              <div class="compare-box">
                <div class="compare-plain">
                  <div style="font-size:11.5px;font-weight:700;color:var(--ink-muted);margin-bottom:4px;">普通表达</div>
                  ${current.plainExample}
                </div>
                <div class="compare-magic">
                  <div style="font-size:11.5px;font-weight:700;color:var(--chinese);margin-bottom:4px;">诗意升级表达</div>
                  ${current.magicExample.replace(current.goldenLine, `<span class="highlight-quote">${current.goldenLine}</span>`)}
                </div>
              </div>
              <button class="btn btn-danger btn-sm" id="btn-go-practice" style="margin-top:8px;">去造句工坊练习这句 →</button>
            </div>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll('[data-f]').forEach((b) => {
      b.onclick = () => { filterGrade = b.dataset.f; renderLibrary(el); };
    });
    el.querySelectorAll('.poem-card').forEach((card) => {
      card.onclick = () => { selectedId = card.dataset.id; renderLibrary(el); };
    });
    el.querySelector('#btn-read-aloud').onclick = () => {
      speakText(`${current.title}，${current.author}。${current.content.join(' ')}`);
    };
    el.querySelector('#btn-go-practice').onclick = () => {
      workshopWorkId = current.id;
      subTab = 'workshop';
      render();
    };
  }

  function renderEssayHelper(el) {
    const themeObj = ESSAY_THEMES.find((t) => t.key === activeTheme) || ESSAY_THEMES[0];
    const matched = CHINESE_WORKS.filter((w) => w.essayThemes.includes(activeTheme));

    el.innerHTML = `
      <div class="card">
        <div class="card-title">按作文主题智能配诗</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;">
          ${ESSAY_THEMES.map((t) => `
            <button class="theme-pill ${t.key === activeTheme ? 'active' : ''}" data-theme="${t.key}">
              ${t.key}
            </button>
          `).join('')}
        </div>

        <div class="panel-soft" style="margin-bottom:20px;">
          <div style="font-weight:700;font-size:15px;margin-bottom:4px;">${themeObj.title}</div>
          <div style="font-size:13.5px;color:var(--ink-secondary);">${themeObj.tips}</div>
        </div>

        <div class="grid-equal">
          ${matched.map((w) => `
            <div style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
                  <strong style="font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">《${w.title}》</strong>
                  <span class="pill-badge red" style="white-space:nowrap;">${w.mood.split(' · ')[0]}</span>
                </div>
                <div style="background:var(--bg);padding:12px 14px;border-radius:10px;border-left:3px solid var(--chinese);font-family:'Songti SC','KaiTi',serif;font-size:16px;color:var(--ink);margin-bottom:12px;">
                  “${w.goldenLine}”
                </div>
                <div style="font-size:13px;color:var(--ink-secondary);margin-bottom:10px;">
                  <strong>使用位置：</strong>${w.whereToUse}
                </div>
                <div style="font-size:13px;color:var(--ink);background:var(--bg);padding:10px 12px;border-radius:8px;">
                  <strong>示范：</strong>${w.magicExample}
                </div>
              </div>
              <button class="btn btn-soft btn-sm" data-use="${w.id}">在造句工坊中套用 →</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    el.querySelectorAll('[data-theme]').forEach((b) => {
      b.onclick = () => { activeTheme = b.dataset.theme; renderEssayHelper(el); };
    });
    el.querySelectorAll('[data-use]').forEach((b) => {
      b.onclick = () => {
        workshopWorkId = b.dataset.use;
        subTab = 'workshop';
        render();
      };
    });
  }

  function renderWorkshop(el) {
    const work = CHINESE_WORKS.find((w) => w.id === workshopWorkId) || CHINESE_WORKS[0];
    const q = CHINESE_QUIZZES[quizIdx];

    el.innerHTML = `
      <div class="grid-2" style="grid-template-columns:1.15fr 1fr;">
        <div class="card">
          <div class="card-title">诗句造句实战</div>
          <div style="margin-bottom:14px;">
            <label style="font-size:13px;font-weight:600;color:var(--ink-secondary);display:block;margin-bottom:6px;">选择练习篇目</label>
            <select id="ws-select" style="width:100%;padding:9px 12px;border-radius:10px;border:1px solid var(--border-strong);font-size:14px;background:var(--surface);">
              ${CHINESE_WORKS.map((w) => `<option value="${w.id}" ${w.id === work.id ? 'selected' : ''}>《${w.title}》(${w.grade}) — ${w.goldenLine}</option>`).join('')}
            </select>
          </div>

          <div class="panel-soft" style="margin-bottom:14px;font-size:13.5px;">
            <div><strong>目标金句：</strong><span class="highlight-quote">${work.goldenLine}</span></div>
            <div style="margin-top:6px;color:var(--ink-secondary);"><strong>句式参考：</strong>${work.starterPrompt}</div>
          </div>

          <textarea class="textarea-magic" id="ws-input" placeholder="把上面的诗句自然地融入一段你的描写中……"></textarea>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
            <button class="btn btn-soft btn-sm" id="btn-fill-template">填入参考句式</button>
            <button class="btn btn-danger" id="btn-submit-sentence">提交点评并收录</button>
          </div>

          <div id="ws-result" style="margin-top:14px;"></div>
        </div>

        <div class="card">
          <div class="card-title">情景选诗练习（${quizIdx + 1}/${CHINESE_QUIZZES.length}）</div>
          <div class="panel-soft" style="font-size:14px;margin-bottom:14px;">
            ${q.scenario}
          </div>
          <div id="cn-q-opts">
            ${q.options.map((opt, idx) => `<button class="quiz-option" data-idx="${idx}">${opt}</button>`).join('')}
          </div>
          <div id="cn-q-fb" style="margin-top:10px;"></div>
        </div>
      </div>
    `;

    const sel = el.querySelector('#ws-select');
    const inp = el.querySelector('#ws-input');
    const res = el.querySelector('#ws-result');

    sel.onchange = () => {
      workshopWorkId = sel.value;
      renderWorkshop(el);
    };

    el.querySelector('#btn-fill-template').onclick = () => {
      inp.value = work.starterPrompt;
      inp.focus();
    };

    el.querySelector('#btn-submit-sentence').onclick = () => {
      const text = inp.value.trim();
      if (text.length < 10) {
        res.innerHTML = `<div style="background:var(--chinese-tint);color:var(--chinese);padding:10px 14px;border-radius:10px;font-size:13.5px;">请再补充一些具体的场景或感受描写。</div>`;
        return;
      }
      const corePiece = work.goldenLine.slice(0, 5);
      const usedPoem = text.includes(corePiece) || text.includes(work.title) || text.includes(work.goldenLine.slice(-4));
      if (!usedPoem) {
        res.innerHTML = `<div style="background:var(--warn-tint);color:var(--warn);padding:10px 14px;border-radius:10px;font-size:13.5px;">提示：句子中尚未融入“${work.goldenLine}”或《${work.title}》，加上后再试试。</div>`;
        return;
      }

      const boost = Math.min(35, 18 + Math.floor(text.length / 4));
      saveChildSentence({
        workTitle: work.title,
        goldenLine: work.goldenLine,
        mood: work.mood,
        sentence: text,
      });

      res.innerHTML = `
        <div style="background:var(--success-tint);border:1px solid #a7f3d0;border-radius:12px;padding:14px 16px;">
          <div style="font-size:15px;font-weight:700;color:var(--success);margin-bottom:4px;">
            表达出彩 · 作文生动度提升 +${boost}% · 文采值 +35
          </div>
          <div style="font-size:13.5px;color:#065f46;line-height:1.6;">
            你自然地化用了《${work.title}》，营造出「${work.mood}」的意境。该句已自动存入《我的金句本》。
          </div>
        </div>
      `;
      const nbTab = container.querySelector('[data-tab="notebook"]');
      if (nbTab) nbTab.textContent = `我的金句本 (${getProgress().mySentences.length})`;
    };

    el.querySelectorAll('#cn-q-opts .quiz-option').forEach((btn) => {
      btn.onclick = () => {
        el.querySelectorAll('#cn-q-opts .quiz-option').forEach((b) => (b.disabled = true));
        const idx = Number(btn.dataset.idx);
        const fb = el.querySelector('#cn-q-fb');
        if (idx === q.ans) {
          btn.classList.add('correct');
          markChineseQuiz(q.id, q.isClassical);
          fb.innerHTML = `<div style="background:var(--success-tint);color:var(--success);padding:10px 14px;border-radius:10px;font-size:13.5px;"><strong>回答正确：</strong>${q.praise}</div>`;
        } else {
          btn.classList.add('wrong');
          el.querySelectorAll('#cn-q-opts .quiz-option')[q.ans].classList.add('correct');
          fb.innerHTML = `<div style="background:var(--chinese-tint);color:var(--chinese);padding:10px 14px;border-radius:10px;font-size:13.5px;"><strong>解析：</strong>${q.praise}</div>`;
        }
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn btn-soft btn-sm';
        nextBtn.style.marginTop = '10px';
        nextBtn.textContent = quizIdx < CHINESE_QUIZZES.length - 1 ? '下一题 →' : '重新练习';
        nextBtn.onclick = () => {
          quizIdx = (quizIdx + 1) % CHINESE_QUIZZES.length;
          renderWorkshop(el);
        };
        fb.appendChild(nextBtn);
      };
    });
  }

  function renderNotebook(el) {
    const items = getProgress().mySentences;
    el.innerHTML = `
      <div class="card">
        <div class="card-title">我的金句本</div>
        ${items.length === 0
          ? `<div style="text-align:center;padding:44px 20px;color:var(--ink-muted);">
               <div style="font-size:14.5px;margin-bottom:14px;">还没有收录个人造句，前往造句工坊创作你的第一条诗意表达吧。</div>
               <button class="btn btn-danger btn-sm" id="btn-empty-go">前往造句工坊</button>
             </div>`
          : `<div class="grid-equal">
              ${items.map((it) => `
                <div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:18px;">
                  <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                    <span class="pill-badge red">引用《${it.workTitle}》</span>
                    <span style="font-size:12px;color:var(--ink-muted);">${it.date}</span>
                  </div>
                  <div style="font-size:14.5px;color:var(--ink);line-height:1.75;margin-bottom:8px;">“${it.sentence}”</div>
                  <div style="font-size:12px;color:var(--ink-muted);">意境：${it.mood}</div>
                </div>
              `).join('')}
            </div>`
        }
      </div>
    `;
    const goBtn = el.querySelector('#btn-empty-go');
    if (goBtn) goBtn.onclick = () => { subTab = 'workshop'; render(); };
  }

  render();
}
