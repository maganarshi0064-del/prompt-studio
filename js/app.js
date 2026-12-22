// 主界面控制器：绑定交互、状态同步、收藏夹与自动加载云端共享词库
(function () {
  const LEVELS = window.PROMPT_LEXICON.levels;

  const state = {
    domain: 'video',
    level: 'standard',
    lang: 'both',
    idea: '一只橘猫在捕老鼠',
    selected: {},
    boosters: { video: ['dust', 'physics'], image: ['rim'], marketing: ['ab_titles'], story: ['sensory', 'prop'] },
    sections: [],
    extra: null,
    matchedPack: null,
    saved: []
  };

  for (const [dKey, d] of Object.entries(window.PROMPT_LEXICON.domains)) {
    state.selected[dKey] = {};
    d.options.forEach(opt => { state.selected[dKey][opt.key] = opt.values[0].id; });
  }

  try {
    const raw = localStorage.getItem('prompt_studio_v3_saved');
    if (raw) state.saved = JSON.parse(raw);
  } catch (_) {}

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  let toastTimer;
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  async function copyText(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg || '已复制到剪贴板');
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(msg || '已复制到剪贴板');
    }
  }

  function updateLexiconStatus() {
    const merged = window.PromptEngine.getMergedDomain(state.domain);
    const shared = window.PromptEngine.getSharedCloudLexicon();
    const updatedText = shared && shared.updatedAt ? ` · 最近自动扩充：${shared.updatedAt}` : ' · 后台每 7 天自动扩充';
    document.getElementById('lexiconStatus').textContent =
      `当前领域已收录 ${merged.scenePacks.length} 组场景词库、${merged.boosters.length} 个加料标签${updatedText}`;
  }

  function composeFinalPrompt() {
    const domain = window.PromptEngine.getMergedDomain(state.domain);
    const lang = domain.supportsLang ? state.lang : 'zh';
    const zhParts = state.sections.map(s => s.zh.trim()).filter(Boolean);
    const enParts = state.sections.map(s => (s.en || '').trim()).filter(Boolean);

    let output = '';
    if (lang === 'zh') output = zhParts.join('\n\n');
    else if (lang === 'en') output = enParts.join('\n\n');
    else output = `【中文完整提示词 · ${LEVELS[state.level].short}】\n${zhParts.join('\n')}\n\n【English Prompt · ${state.level.toUpperCase()}】\n${enParts.join(' ')}`;

    document.getElementById('finalPromptOutput').value = output;
    document.getElementById('charCount').textContent = `${output.length} 字`;
    document.getElementById('activeLevelBadge').textContent = LEVELS[state.level].label;
    document.getElementById('detailCountHint').textContent = `当前「${LEVELS[state.level].label}」包含 ${state.sections.length} 组结构化细节，改任意一项上方会同步更新`;

    const matchBadge = document.getElementById('matchedPackBadge');
    if (state.matchedPack) {
      matchBadge.classList.remove('hidden');
      matchBadge.textContent = `命中词库：${state.matchedPack.label}`;
    } else {
      matchBadge.classList.add('hidden');
    }

    const extraBox = document.getElementById('extraBox');
    if (state.extra) {
      extraBox.classList.remove('hidden');
      document.getElementById('extraLabel').textContent = state.extra.label;
      let extraText = state.extra.zh;
      if (domain.supportsLang && state.extra.en) {
        if (lang === 'en') extraText = state.extra.en;
        else if (lang === 'both') extraText = `${state.extra.zh}\nEN: ${state.extra.en}`;
      }
      document.getElementById('extraContent').textContent = extraText;
    } else {
      extraBox.classList.add('hidden');
    }
  }

  function renderTabs() {
    document.querySelectorAll('#domainTabs .tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.domain === state.domain);
    });
  }

  function renderLevels() {
    document.querySelectorAll('#levelGrid .level-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.level === state.level);
    });
  }

  function renderExamples() {
    const domain = window.PromptEngine.getMergedDomain(state.domain);
    const box = document.getElementById('exampleChips');
    box.innerHTML = '';
    domain.examples.forEach(ex => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = ex.length > 20 ? ex.slice(0, 20) + '…' : ex;
      b.title = ex;
      b.addEventListener('click', () => {
        state.idea = ex;
        document.getElementById('ideaInput').value = ex;
        runExpansion();
      });
      box.appendChild(b);
    });
  }

  function renderOptions() {
    const d = window.PromptEngine.getMergedDomain(state.domain);
    const grid = document.getElementById('optionsGrid');
    grid.innerHTML = '';
    d.options.forEach(opt => {
      const div = document.createElement('div');
      div.className = 'field';
      const label = document.createElement('label');
      label.textContent = opt.label;
      const sel = document.createElement('select');
      opt.values.forEach(v => {
        const o = document.createElement('option');
        o.value = v.id;
        o.textContent = v.zh;
        if (state.selected[state.domain][opt.key] === v.id) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', e => {
        state.selected[state.domain][opt.key] = e.target.value;
        runExpansion();
      });
      div.appendChild(label);
      div.appendChild(sel);
      grid.appendChild(div);
    });
    document.getElementById('langSwitch').classList.toggle('hidden', !d.supportsLang);
    renderLangButtons();
    document.getElementById('domainTip').textContent = d.tip;
    document.getElementById('ideaInput').placeholder = d.placeholder;
    updateLexiconStatus();
  }

  function renderBoosters() {
    const d = window.PromptEngine.getMergedDomain(state.domain);
    const activeIds = state.boosters[state.domain] || [];
    const box = document.getElementById('boosterChips');
    box.innerHTML = '';
    d.boosters.forEach(b => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isOn = activeIds.includes(b.id);
      btn.className = 'chip' + (isOn ? ' active' : '');
      btn.textContent = (isOn ? '✓ ' : '+ ') + b.zh;
      btn.addEventListener('click', () => {
        const cur = state.boosters[state.domain] || [];
        state.boosters[state.domain] = cur.includes(b.id) ? cur.filter(x => x !== b.id) : [...cur, b.id];
        renderBoosters();
        runExpansion();
      });
      box.appendChild(btn);
    });
  }

  function renderLangButtons() {
    document.querySelectorAll('#langSwitch button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === state.lang);
    });
  }

  function renderDetailCards() {
    const container = document.getElementById('detailCards');
    container.innerHTML = '';
    const d = window.PromptEngine.getMergedDomain(state.domain);
    const field = (d.supportsLang && state.lang === 'en') ? 'en' : 'zh';
    state.sections.forEach((sec, idx) => {
      const box = document.createElement('div');
      box.className = 'detail-box';
      const head = document.createElement('div');
      head.className = 'detail-head';
      head.textContent = sec.title;
      const ta = document.createElement('textarea');
      ta.rows = state.level === 'basic' ? 3 : 4;
      ta.value = sec[field] || sec.zh;
      ta.addEventListener('input', e => {
        state.sections[idx][field] = e.target.value;
        composeFinalPrompt();
      });
      box.appendChild(head);
      box.appendChild(ta);
      container.appendChild(box);
    });
  }

  function runExpansion() {
    state.idea = document.getElementById('ideaInput').value;
    const res = window.PromptEngine.expand({
      domainKey: state.domain,
      rawIdea: state.idea,
      level: state.level,
      selectedOptions: state.selected[state.domain],
      activeBoosterIds: state.boosters[state.domain]
    });
    state.sections = res.sections;
    state.extra = res.extra;
    state.matchedPack = res.matchedPack;
    renderDetailCards();
    composeFinalPrompt();
  }

  function renderSaved() {
    document.getElementById('savedCount').textContent = state.saved.length;
    const list = document.getElementById('savedList');
    list.innerHTML = '';
    if (!state.saved.length) {
      list.innerHTML = '<p class="subtext" style="text-align:center; padding:16px 0;">还没有收藏，生成满意的结果后点「★ 收藏」即可保存。</p>';
      return;
    }
    state.saved.forEach((item, idx) => {
      const el = document.createElement('div');
      el.className = 'list-item';
      el.innerHTML = `
        <div class="section-title">
          <div class="row" style="min-width:0;">
            <span class="badge">${item.domainIcon} ${item.domainName}</span>
            <span class="badge">${item.levelLabel || '✨ 完整版'}</span>
            <strong style="font-size:13px;">${escapeHtml(item.idea)}</strong>
          </div>
          <div class="row">
            <button type="button" data-copy="${idx}" class="btn btn-sm">复制</button>
            <button type="button" data-del="${idx}" class="btn btn-sm text-danger">删除</button>
          </div>
        </div>
        <p class="subtext" style="margin-top:6px; white-space:pre-wrap;">${escapeHtml(item.prompt.slice(0, 220))}${item.prompt.length > 220 ? '…' : ''}</p>
      `;
      el.querySelector('[data-copy]').addEventListener('click', () => copyText(item.prompt, '已复制收藏内容'));
      el.querySelector('[data-del]').addEventListener('click', () => {
        state.saved.splice(idx, 1);
        try { localStorage.setItem('prompt_studio_v3_saved', JSON.stringify(state.saved)); } catch (_) {}
        renderSaved();
        showToast('已删除收藏');
      });
      list.appendChild(el);
    });
  }

  // Theme
  function syncThemeBtn() {
    const isDark = document.documentElement.classList.contains('dark');
    document.getElementById('themeToggleBtn').textContent = isDark ? '☀️ 浅色' : '🌙 深色';
  }
  try {
    const savedTheme = localStorage.getItem('prompt_studio_theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch (_) {}
  syncThemeBtn();
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('prompt_studio_theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light'); } catch (_) {}
    syncThemeBtn();
  });

  // Main bindings
  document.querySelectorAll('#domainTabs .tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.domain;
      if (next === state.domain) return;
      state.domain = next;
      state.idea = window.PROMPT_LEXICON.domains[next].examples[0];
      document.getElementById('ideaInput').value = state.idea;
      renderTabs();
      renderExamples();
      renderOptions();
      renderBoosters();
      runExpansion();
    });
  });

  document.querySelectorAll('#levelGrid .level-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.level = btn.dataset.level;
      renderLevels();
      runExpansion();
      showToast(`已切换为 ${LEVELS[state.level].label}`);
    });
  });

  document.querySelectorAll('#langSwitch button').forEach(btn => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      renderLangButtons();
      renderDetailCards();
      composeFinalPrompt();
    });
  });

  document.getElementById('expandBtn').addEventListener('click', () => {
    runExpansion();
    showToast(`✨ 已生成 ${LEVELS[state.level].label} 提示词`);
  });

  document.getElementById('randomDiceBtn').addEventListener('click', () => {
    const d = window.PromptEngine.getMergedDomain(state.domain);
    d.options.forEach(opt => {
      const pick = opt.values[Math.floor(Math.random() * opt.values.length)];
      state.selected[state.domain][opt.key] = pick.id;
    });
    renderOptions();
    runExpansion();
    showToast('🎲 已随机切换风格参数');
  });

  document.getElementById('copyPromptBtn').addEventListener('click', () => copyText(document.getElementById('finalPromptOutput').value, '📋 已复制完整提示词'));
  document.getElementById('copyExtraBtn').addEventListener('click', () => copyText(document.getElementById('extraContent').textContent, '📋 已复制补充项'));

  document.getElementById('savePromptBtn').addEventListener('click', () => {
    const d = window.PROMPT_LEXICON.domains[state.domain];
    const prompt = document.getElementById('finalPromptOutput').value.trim();
    const idea = (document.getElementById('ideaInput').value || d.examples[0]).trim();
    if (!prompt) return;
    state.saved.unshift({ domain: state.domain, domainName: d.name, domainIcon: d.icon, levelLabel: LEVELS[state.level].label, idea, prompt, createdAt: Date.now() });
    try { localStorage.setItem('prompt_studio_v3_saved', JSON.stringify(state.saved)); } catch (_) {}
    renderSaved();
    showToast('★ 已加入收藏夹');
  });

  document.getElementById('toggleSavedBtn').addEventListener('click', () => {
    const p = document.getElementById('savedPanel');
    p.classList.toggle('open');
    if (p.classList.contains('open')) p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  document.getElementById('closeSavedBtn').addEventListener('click', () => document.getElementById('savedPanel').classList.remove('open'));

  document.getElementById('finalPromptOutput').addEventListener('input', e => {
    document.getElementById('charCount').textContent = `${e.target.value.length} 字`;
  });

  // Init
  document.getElementById('ideaInput').value = state.idea;
  renderTabs();
  renderLevels();
  renderExamples();
  renderOptions();
  renderBoosters();
  renderSaved();
  runExpansion();

  // Automatically load shared cloud lexicon updated every 7 days by GitHub Actions
  window.PromptEngine.loadSharedCloudLexicon().then(() => {
    renderBoosters();
    updateLexiconStatus();
    runExpansion();
  });
})();
