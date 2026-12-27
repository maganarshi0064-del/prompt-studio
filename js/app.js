// 主界面控制器：事件委托、DocumentFragment 渲染、防抖实时扩写、收藏与历史载入、云端词库同步
(function () {
  const LEVELS = window.PROMPT_LEXICON.levels;

  const state = {
    domain: 'video',
    level: 'standard',
    lang: 'both',
    idea: '一只橘猫在捕老鼠',
    constraints: '',
    selected: {},
    boosters: { video: ['dust', 'physics'], image: ['rim'], marketing: ['ab_titles'], story: ['sensory', 'prop'] },
    sections: [],
    lockedKeys: {},
    extra: null,
    matchedPack: null,
    conflicts: [],
    quality: null,
    saved: window.PromptStore.loadSaved(),
    history: window.PromptStore.loadHistory(),
    activeLibTab: 'saved',
    detailsOpen: true
  };

  for (const [dKey, d] of Object.entries(window.PROMPT_LEXICON.domains)) {
    state.selected[dKey] = {};
    d.options.forEach(opt => { state.selected[dKey][opt.key] = opt.values[0].id; });
  }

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
    const updatedText = shared && shared.updatedAt ? ` · 最近扩充：${shared.updatedAt}` : ' · 每 7 天自动扩充';
    document.getElementById('lexiconStatus').textContent =
      `📚 ${merged.name}词库：${merged.scenePacks.length} 组场景 + ${merged.boosters.length} 个加料标签${updatedText}`;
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
    document.getElementById('detailCountHint').textContent = `当前「${LEVELS[state.level].label}」包含 ${state.sections.length} 组结构化细节`;

    const q = state.quality || { score: 0, dimensions: [], tips: [] };
    document.getElementById('completenessBar').style.width = `${q.score}%`;
    document.getElementById('completenessText').textContent = `质量评分 ${q.score}/100（${state.sections.length} 模块）`;

    const qb = document.getElementById('qualityBreakdown');
    if (qb) {
      const pillsHtml = (q.dimensions || [])
        .map(dim => `<span class="q-pill">${escapeHtml(dim.label)}<strong>${dim.value}/${dim.max}</strong></span>`)
        .join('');
      const tipHtml = (q.tips && q.tips[0]) ? `<div class="q-tip">💡 ${escapeHtml(q.tips[0])}</div>` : '';
      qb.innerHTML = pillsHtml + tipHtml;
    }

    const cb = document.getElementById('conflictBox');
    if (cb) {
      if (state.conflicts && state.conflicts.length) {
        cb.classList.remove('hidden');
        cb.innerHTML = state.conflicts.map(c => `
          <div class="conflict-item">
            <strong>${c.level === 'warn' ? '⚠️ 参数冲突提醒：' : 'ℹ️ 搭配建议：'}${escapeHtml(c.message)}</strong>
            ${c.suggestion ? `<span class="conflict-sug">${escapeHtml(c.suggestion)}</span>` : ''}
          </div>
        `).join('');
      } else {
        cb.classList.add('hidden');
        cb.innerHTML = '';
      }
    }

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
    const frag = document.createDocumentFragment();
    domain.examples.forEach(ex => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.example = ex;
      b.textContent = ex.length > 20 ? ex.slice(0, 20) + '…' : ex;
      b.title = ex;
      frag.appendChild(b);
    });
    box.innerHTML = '';
    box.appendChild(frag);
  }

  function renderOptions() {
    const d = window.PromptEngine.getMergedDomain(state.domain);
    const grid = document.getElementById('optionsGrid');
    const frag = document.createDocumentFragment();
    d.options.forEach(opt => {
      const div = document.createElement('div');
      div.className = 'field';
      const label = document.createElement('label');
      label.textContent = opt.label;
      const sel = document.createElement('select');
      sel.dataset.optKey = opt.key;
      opt.values.forEach(v => {
        const o = document.createElement('option');
        o.value = v.id;
        o.textContent = v.zh;
        if (state.selected[state.domain][opt.key] === v.id) o.selected = true;
        sel.appendChild(o);
      });
      div.appendChild(label);
      div.appendChild(sel);
      frag.appendChild(div);
    });
    grid.innerHTML = '';
    grid.appendChild(frag);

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
    const frag = document.createDocumentFragment();
    d.boosters.forEach(b => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isOn = activeIds.includes(b.id);
      btn.className = 'chip' + (isOn ? ' active' : '');
      btn.dataset.boosterId = b.id;
      btn.textContent = (isOn ? '✓ ' : '+ ') + b.zh;
      frag.appendChild(btn);
    });
    box.innerHTML = '';
    box.appendChild(frag);
  }

  function renderLangButtons() {
    document.querySelectorAll('#langSwitch button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === state.lang);
    });
  }

  function renderDetailCards() {
    const container = document.getElementById('detailCards');
    const frag = document.createDocumentFragment();
    const d = window.PromptEngine.getMergedDomain(state.domain);
    const field = (d.supportsLang && state.lang === 'en') ? 'en' : 'zh';
    state.sections.forEach((sec, idx) => {
      const locked = Boolean(state.lockedKeys[sec.key]);
      const box = document.createElement('div');
      box.className = 'detail-box' + (locked ? ' is-locked' : '');
      const headRow = document.createElement('div');
      headRow.className = 'detail-head-row';
      const head = document.createElement('div');
      head.className = 'detail-head';
      head.textContent = sec.title;
      const lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.className = 'lock-btn' + (locked ? ' locked' : '');
      lockBtn.dataset.lockKey = sec.key;
      lockBtn.textContent = locked ? '🔒 已锁' : '🔓 锁定';
      lockBtn.title = locked ? '已锁定，切换参数时保留此栏修改' : '锁定此栏，切换参数或重抽时不被覆盖';
      headRow.appendChild(head);
      headRow.appendChild(lockBtn);
      const ta = document.createElement('textarea');
      ta.rows = state.level === 'basic' ? 3 : 4;
      ta.dataset.secIdx = String(idx);
      ta.dataset.secField = field;
      ta.value = sec[field] || sec.zh;
      box.appendChild(headRow);
      box.appendChild(ta);
      frag.appendChild(box);
    });
    container.innerHTML = '';
    container.appendChild(frag);
    container.classList.toggle('hidden', !state.detailsOpen);
  }

  function recordHistorySnapshot() {
    const d = window.PROMPT_LEXICON.domains[state.domain];
    const prompt = document.getElementById('finalPromptOutput').value.trim();
    const idea = (document.getElementById('ideaInput').value || d.examples[0]).trim();
    if (!prompt || !idea) return;
    state.history = window.PromptStore.pushHistory({
      domain: state.domain,
      domainName: d.name,
      domainIcon: d.icon,
      level: state.level,
      levelLabel: LEVELS[state.level].label,
      idea,
      prompt,
      createdAt: Date.now()
    });
    renderLibrary();
  }

  function runExpansion(saveToHistory = false) {
    state.idea = document.getElementById('ideaInput').value;
    const cInput = document.getElementById('constraintsInput');
    state.constraints = cInput ? cInput.value : '';
    const prevByKey = {};
    state.sections.forEach(s => { prevByKey[s.key] = s; });

    const res = window.PromptEngine.expand({
      domainKey: state.domain,
      rawIdea: state.idea,
      level: state.level,
      selectedOptions: state.selected[state.domain],
      activeBoosterIds: state.boosters[state.domain],
      userConstraints: state.constraints
    });
    state.sections = res.sections.map(sec => (state.lockedKeys[sec.key] && prevByKey[sec.key]) ? prevByKey[sec.key] : sec);
    state.extra = res.extra;
    state.matchedPack = res.matchedPack;
    state.conflicts = res.conflicts || [];
    state.quality = res.quality || null;
    renderDetailCards();
    composeFinalPrompt();
    if (saveToHistory) recordHistorySnapshot();
  }

  function renderLibrary() {
    document.getElementById('savedCount').textContent = state.saved.length;
    document.getElementById('historyCount').textContent = state.history.length;
    document.querySelectorAll('#libraryTabs button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lib === state.activeLibTab);
    });
    document.getElementById('clearHistoryBtn').classList.toggle('hidden', state.activeLibTab !== 'history' || !state.history.length);

    const list = document.getElementById('libraryList');
    const items = state.activeLibTab === 'saved' ? state.saved : state.history;
    if (!items.length) {
      list.innerHTML = state.activeLibTab === 'saved'
        ? '<p class="subtext" style="text-align:center; padding:18px 0;">还没有收藏，生成满意的提示词后点「★ 收藏」即可保存。</p>'
        : '<p class="subtext" style="text-align:center; padding:18px 0;">暂无生成历史，点击「立即刷新扩写」或「一键复制」会自动留档。</p>';
      return;
    }

    const frag = document.createDocumentFragment();
    items.forEach((item, idx) => {
      const el = document.createElement('div');
      el.className = 'list-item';
      el.innerHTML = `
        <div class="section-title">
          <div class="row" style="min-width:0;">
            <span class="badge">${item.domainIcon || '✨'} ${escapeHtml(item.domainName || '')}</span>
            <span class="badge">${escapeHtml(item.levelLabel || '✨ 完整版')}</span>
            <strong style="font-size:13px;">${escapeHtml(item.idea)}</strong>
          </div>
          <div class="row">
            <button type="button" data-action="load" data-idx="${idx}" class="btn btn-soft btn-sm">载入编辑</button>
            <button type="button" data-action="copy" data-idx="${idx}" class="btn btn-sm">复制</button>
            ${state.activeLibTab === 'saved' ? `<button type="button" data-action="del" data-idx="${idx}" class="btn btn-sm text-danger">删除</button>` : ''}
          </div>
        </div>
        <p class="subtext" style="margin-top:6px; white-space:pre-wrap;">${escapeHtml(item.prompt.slice(0, 200))}${item.prompt.length > 200 ? '…' : ''}</p>
      `;
      frag.appendChild(el);
    });
    list.innerHTML = '';
    list.appendChild(frag);
  }

  function openLibrary(tab) {
    state.activeLibTab = tab;
    renderLibrary();
    const drawer = document.getElementById('libraryDrawer');
    drawer.classList.add('open');
    drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Theme setup (Day / Night)
  window.PromptStore.initTheme();
  function syncThemeSwitch() {
    const mode = window.PromptStore.isDarkTheme() ? 'dark' : 'light';
    document.querySelectorAll('#themeSwitch .theme-opt').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === mode);
    });
  }
  syncThemeSwitch();
  document.getElementById('themeSwitch').addEventListener('click', e => {
    const btn = e.target.closest('button[data-theme]');
    if (!btn) return;
    window.PromptStore.setTheme(btn.dataset.theme);
    syncThemeSwitch();
    showToast(btn.dataset.theme === 'dark' ? '🌙 已切换至夜间模式' : '☀️ 已切换至日间模式');
  });

  // Event delegation: Domain tabs
  document.getElementById('domainTabs').addEventListener('click', e => {
    const btn = e.target.closest('button[data-domain]');
    if (!btn) return;
    const next = btn.dataset.domain;
    if (next === state.domain) return;
    state.domain = next;
    state.lockedKeys = {};
    state.idea = window.PROMPT_LEXICON.domains[next].examples[0];
    document.getElementById('ideaInput').value = state.idea;
    renderTabs();
    renderExamples();
    renderOptions();
    renderBoosters();
    runExpansion(false);
  });

  // Event delegation: Level buttons
  document.getElementById('levelGrid').addEventListener('click', e => {
    const btn = e.target.closest('button[data-level]');
    if (!btn) return;
    state.level = btn.dataset.level;
    renderLevels();
    runExpansion(false);
    showToast(`已切换为 ${LEVELS[state.level].label}`);
  });

  // Event delegation: Examples
  document.getElementById('exampleChips').addEventListener('click', e => {
    const btn = e.target.closest('button[data-example]');
    if (!btn) return;
    state.idea = btn.dataset.example;
    document.getElementById('ideaInput').value = state.idea;
    runExpansion(true);
  });

  // Event delegation: Options
  document.getElementById('optionsGrid').addEventListener('change', e => {
    const sel = e.target.closest('select[data-opt-key]');
    if (!sel) return;
    state.selected[state.domain][sel.dataset.optKey] = sel.value;
    runExpansion(false);
  });

  // Event delegation: Boosters
  document.getElementById('boosterChips').addEventListener('click', e => {
    const btn = e.target.closest('button[data-booster-id]');
    if (!btn) return;
    const id = btn.dataset.boosterId;
    const cur = state.boosters[state.domain] || [];
    state.boosters[state.domain] = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id];
    renderBoosters();
    runExpansion(false);
  });

  // Event delegation: Language switch
  document.getElementById('langSwitch').addEventListener('click', e => {
    const btn = e.target.closest('button[data-lang]');
    if (!btn) return;
    state.lang = btn.dataset.lang;
    renderLangButtons();
    renderDetailCards();
    composeFinalPrompt();
  });

  // Event delegation: Detail cards lock toggle & live edit
  document.getElementById('detailCards').addEventListener('click', e => {
    const lockBtn = e.target.closest('button[data-lock-key]');
    if (!lockBtn) return;
    const key = lockBtn.dataset.lockKey;
    state.lockedKeys[key] = !state.lockedKeys[key];
    renderDetailCards();
    showToast(state.lockedKeys[key] ? '🔒 已锁定此栏，切换参数不会被覆盖' : '🔓 已解锁此栏');
  });

  document.getElementById('detailCards').addEventListener('input', e => {
    const ta = e.target.closest('textarea[data-sec-idx]');
    if (!ta) return;
    const idx = Number(ta.dataset.secIdx);
    const field = ta.dataset.secField || 'zh';
    if (state.sections[idx]) {
      state.sections[idx][field] = ta.value;
      composeFinalPrompt();
    }
  });

  // Real-time debounced expansion while typing idea or constraints
  let ideaTimer;
  document.getElementById('ideaInput').addEventListener('input', () => {
    clearTimeout(ideaTimer);
    ideaTimer = setTimeout(() => runExpansion(false), 240);
  });
  const constraintsEl = document.getElementById('constraintsInput');
  if (constraintsEl) {
    constraintsEl.addEventListener('input', () => {
      clearTimeout(ideaTimer);
      ideaTimer = setTimeout(() => runExpansion(false), 240);
    });
  }

  document.getElementById('clearIdeaBtn').addEventListener('click', () => {
    const input = document.getElementById('ideaInput');
    input.value = '';
    input.focus();
  });

  document.getElementById('expandBtn').addEventListener('click', () => {
    runExpansion(true);
    showToast(`✨ 已生成 ${LEVELS[state.level].label} 提示词`);
  });

  document.getElementById('randomDiceBtn').addEventListener('click', () => {
    const d = window.PromptEngine.getMergedDomain(state.domain);
    d.options.forEach(opt => {
      const pick = opt.values[Math.floor(Math.random() * opt.values.length)];
      state.selected[state.domain][opt.key] = pick.id;
    });
    renderOptions();
    runExpansion(false);
    showToast('🎲 已随机切换风格参数');
  });

  document.getElementById('copyPromptBtn').addEventListener('click', () => {
    recordHistorySnapshot();
    copyText(document.getElementById('finalPromptOutput').value, '📋 已复制完整提示词');
  });
  document.getElementById('copyExtraBtn').addEventListener('click', () => {
    copyText(document.getElementById('extraContent').textContent, '📋 已复制补充项');
  });

  document.getElementById('savePromptBtn').addEventListener('click', () => {
    const d = window.PROMPT_LEXICON.domains[state.domain];
    const prompt = document.getElementById('finalPromptOutput').value.trim();
    const idea = (document.getElementById('ideaInput').value || d.examples[0]).trim();
    if (!prompt) return;
    state.saved.unshift({
      domain: state.domain,
      domainName: d.name,
      domainIcon: d.icon,
      level: state.level,
      levelLabel: LEVELS[state.level].label,
      idea,
      prompt,
      createdAt: Date.now()
    });
    window.PromptStore.saveFavorites(state.saved);
    renderLibrary();
    showToast('★ 已加入收藏夹');
  });

  document.getElementById('toggleDetailsBtn').addEventListener('click', e => {
    state.detailsOpen = !state.detailsOpen;
    document.getElementById('detailCards').classList.toggle('hidden', !state.detailsOpen);
    e.currentTarget.textContent = state.detailsOpen ? '收起 ▴' : '展开微调 ▾';
  });

  // Favorites & History drawer bindings
  document.getElementById('toggleSavedBtn').addEventListener('click', () => openLibrary('saved'));
  document.getElementById('toggleHistoryBtn').addEventListener('click', () => openLibrary('history'));
  document.getElementById('closeLibraryBtn').addEventListener('click', () => {
    document.getElementById('libraryDrawer').classList.remove('open');
  });
  document.getElementById('libraryTabs').addEventListener('click', e => {
    const btn = e.target.closest('button[data-lib]');
    if (!btn) return;
    state.activeLibTab = btn.dataset.lib;
    renderLibrary();
  });
  const exportBtn = document.getElementById('exportPromptBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const d = window.PROMPT_LEXICON.domains[state.domain];
      const prompt = document.getElementById('finalPromptOutput').value.trim();
      const extraText = state.extra && !document.getElementById('extraBox').classList.contains('hidden')
        ? `\n\n---\n${document.getElementById('extraLabel').textContent}\n${document.getElementById('extraContent').textContent}`
        : '';
      const header = `# 灵感扩写工坊 · ${d.name} · ${LEVELS[state.level].label}\n原始想法：${(document.getElementById('ideaInput').value || d.examples[0]).trim()}\n质量评分：${state.quality ? state.quality.score : '--'}/100\n\n`;
      const blob = new Blob([header + prompt + extraText + '\n'], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prompt-${state.domain}-${Date.now()}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('⬇ 已导出提示词文本');
    });
  }

  document.getElementById('clearHistoryBtn').addEventListener('click', () => {
    state.history = window.PromptStore.clearHistory();
    renderLibrary();
    showToast('已清空最近记录');
  });

  const clearAllBtn = document.getElementById('clearAllDataBtn');
  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
      if (!window.confirm('确定清空当前浏览器里的所有收藏、历史记录和自定义词条吗？此操作不可恢复。')) return;
      window.PromptStore.clearAllLocalData();
      state.saved = [];
      state.history = [];
      renderLibrary();
      showToast('已清空本地全部数据');
    });
  }
  document.getElementById('libraryList').addEventListener('click', e => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    const items = state.activeLibTab === 'saved' ? state.saved : state.history;
    const item = items[idx];
    if (!item) return;

    if (btn.dataset.action === 'copy') {
      copyText(item.prompt, '📋 已复制内容');
    } else if (btn.dataset.action === 'del' && state.activeLibTab === 'saved') {
      state.saved.splice(idx, 1);
      window.PromptStore.saveFavorites(state.saved);
      renderLibrary();
      showToast('已删除收藏');
    } else if (btn.dataset.action === 'load') {
      if (item.domain && window.PROMPT_LEXICON.domains[item.domain]) state.domain = item.domain;
      if (item.level && LEVELS[item.level]) state.level = item.level;
      state.idea = item.idea || '';
      document.getElementById('ideaInput').value = state.idea;
      renderTabs();
      renderLevels();
      renderExamples();
      renderOptions();
      renderBoosters();
      runExpansion(false);
      document.getElementById('libraryDrawer').classList.remove('open');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('✨ 已载入到编辑器');
    }
  });

  document.getElementById('finalPromptOutput').addEventListener('input', e => {
    document.getElementById('charCount').textContent = `${e.target.value.length} 字`;
  });

  // Back to top button
  const backTopBtn = document.getElementById('backTopBtn');
  window.addEventListener('scroll', () => {
    backTopBtn.classList.toggle('visible', window.scrollY > 360);
  }, { passive: true });
  backTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Init
  document.getElementById('ideaInput').value = state.idea;
  renderTabs();
  renderLevels();
  renderExamples();
  renderOptions();
  renderBoosters();
  renderLibrary();
  runExpansion(false);

  // Automatically load shared cloud lexicon updated every 7 days by GitHub Actions
  window.PromptEngine.loadSharedCloudLexicon().then(() => {
    renderBoosters();
    updateLexiconStatus();
    runExpansion(false);
  });
})();
