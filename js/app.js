// 主界面控制器：渐进式展开、分组下拉框、双模式文案推荐、自定义要求、一键通查与去 AI 味修正
(function () {
  const LEVELS = window.PROMPT_LEXICON.levels;

  const state = {
    domain: 'image',
    copyMode: 'promo', // 'promo' | 'daily'
    level: 'standard',
    lang: 'both',
    idea: window.PROMPT_LEXICON.domains.image.examples[0],
    customReqByDomain: { image: '', video: '', marketing: '', story: '' },
    customPersona: '',
    selected: {},
    selectedDaily: { persona: 'gentle', topic: 'daily', channel: 'moments', rhythm: 'short' },
    boosters: {
      image: ['window_light', 'imperfect'],
      video: ['dust', 'physics'],
      marketing: ['no_hype', 'short_lines'],
      story: ['sensory', 'open_end']
    },
    dailyBoosters: ['object_anchor', 'no_hype', 'no_preach'],
    sections: [],
    extra: null,
    matchedPack: null,
    isMj: false,
    mediaCopyMode: 'separate', // 'separate' | 'combined'
    lastAudit: null,
    saved: window.PromptStore.loadSaved(),
    history: window.PromptStore.loadHistory(),
    activeLibTab: 'saved',
    extrasOpen: false,
    detailsOpen: false
  };

  // Initialize default selection for each domain (handling grouped options)
  for (const [dKey, d] of Object.entries(window.PROMPT_LEXICON.domains)) {
    state.selected[dKey] = {};
    (d.options || []).forEach(opt => {
      const vals = window.PromptEngine.getAllOptionValues(opt);
      state.selected[dKey][opt.key] = vals[0]?.id || '';
    });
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

  // WeChat / iOS Safari safe clipboard copy helper
  async function copyText(text, msg) {
    const value = String(text || '');
    if (!value) return showToast('当前没有可复制的内容');
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        showToast(msg || '已复制');
        return;
      }
    } catch (_) {}

    try {
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, value.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(ok ? (msg || '已复制') : '当前浏览器限制自动复制，请长按文本全选复制');
    } catch (_) {
      showToast('当前浏览器限制自动复制，请长按文本全选复制');
    }
  }

  function isDailyMode() {
    return state.domain === 'marketing' && state.copyMode === 'daily';
  }

  function getActiveBoosterIds() {
    return isDailyMode() ? state.dailyBoosters : (state.boosters[state.domain] || []);
  }

  function setActiveBoosterIds(ids) {
    if (isDailyMode()) state.dailyBoosters = ids;
    else state.boosters[state.domain] = ids;
  }

  function updateLexiconStatus() {
    const merged = window.PromptEngine.getMergedDomain(state.domain);
    const shared = window.PromptEngine.getSharedCloudLexicon();
    const updated = shared?.updatedAt ? ` · 最近更新 ${shared.updatedAt}` : ' · 每 7 天自动增补';
    document.getElementById('lexiconStatus').textContent =
      `${merged.name} · ${merged.scenePacks.length} 组场景词库${updated}`;
  }

  function updateExtrasSummary() {
    const curReq = state.customReqByDomain[state.domain] || '';
    const count = getActiveBoosterIds().length + (curReq.trim() ? 1 : 0);
    document.getElementById('extrasSummary').textContent = count ? `已设 ${count} 项` : '未设置';
  }

  function getContextLevelDesc() {
    if (state.domain === 'marketing') {
      return {
        basic: '短平快成稿，适合随手发',
        standard: '结构自然、直接可发布',
        detailed: '补全场景对比与互动参考'
      }[state.level] || LEVELS[state.level].desc;
    }
    if (state.domain === 'story') {
      return {
        basic: '故事核 + 视角基调快写',
        standard: '5 段结构化小说指令',
        detailed: '7 段含分场提纲与意象呼应'
      }[state.level] || LEVELS[state.level].desc;
    }
    return LEVELS[state.level].desc;
  }

  function isInsCopyMode() {
    if (state.domain !== 'marketing') return false;
    const plat = isDailyMode() ? state.selectedDaily.channel : state.selected.marketing.platform;
    return plat === 'ins';
  }

  function getEffectiveLang() {
    const domain = window.PromptEngine.getMergedDomain(state.domain);
    if (!domain.supportsLang) return 'zh';
    if (state.domain === 'marketing' && !isInsCopyMode()) return 'zh';
    return state.lang;
  }

  function getPositiveAndNegative() {
    const lang = getEffectiveLang();
    const zhParts = state.sections.map(s => (s.zh || '').trim()).filter(Boolean);
    const enParts = state.sections.map(s => (s.en || '').trim()).filter(Boolean);
    const isMedia = state.domain === 'image' || state.domain === 'video';

    let positive = '';
    if (state.domain === 'marketing') {
      if (lang === 'zh') positive = zhParts.join('\n\n');
      else if (lang === 'en') positive = enParts.join('\n\n');
      else positive = `${zhParts.join('\n\n')}\n\n— — —\n\n${enParts.join('\n\n')}`;
    } else if (isMedia) {
      // Clean directly paste-ready prompts (no extra headings or section labels)
      if (lang === 'zh') positive = zhParts.join('');
      else if (lang === 'en') positive = enParts.join(' ');
      else positive = `${zhParts.join('')}\n\n${enParts.join(' ')}`;
    } else {
      positive = zhParts.join('\n\n');
    }

    let negRaw = '';
    if (state.extra) {
      if (lang === 'en' && state.extra.en) negRaw = state.extra.en;
      else negRaw = state.extra.zh || '';
    }
    return { positive: positive.trim(), negRaw: negRaw.trim(), lang, isMedia };
  }

  function composeFinalPrompt() {
    const domain = window.PromptEngine.getMergedDomain(state.domain);
    const { positive, negRaw, lang, isMedia } = getPositiveAndNegative();

    const showCombinedBar = isMedia && Boolean(state.extra);
    document.getElementById('mediaCopyModeBar').classList.toggle('hidden', !showCombinedBar);
    document.querySelectorAll('#mediaCopyModeSwitch button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mediaCopy === state.mediaCopyMode);
    });

    const headingMap = {
      image: '可直接生成的图像提示词',
      video: '可直接生成的视频提示词',
      marketing: '可直发成稿',
      story: '故事创作提示词'
    };
    document.getElementById('outputHeading').textContent = headingMap[state.domain] || '成品稿';

    let output = positive;
    if (showCombinedBar && state.mediaCopyMode === 'combined') {
      if (lang === 'both' && state.extra?.en) {
        const lines = positive.split('\n\n');
        const zhLine = lines[0] || '';
        const enLine = lines.slice(1).join(' ');
        const zhMerged = window.PromptEngine.mergePromptWithNegative({
          positiveText: zhLine,
          negativeText: state.extra.zh,
          domainKey: state.domain,
          isMj: false,
          lang: 'zh'
        });
        const enMerged = window.PromptEngine.mergePromptWithNegative({
          positiveText: enLine,
          negativeText: state.extra.en,
          domainKey: state.domain,
          isMj: state.isMj,
          lang: 'en'
        });
        output = `${zhMerged}\n\n${enMerged}`;
      } else {
        output = window.PromptEngine.mergePromptWithNegative({
          positiveText: positive,
          negativeText: negRaw,
          domainKey: state.domain,
          isMj: state.isMj,
          lang
        });
      }
    }

    document.getElementById('finalPromptOutput').value = output;
    document.getElementById('charCount').textContent = `${output.length} 字`;
    document.getElementById('activeLevelBadge').textContent = LEVELS[state.level].label;
    document.getElementById('levelHint').textContent = getContextLevelDesc();
    document.getElementById('detailCountHint').textContent = `${state.sections.length} 项`;

    const matchBadge = document.getElementById('matchedPackBadge');
    if (state.matchedPack) {
      matchBadge.classList.remove('hidden');
      matchBadge.textContent = `匹配：${state.matchedPack.label}`;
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
      document.getElementById('copyExtraBtn').textContent = isMedia ? '仅复制负面' : '复制此项';
    } else {
      extraBox.classList.add('hidden');
    }
  }

  function renderTabs() {
    document.querySelectorAll('#domainTabs .tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.domain === state.domain);
    });
    const showMode = state.domain === 'marketing';
    document.getElementById('copyModeRow').classList.toggle('hidden', !showMode);
    document.querySelectorAll('#copyModeSwitch button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.copyMode === state.copyMode);
    });

    // Context-aware CTA and custom requirement input sync
    document.getElementById('expandBtn').textContent = state.domain === 'marketing' ? '生成文案成稿' : '生成提示词';
    const isMedia = state.domain === 'image' || state.domain === 'video';
    document.getElementById('customReqLabel').textContent = isMedia
      ? '自定义要求（写“不要/避免……”会自动提取到负面词）'
      : '自定义补充要求（仅作用于当前分类）';
    document.getElementById('customReqInput').value = state.customReqByDomain[state.domain] || '';

    syncCustomPersonaVisibility();
  }

  function syncCustomPersonaVisibility() {
    const showPersonaInput = isDailyMode() && state.selectedDaily.persona === 'custom';
    document.getElementById('customPersonaRow').classList.toggle('hidden', !showPersonaInput);
  }

  function renderLevels() {
    document.querySelectorAll('#levelGrid .level-opt').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.level === state.level);
    });
  }

  function renderExamples() {
    const domain = window.PromptEngine.getMergedDomain(state.domain);
    const list = isDailyMode() ? domain.dailyExamples : domain.examples;
    const box = document.getElementById('exampleChips');
    const frag = document.createDocumentFragment();
    list.forEach(ex => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'example-pill';
      b.dataset.example = ex;
      b.textContent = ex.length > 12 ? ex.slice(0, 12) + '…' : ex;
      b.title = ex;
      frag.appendChild(b);
    });
    box.innerHTML = '';
    box.appendChild(frag);
  }

  function renderOptions() {
    const d = window.PromptEngine.getMergedDomain(state.domain);
    const optList = isDailyMode() ? d.dailyOptions : d.options;
    const selectedMap = isDailyMode() ? state.selectedDaily : state.selected[state.domain];
    const grid = document.getElementById('optionsGrid');
    const frag = document.createDocumentFragment();

    optList.forEach(opt => {
      const div = document.createElement('div');
      div.className = 'field';
      const label = document.createElement('label');
      label.textContent = opt.label;
      const sel = document.createElement('select');
      sel.dataset.optKey = opt.key;

      if (Array.isArray(opt.groups)) {
        opt.groups.forEach(g => {
          const og = document.createElement('optgroup');
          og.label = g.label;
          (g.values || []).forEach(v => {
            const o = document.createElement('option');
            o.value = v.id;
            o.textContent = v.zh;
            if (selectedMap[opt.key] === v.id) o.selected = true;
            og.appendChild(o);
          });
          sel.appendChild(og);
        });
      } else {
        (opt.values || []).forEach(v => {
          const o = document.createElement('option');
          o.value = v.id;
          o.textContent = v.zh;
          if (selectedMap[opt.key] === v.id) o.selected = true;
          sel.appendChild(o);
        });
      }

      div.appendChild(label);
      div.appendChild(sel);
      frag.appendChild(div);
    });

    grid.innerHTML = '';
    grid.appendChild(frag);

    const showLang = d.supportsLang && (state.domain !== 'marketing' || isInsCopyMode());
    document.getElementById('langSwitch').classList.toggle('hidden', !showLang);
    renderLangButtons();
    document.getElementById('domainTip').textContent = isDailyMode() ? d.dailyTip : d.tip;
    document.getElementById('ideaInput').placeholder = isDailyMode() ? d.dailyPlaceholder : d.placeholder;
    updateLexiconStatus();
    syncCustomPersonaVisibility();
  }

  function renderBoosters() {
    const d = window.PromptEngine.getMergedDomain(state.domain);
    const groups = isDailyMode() ? (d.dailyBoosterGroups || []) : [...(d.boosterGroups || [])];
    const items = isDailyMode() ? (d.dailyBoosters || []) : (d.boosters || []);
    const activeIds = getActiveBoosterIds();

    if (items.some(b => b.group === 'cloud') && !groups.some(g => g.id === 'cloud')) {
      groups.push({ id: 'cloud', label: '云端新增' });
    }

    const container = document.getElementById('boosterGroupsContainer');
    const frag = document.createDocumentFragment();

    groups.forEach(g => {
      const groupItems = items.filter(b => (b.group || groups[0]?.id) === g.id);
      if (!groupItems.length) return;
      const wrap = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'booster-group-label';
      title.textContent = g.label;
      const row = document.createElement('div');
      row.className = 'chips';

      groupItems.forEach(b => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isOn = activeIds.includes(b.id);
        btn.className = 'chip' + (isOn ? ' active' : '');
        btn.dataset.boosterId = b.id;
        btn.textContent = b.zh;
        row.appendChild(btn);
      });

      wrap.appendChild(title);
      wrap.appendChild(row);
      frag.appendChild(wrap);
    });

    container.innerHTML = '';
    container.appendChild(frag);
    updateExtrasSummary();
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
      const box = document.createElement('div');
      box.className = 'detail-item';
      const label = document.createElement('label');
      label.textContent = sec.title;
      const ta = document.createElement('textarea');
      ta.rows = state.level === 'basic' ? 2 : 3;
      ta.dataset.secIdx = String(idx);
      ta.dataset.secField = field;
      ta.value = sec[field] || sec.zh;
      box.appendChild(label);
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
    const idea = (document.getElementById('ideaInput').value || '').trim() || state.idea;
    if (!prompt || !idea) return;
    state.history = window.PromptStore.pushHistory({
      domain: state.domain,
      copyMode: state.copyMode,
      domainName: isDailyMode() ? '日常推文' : d.name,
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
    state.customReqByDomain[state.domain] = document.getElementById('customReqInput').value;
    state.customPersona = document.getElementById('customPersonaInput').value;

    const res = window.PromptEngine.expand({
      domainKey: state.domain,
      rawIdea: state.idea,
      level: state.level,
      selectedOptions: isDailyMode() ? state.selectedDaily : state.selected[state.domain],
      activeBoosterIds: getActiveBoosterIds(),
      customRequirement: state.customReqByDomain[state.domain],
      copyMode: state.copyMode,
      customPersona: state.customPersona
    });
    state.sections = res.sections;
    state.extra = res.extra;
    state.matchedPack = res.matchedPack;
    state.isMj = Boolean(res.isMj);
    renderDetailCards();
    composeFinalPrompt();
    updateExtrasSummary();
    document.getElementById('auditPanel').classList.add('hidden');
    if (saveToHistory) recordHistorySnapshot();
  }

  function renderAudit() {
    const text = document.getElementById('finalPromptOutput').value;
    const idea = document.getElementById('ideaInput').value;
    const selectedMap = isDailyMode() ? state.selectedDaily : state.selected[state.domain];
    const result = window.PromptAuditor.audit({
      text,
      idea,
      domainKey: state.domain,
      copyMode: state.copyMode,
      selectedOptions: selectedMap,
      targetId: selectedMap.target || '',
      ratioId: selectedMap.ratio || '3:4',
      lang: state.lang
    });
    state.lastAudit = result;

    document.getElementById('auditScore').textContent = `${result.score}`;
    document.getElementById('auditGrade').textContent = `通查结果：${result.grade}`;
    document.getElementById('autoFixAllBtn').classList.toggle('hidden', !result.fixCount);

    const list = document.getElementById('auditList');
    list.innerHTML = result.checks.map(c => `
      <li class="audit-item">
        <div class="audit-item-main">
          <span class="dot dot-${c.status}"></span>
          <div><strong>${escapeHtml(c.title)}</strong> · <span class="hint-text">${escapeHtml(c.detail)}</span></div>
        </div>
        ${c.fixId ? `<button type="button" class="audit-fix-btn" data-fix-id="${escapeHtml(c.fixId)}">${escapeHtml(c.fixLabel || '一键修改')}</button>` : ''}
      </li>
    `).join('');

    document.getElementById('auditPanel').classList.remove('hidden');
  }

  function applyAuditPatch(res) {
    const outputEl = document.getElementById('finalPromptOutput');
    if (res.level) {
      state.level = res.level;
      renderLevels();
      runExpansion(false);
    } else if (res.optionPatch) {
      const targetMap = isDailyMode() ? state.selectedDaily : state.selected[state.domain];
      Object.assign(targetMap, res.optionPatch);
      renderOptions();
      runExpansion(false);
    } else if (typeof res.text === 'string') {
      outputEl.value = res.text;
      document.getElementById('charCount').textContent = `${res.text.length} 字`;
    }
    renderAudit();
    if (res.message) showToast(res.message);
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
        ? '<p class="hint-text" style="text-align:center; padding:16px 0;">暂无收藏，生成满意的内容后点击「收藏」。</p>'
        : '<p class="hint-text" style="text-align:center; padding:16px 0;">暂无记录，点击「生成提示词」或「复制」会自动留存。</p>';
      return;
    }

    const frag = document.createDocumentFragment();
    items.forEach((item, idx) => {
      const el = document.createElement('div');
      el.className = 'lib-item';
      el.innerHTML = `
        <div class="block-head">
          <div class="output-meta">
            <span class="meta-tag">${escapeHtml(item.domainName || '')}</span>
            <span class="meta-tag">${escapeHtml(item.levelLabel || '标准')}</span>
            <strong style="font-size:13px;">${escapeHtml(item.idea)}</strong>
          </div>
          <div class="inline-actions">
            <button type="button" data-action="load" data-idx="${idx}" class="link-btn">载入</button>
            <button type="button" data-action="copy" data-idx="${idx}" class="link-btn">复制</button>
            ${state.activeLibTab === 'saved' ? `<button type="button" data-action="del" data-idx="${idx}" class="link-btn text-danger">删除</button>` : ''}
          </div>
        </div>
        <p class="lib-preview">${escapeHtml(item.prompt.slice(0, 180))}${item.prompt.length > 180 ? '…' : ''}</p>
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
    drawer.classList.remove('hidden');
    drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Theme setup (warm paper day / warm charcoal night)
  window.PromptStore.initTheme();
  function syncThemeSwitch() {
    const mode = window.PromptStore.isDarkTheme() ? 'dark' : 'light';
    document.querySelectorAll('#themeSwitch .theme-opt').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === mode);
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', mode === 'dark' ? '#0b1220' : '#f8fbff');
  }
  syncThemeSwitch();
  document.getElementById('themeSwitch').addEventListener('click', e => {
    const btn = e.target.closest('button[data-theme]');
    if (!btn) return;
    window.PromptStore.setTheme(btn.dataset.theme);
    syncThemeSwitch();
  });

  // Domain tabs
  document.getElementById('domainTabs').addEventListener('click', e => {
    const btn = e.target.closest('button[data-domain]');
    if (!btn) return;
    const next = btn.dataset.domain;
    if (next === state.domain) return;
    state.domain = next;
    const d = window.PROMPT_LEXICON.domains[next];
    state.idea = (next === 'marketing' && state.copyMode === 'daily') ? d.dailyExamples[0] : d.examples[0];
    document.getElementById('ideaInput').value = state.idea;
    renderTabs();
    renderExamples();
    renderOptions();
    renderBoosters();
    runExpansion(false);
  });

  // Copywriting sub-mode toggle (营销推广 / 日常推文)
  document.getElementById('copyModeSwitch').addEventListener('click', e => {
    const btn = e.target.closest('button[data-copy-mode]');
    if (!btn) return;
    const nextMode = btn.dataset.copyMode;
    if (nextMode === state.copyMode) return;
    state.copyMode = nextMode;
    const d = window.PROMPT_LEXICON.domains.marketing;
    state.idea = nextMode === 'daily' ? d.dailyExamples[0] : d.examples[0];
    document.getElementById('ideaInput').value = state.idea;
    renderTabs();
    renderExamples();
    renderOptions();
    renderBoosters();
    runExpansion(false);
  });

  // Levels
  document.getElementById('levelGrid').addEventListener('click', e => {
    const btn = e.target.closest('button[data-level]');
    if (!btn) return;
    state.level = btn.dataset.level;
    renderLevels();
    runExpansion(false);
  });

  // Examples
  document.getElementById('exampleChips').addEventListener('click', e => {
    const btn = e.target.closest('button[data-example]');
    if (!btn) return;
    state.idea = btn.dataset.example;
    document.getElementById('ideaInput').value = state.idea;
    runExpansion(true);
  });

  // Options
  document.getElementById('optionsGrid').addEventListener('change', e => {
    const sel = e.target.closest('select[data-opt-key]');
    if (!sel) return;
    if (isDailyMode()) {
      state.selectedDaily[sel.dataset.optKey] = sel.value;
      syncCustomPersonaVisibility();
    } else {
      state.selected[state.domain][sel.dataset.optKey] = sel.value;
    }
    const d = window.PromptEngine.getMergedDomain(state.domain);
    const showLang = d.supportsLang && (state.domain !== 'marketing' || isInsCopyMode());
    document.getElementById('langSwitch').classList.toggle('hidden', !showLang);
    runExpansion(false);
  });

  // Boosters
  document.getElementById('boosterGroupsContainer').addEventListener('click', e => {
    const btn = e.target.closest('button[data-booster-id]');
    if (!btn) return;
    const id = btn.dataset.boosterId;
    const cur = getActiveBoosterIds();
    setActiveBoosterIds(cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]);
    renderBoosters();
    runExpansion(false);
  });

  // Progressive disclosure toggles
  document.getElementById('toggleExtrasBtn').addEventListener('click', () => {
    state.extrasOpen = !state.extrasOpen;
    document.getElementById('extrasDrawer').classList.toggle('hidden', !state.extrasOpen);
    document.getElementById('extrasArrow').textContent = state.extrasOpen ? '收起' : '展开';
    document.getElementById('toggleExtrasBtn').setAttribute('aria-expanded', String(state.extrasOpen));
  });

  document.getElementById('toggleDetailsBtn').addEventListener('click', () => {
    state.detailsOpen = !state.detailsOpen;
    document.getElementById('detailCards').classList.toggle('hidden', !state.detailsOpen);
    document.getElementById('detailsArrow').textContent = state.detailsOpen ? '收起' : '展开';
    document.getElementById('toggleDetailsBtn').setAttribute('aria-expanded', String(state.detailsOpen));
  });

  // Language switch
  document.getElementById('langSwitch').addEventListener('click', e => {
    const btn = e.target.closest('button[data-lang]');
    if (!btn) return;
    state.lang = btn.dataset.lang;
    renderLangButtons();
    renderDetailCards();
    composeFinalPrompt();
  });

  // Live debounced updates
  let inputTimer;
  ['ideaInput', 'customReqInput', 'customPersonaInput'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      clearTimeout(inputTimer);
      inputTimer = setTimeout(() => runExpansion(false), 240);
    });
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

  document.getElementById('clearIdeaBtn').addEventListener('click', () => {
    const el = document.getElementById('ideaInput');
    el.value = '';
    el.focus();
  });

  document.getElementById('randomDiceBtn').addEventListener('click', () => {
    const d = window.PromptEngine.getMergedDomain(state.domain);
    const optList = isDailyMode() ? d.dailyOptions : d.options;
    const targetMap = isDailyMode() ? state.selectedDaily : state.selected[state.domain];
    optList.forEach(opt => {
      const vals = window.PromptEngine.getAllOptionValues(opt).filter(v => v.id !== 'custom');
      const pick = vals[Math.floor(Math.random() * vals.length)];
      if (pick) targetMap[opt.key] = pick.id;
    });
    renderOptions();
    runExpansion(false);
    showToast('已切换一组随机参数');
  });

  document.getElementById('expandBtn').addEventListener('click', () => {
    runExpansion(true);
    showToast('已生成并存入记录');
  });

  // Audit, per-issue auto-fix, apply-all & quick direction rewriters
  document.getElementById('auditBtn').addEventListener('click', renderAudit);
  document.getElementById('closeAuditBtn').addEventListener('click', () => {
    document.getElementById('auditPanel').classList.add('hidden');
  });
  document.getElementById('autoFixAllBtn').addEventListener('click', () => {
    const selectedMap = isDailyMode() ? state.selectedDaily : state.selected[state.domain];
    const res = window.PromptAuditor.applyAllFixes({
      text: document.getElementById('finalPromptOutput').value,
      domainKey: state.domain,
      targetId: selectedMap.target || '',
      ratioId: selectedMap.ratio || '3:4',
      lang: state.lang,
      auditResult: state.lastAudit
    });
    applyAuditPatch(res);
  });
  document.getElementById('auditList').addEventListener('click', e => {
    const btn = e.target.closest('button[data-fix-id]');
    if (!btn) return;
    const selectedMap = isDailyMode() ? state.selectedDaily : state.selected[state.domain];
    const res = window.PromptAuditor.applyFix(btn.dataset.fixId, {
      text: document.getElementById('finalPromptOutput').value,
      domainKey: state.domain,
      targetId: selectedMap.target || '',
      ratioId: selectedMap.ratio || '3:4',
      lang: state.lang,
      auditResult: state.lastAudit
    });
    applyAuditPatch(res);
  });
  document.getElementById('auditPanel').addEventListener('click', e => {
    const btn = e.target.closest('button[data-dir]');
    if (!btn) return;
    const dir = btn.dataset.dir;
    if (dir === 'de_ai') {
      const selectedMap = isDailyMode() ? state.selectedDaily : state.selected[state.domain];
      const cur = document.getElementById('finalPromptOutput').value;
      let res = window.PromptAuditor.applyFix('strip_cliches', { text: cur, domainKey: state.domain, targetId: selectedMap.target || '', lang: state.lang, auditResult: state.lastAudit });
      res = window.PromptAuditor.applyFix('soften_ad_words', { text: res.text, domainKey: state.domain, targetId: selectedMap.target || '', lang: state.lang, auditResult: state.lastAudit });
      if (state.domain === 'marketing' && !getActiveBoosterIds().includes('no_hype')) {
        setActiveBoosterIds([...getActiveBoosterIds(), 'no_hype']);
        renderBoosters();
      }
      applyAuditPatch({ text: res.text, message: '已自动清理空话并软化表述' });
    } else if (dir === 'more_detail') {
      state.level = 'detailed';
      renderLevels();
      runExpansion(false);
      renderAudit();
      showToast('已自动扩写为细写版并补全细节');
    } else if (dir === 'more_concise') {
      state.level = 'basic';
      renderLevels();
      runExpansion(false);
      renderAudit();
      showToast('已自动压短为精简版核心稿');
    }
  });

  document.getElementById('exportPromptBtn').addEventListener('click', () => {
    const content = document.getElementById('finalPromptOutput').value.trim();
    if (!content) return showToast('当前没有可导出的内容');
    const blob = new Blob([content + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-${state.domain}-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('已导出为文本文件');
  });

  document.getElementById('mediaCopyModeSwitch').addEventListener('click', e => {
    const btn = e.target.closest('button[data-media-copy]');
    if (!btn) return;
    state.mediaCopyMode = btn.dataset.mediaCopy;
    composeFinalPrompt();
    showToast(state.mediaCopyMode === 'combined' ? '已切换为合并输出（正+负）' : '已切换为分开输出（仅正面）');
  });

  document.getElementById('quickCopyCombinedBtn').addEventListener('click', () => {
    const { positive, negRaw, lang } = getPositiveAndNegative();
    if (!state.extra) return copyText(positive, '已复制正面提示词');
    let merged = '';
    if (lang === 'both' && state.extra.en) {
      const lines = positive.split('\n\n');
      const zhMerged = window.PromptEngine.mergePromptWithNegative({
        positiveText: lines[0] || '',
        negativeText: state.extra.zh,
        domainKey: state.domain,
        isMj: false,
        lang: 'zh'
      });
      const enMerged = window.PromptEngine.mergePromptWithNegative({
        positiveText: lines.slice(1).join(' '),
        negativeText: state.extra.en,
        domainKey: state.domain,
        isMj: state.isMj,
        lang: 'en'
      });
      merged = `${zhMerged}\n\n${enMerged}`;
    } else {
      merged = window.PromptEngine.mergePromptWithNegative({
        positiveText: positive,
        negativeText: negRaw,
        domainKey: state.domain,
        isMj: state.isMj,
        lang
      });
    }
    recordHistorySnapshot();
    copyText(merged, '已一次性复制正面+负面提示词');
  });

  // Mobile quick jump pill to output section
  const jumpBtn = document.getElementById('jumpOutputBtn');
  const outputSec = document.getElementById('outputSection');
  if (jumpBtn && outputSec) {
    jumpBtn.addEventListener('click', () => {
      outputSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    const updateJumpVisibility = () => {
      const rect = outputSec.getBoundingClientRect();
      const nearOutput = rect.top < window.innerHeight * 0.65;
      jumpBtn.classList.toggle('hidden-scroll', nearOutput);
    };
    window.addEventListener('scroll', updateJumpVisibility, { passive: true });
    updateJumpVisibility();
  }

  document.getElementById('copyPromptBtn').addEventListener('click', () => {
    recordHistorySnapshot();
    const isMedia = state.domain === 'image' || state.domain === 'video';
    const label = state.domain === 'marketing'
      ? '已复制成稿文案'
      : isMedia && state.mediaCopyMode === 'combined'
        ? '已复制正+负提示词'
        : isMedia
          ? '已复制正面提示词'
          : '已复制提示词';
    copyText(document.getElementById('finalPromptOutput').value, label);
  });
  document.getElementById('copyExtraBtn').addEventListener('click', () => {
    const isMedia = state.domain === 'image' || state.domain === 'video';
    copyText(document.getElementById('extraContent').textContent, isMedia ? '已复制负面排除词' : '已复制参考内容');
  });

  document.getElementById('savePromptBtn').addEventListener('click', () => {
    const d = window.PROMPT_LEXICON.domains[state.domain];
    const prompt = document.getElementById('finalPromptOutput').value.trim();
    const idea = (document.getElementById('ideaInput').value || '').trim() || state.idea;
    if (!prompt) return;
    state.saved.unshift({
      domain: state.domain,
      copyMode: state.copyMode,
      domainName: isDailyMode() ? '日常推文' : d.name,
      level: state.level,
      levelLabel: LEVELS[state.level].label,
      idea,
      prompt,
      createdAt: Date.now()
    });
    window.PromptStore.saveFavorites(state.saved);
    renderLibrary();
    showToast('已加入收藏');
  });

  // Library overlay modal
  document.getElementById('toggleSavedBtn').addEventListener('click', () => openLibrary('saved'));
  document.getElementById('toggleHistoryBtn').addEventListener('click', () => openLibrary('history'));
  const libraryDrawer = document.getElementById('libraryDrawer');
  document.getElementById('closeLibraryBtn').addEventListener('click', () => {
    libraryDrawer.classList.add('hidden');
  });
  libraryDrawer.addEventListener('click', e => {
    if (e.target === libraryDrawer) libraryDrawer.classList.add('hidden');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !libraryDrawer.classList.contains('hidden')) {
      libraryDrawer.classList.add('hidden');
    }
  });
  document.getElementById('libraryTabs').addEventListener('click', e => {
    const btn = e.target.closest('button[data-lib]');
    if (!btn) return;
    state.activeLibTab = btn.dataset.lib;
    renderLibrary();
  });
  document.getElementById('clearHistoryBtn').addEventListener('click', () => {
    state.history = window.PromptStore.clearHistory();
    renderLibrary();
    showToast('已清空记录');
  });
  document.getElementById('libraryList').addEventListener('click', e => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    const items = state.activeLibTab === 'saved' ? state.saved : state.history;
    const item = items[idx];
    if (!item) return;

    if (btn.dataset.action === 'copy') {
      copyText(item.prompt, '已复制');
    } else if (btn.dataset.action === 'del' && state.activeLibTab === 'saved') {
      state.saved.splice(idx, 1);
      window.PromptStore.saveFavorites(state.saved);
      renderLibrary();
      showToast('已删除');
    } else if (btn.dataset.action === 'load') {
      if (item.domain && window.PROMPT_LEXICON.domains[item.domain]) state.domain = item.domain;
      if (item.copyMode) state.copyMode = item.copyMode;
      if (item.level && LEVELS[item.level]) state.level = item.level;
      state.idea = item.idea || '';
      document.getElementById('ideaInput').value = state.idea;
      renderTabs();
      renderLevels();
      renderExamples();
      renderOptions();
      renderBoosters();
      runExpansion(false);
      // Preserve any manual fine-tuned edits from the saved snapshot!
      if (item.prompt) {
        document.getElementById('finalPromptOutput').value = item.prompt;
        document.getElementById('charCount').textContent = `${item.prompt.length} 字`;
      }
      libraryDrawer.classList.add('hidden');
      document.getElementById('outputSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast('已载入保存的成品稿');
    }
  });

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
  renderLibrary();
  runExpansion(false);

  window.PromptEngine.loadSharedCloudLexicon().then(() => {
    renderBoosters();
    updateLexiconStatus();
    runExpansion(false);
  });
})();
