// 提示词结构化扩写引擎：负责词库合并、语义匹配与三档（基础/完整/深度）动态编译
window.PromptEngine = (function () {
  const CUSTOM_LEXICON_KEY = 'prompt_studio_custom_lexicon_v1';
  let sharedCloudLexicon = {
    video: { scenePacks: [], boosters: [] },
    image: { scenePacks: [], boosters: [] },
    marketing: { scenePacks: [], boosters: [] },
    story: { scenePacks: [], boosters: [] }
  };

  function sanitizeCloudDomain(raw) {
    if (!raw || typeof raw !== 'object') return { scenePacks: [], boosters: [] };
    const scenePacks = Array.isArray(raw.scenePacks)
      ? raw.scenePacks.filter(p => p && typeof p.label === 'string' && p.label.trim()).map(p => ({
          id: typeof p.id === 'string' ? p.id.slice(0, 64) : ('cloud_' + Math.random().toString(36).slice(2, 8)),
          label: String(p.label).trim().slice(0, 40),
          keywords: Array.isArray(p.keywords) ? p.keywords.filter(k => typeof k === 'string' && k.trim()).slice(0, 20) : [String(p.label).trim()],
          subjectZh: typeof p.subjectZh === 'string' ? p.subjectZh : '',
          subjectEn: typeof p.subjectEn === 'string' ? p.subjectEn : '',
          envZh: typeof p.envZh === 'string' ? p.envZh : '',
          envEn: typeof p.envEn === 'string' ? p.envEn : '',
          beatsZh: typeof p.beatsZh === 'string' ? p.beatsZh : '',
          beatsEn: typeof p.beatsEn === 'string' ? p.beatsEn : '',
          microZh: typeof p.microZh === 'string' ? p.microZh : '',
          microEn: typeof p.microEn === 'string' ? p.microEn : '',
          extraZh: typeof p.extraZh === 'string' ? p.extraZh : '',
          extraEn: typeof p.extraEn === 'string' ? p.extraEn : ''
        }))
      : [];
    const boosters = Array.isArray(raw.boosters)
      ? raw.boosters.filter(b => b && typeof b.id === 'string' && typeof b.zh === 'string' && b.zh.trim()).map(b => ({
          id: String(b.id).slice(0, 48),
          zh: String(b.zh).trim().slice(0, 32),
          en: typeof b.en === 'string' && b.en.trim() ? b.en.trim().slice(0, 80) : String(b.zh).trim().slice(0, 32)
        }))
      : [];
    return { scenePacks, boosters };
  }

  async function loadSharedCloudLexicon() {
    try {
      const resp = await fetch(`./data/custom-lexicon.json?t=${Date.now()}`, { cache: 'no-cache' });
      if (resp.ok) {
        const data = await resp.json();
        if (data && typeof data === 'object') {
          sharedCloudLexicon = {
            updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
            version: typeof data.version === 'string' ? data.version : '',
            video: sanitizeCloudDomain(data.video),
            image: sanitizeCloudDomain(data.image),
            marketing: sanitizeCloudDomain(data.marketing),
            story: sanitizeCloudDomain(data.story)
          };
        }
      }
    } catch (_) {}
    return sharedCloudLexicon;
  }

  function getSharedCloudLexicon() {
    return sharedCloudLexicon;
  }

  let cachedCustomLexicon = null;

  function loadCustomLexicon() {
    if (cachedCustomLexicon) return cachedCustomLexicon;
    try {
      const raw = localStorage.getItem(CUSTOM_LEXICON_KEY);
      if (raw) {
        cachedCustomLexicon = JSON.parse(raw);
        return cachedCustomLexicon;
      }
    } catch (_) {}
    cachedCustomLexicon = { video: { scenePacks: [], boosters: [] }, image: { scenePacks: [], boosters: [] }, marketing: { scenePacks: [], boosters: [] }, story: { scenePacks: [], boosters: [] } };
    return cachedCustomLexicon;
  }

  function saveCustomLexicon(custom) {
    cachedCustomLexicon = custom;
    try { localStorage.setItem(CUSTOM_LEXICON_KEY, JSON.stringify(custom)); } catch (_) {}
  }

  function getMergedDomain(domainKey) {
    const base = window.PROMPT_LEXICON.domains[domainKey];
    const shared = sharedCloudLexicon[domainKey] || { scenePacks: [], boosters: [] };
    const custom = loadCustomLexicon()[domainKey] || { scenePacks: [], boosters: [] };
    const seenBoosterIds = new Set();
    const boosters = [...base.boosters, ...(shared.boosters || []), ...(custom.boosters || [])].filter(b => {
      if (!b || !b.id || seenBoosterIds.has(b.id)) return false;
      seenBoosterIds.add(b.id);
      return true;
    });
    return {
      ...base,
      boosters,
      scenePacks: [...(custom.scenePacks || []), ...(shared.scenePacks || []), ...base.scenePacks]
    };
  }

  function addCustomEntries(domainKey, { scenePack, boosters }) {
    const custom = loadCustomLexicon();
    if (!custom[domainKey]) custom[domainKey] = { scenePacks: [], boosters: [] };

    if (scenePack && scenePack.label) {
      const cleanPack = {
        ...scenePack,
        id: scenePack.id || ('custom_' + Date.now()),
        isCustom: true,
        keywords: Array.isArray(scenePack.keywords) ? scenePack.keywords : [scenePack.label]
      };
      custom[domainKey].scenePacks = [
        cleanPack,
        ...custom[domainKey].scenePacks.filter(p => p.id !== cleanPack.id)
      ];
    }

    if (Array.isArray(boosters) && boosters.length) {
      const existingIds = new Set(custom[domainKey].boosters.map(b => b.id));
      boosters.forEach((b, i) => {
        if (!b || !b.zh) return;
        const id = b.id || (`cb_${Date.now()}_${i}`);
        if (!existingIds.has(id)) {
          custom[domainKey].boosters.push({ id, zh: b.zh, en: b.en || b.zh, isCustom: true });
          existingIds.add(id);
        }
      });
    }

    saveCustomLexicon(custom);
    return custom;
  }

  function deleteCustomPack(domainKey, packId) {
    const custom = loadCustomLexicon();
    if (custom[domainKey]) {
      custom[domainKey].scenePacks = (custom[domainKey].scenePacks || []).filter(p => p.id !== packId);
      saveCustomLexicon(custom);
    }
    return custom;
  }

  function deleteCustomBooster(domainKey, boosterId) {
    const custom = loadCustomLexicon();
    if (custom[domainKey]) {
      custom[domainKey].boosters = (custom[domainKey].boosters || []).filter(b => b.id !== boosterId);
      saveCustomLexicon(custom);
    }
    return custom;
  }

  // Extract inline negative hints ("不要…/避免…/禁止…") and merge with explicit constraint field
  function parseConstraints(rawIdea, userConstraints) {
    const inlineExcludes = [];
    const text = String(rawIdea || '');
    const regex = /(?:不要|避免|禁止|不含|排除|别出现)\s*([^，,。；;！!]{1,18})/g;
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (match[1] && match[1].trim()) inlineExcludes.push(match[1].trim());
    }
    const explicit = String(userConstraints || '')
      .split(/[，,；;、\n]+/)
      .map(s => s.trim())
      .filter(Boolean);
    const merged = Array.from(new Set([...explicit, ...inlineExcludes]));
    return merged;
  }

  // Lightweight rule-based conflict checker (warns without removing user intent)
  function checkConflicts({ domainKey, rawIdea, selectedOptions, activeBoosterIds, constraints }) {
    const warnings = [];
    const idea = String(rawIdea || '').toLowerCase();
    const opts = selectedOptions || {};
    const boosters = activeBoosterIds || [];

    if (domainKey === 'video') {
      const hasNight = /深夜|夜晚|黑夜|午夜|雨夜|夜间|夜色|night|midnight/.test(idea);
      const hasDay = /白天|正午|午后|阳光明媚|烈日|清晨|日出|noon|morning|daytime/.test(idea);
      const hasStatic = /静止|定格|一动不动|静态|静物|still|static/.test(idea);
      const hasOverhead = /俯拍|航拍|鸟瞰|上帝视角|top-down|aerial|overhead/.test(idea);
      const hasLowAngle = /仰拍|贴地|低角度|低机位|low-angle|low angle/.test(idea);
      const hasCloseup = /特写|微距|close-up|closeup|macro/.test(idea);
      const hasBW = /黑白|单色|black and white|monochrome/.test(idea);

      if (hasNight && (opts.lighting === 'golden' || opts.lighting === 'morning')) {
        warnings.push({
          level: 'warn',
          message: '时间光影可能冲突：描述里有「夜晚/深夜」，但光影选了「暖阳/清晨」。',
          suggestion: '建议改选「雨夜冷暖霓虹反射」或「微暗室内戏剧侧光」。'
        });
      }
      if (hasDay && opts.lighting === 'rainy') {
        warnings.push({
          level: 'warn',
          message: '时间光影可能冲突：描述偏「白天/清晨」，但光影选了「雨夜」。',
          suggestion: '如果确实想表现白天雨景，可改选「阴天柔散电影冷调」。'
        });
      }
      if (hasOverhead && opts.camera === 'low_track') {
        warnings.push({
          level: 'warn',
          message: '机位视角可能冲突：描述写了「俯拍/航拍」，但镜头选了「贴地低角度」。',
          suggestion: '建议统一改为「航拍俯冲拉远」或删除其中一个视角词。'
        });
      }
      if (hasLowAngle && opts.camera === 'drone') {
        warnings.push({
          level: 'warn',
          message: '机位视角可能冲突：描述写了「低角度/仰拍」，但镜头选了「航拍俯冲」。',
          suggestion: '建议改为「贴地低角度跟随推进」保持画面一致。'
        });
      }
      if (hasCloseup && opts.camera === 'drone') {
        warnings.push({
          level: 'info',
          message: '景别跨度较大：「特写/微距」搭配「航拍拉远」容易导致 AI 镜头切换混乱。',
          suggestion: '更推荐「120fps 高速慢动作特写」或「平滑环绕推拉」。'
        });
      }
      if (hasStatic && (opts.camera === 'one_take' || opts.camera === 'drone')) {
        warnings.push({
          level: 'info',
          message: '动静节奏提示：主体偏向「静止/定格」，搭配大幅度穿梭运镜可能削弱宁静感。',
          suggestion: '可考虑改用「平滑环绕推拉」或「微距特写」。'
        });
      }
      if (hasBW && opts.lighting === 'rainy') {
        warnings.push({
          level: 'info',
          message: '色彩风格提示：描述要求「黑白/单色」，但光影包含「冷暖霓虹」。',
          suggestion: '可改为「微暗室内戏剧侧光」更能突出黑白质感。'
        });
      }
    }

    if (domainKey === 'image') {
      const hasMinimal = /极简|留白|干净背景|minimal/.test(idea);
      const hasComplex = /拥挤|密密麻麻|热闹街市|海量元素|crowded/.test(idea);
      const hasCloseup = /特写|微距|肖像头像|close-up|macro/.test(idea);
      const hasOverhead = /俯拍|平拍|平铺|flat lay|top-down/.test(idea);
      const hasLowAngle = /仰拍|低角度|low angle/.test(idea);
      if (hasMinimal && hasComplex) {
        warnings.push({
          level: 'warn',
          message: '画面密度冲突：同时提到「极简/留白」和「拥挤/复杂元素」。',
          suggestion: '建议明确主次，保留其中一个方向。'
        });
      }
      if (hasCloseup && opts.composition === 'wide') {
        warnings.push({
          level: 'warn',
          message: '构图冲突：描述要求「特写/微距」，但构图选了「宏大全景」。',
          suggestion: '建议改选「特写微距 / 浅景深」或「三分法构图」。'
        });
      }
      if (hasOverhead && opts.composition === 'low') {
        warnings.push({
          level: 'warn',
          message: '视角冲突：描述要求「俯拍/平铺」，但构图选了「低角度仰拍」。',
          suggestion: '建议将构图切换为「上帝俯拍」或「居中对称」。'
        });
      }
      if (hasLowAngle && opts.composition === 'top') {
        warnings.push({
          level: 'warn',
          message: '视角冲突：描述要求「仰拍/低角度」，但构图选了「俯拍视角」。',
          suggestion: '请保留一种主导机位。'
        });
      }
      if (boosters.includes('text_safe') && /海报|封面|大字标题|logo/i.test(idea)) {
        warnings.push({
          level: 'info',
          message: '文字约束提示：你的描述需要文字/海报元素，建议确认「避免乱码文字」不会影响目标排版。'
        });
      }
    }

    if (constraints && constraints.length) {
      const lowerIdea = idea;
      constraints.forEach(c => {
        const clean = c.toLowerCase();
        if (clean.length >= 2 && lowerIdea.includes(clean) && !/不要|避免|禁止|不含/.test(lowerIdea.slice(Math.max(0, lowerIdea.indexOf(clean) - 3), lowerIdea.indexOf(clean)))) {
          warnings.push({
            level: 'info',
            message: `已添加约束「不要出现：${c}」，请注意原始描述中也提到了相近词。`
          });
        }
      });
    }

    return warnings;
  }

  // Real rule-based prompt quality scorer (replaces hardcoded level percentages)
  function evaluateQuality({ domainKey, rawIdea, level, sections, extra, matchedPack, conflicts, constraints }) {
    const idea = String(rawIdea || '').trim();
    const combinedText = (sections || []).map(s => `${s.zh || ''} ${s.en || ''}`).join(' ').trim();
    const nonEmptyCount = (sections || []).filter(s => (s.zh || s.en || '').trim().length > 8).length;

    // 1. Intent preservation (0-25)
    let intent = 18;
    if (idea.length >= 4) {
      const tokens = idea.replace(/[，。！？、；：“”‘’（）()\s]+/g, ' ').split(' ').filter(t => t.length >= 2);
      const shortMatch = combinedText.includes(idea.slice(0, Math.min(idea.length, 6)));
      const tokenHits = tokens.filter(t => combinedText.includes(t)).length;
      if (shortMatch || (tokens.length && tokenHits / tokens.length >= 0.6)) intent = 25;
      else if (tokenHits > 0) intent = 21;
      else intent = 16;
    } else {
      intent = 14;
    }

    // 2. Completeness (0-25)
    const targetSections = level === 'basic' ? 2 : level === 'standard' ? 4 : 6;
    const completeness = Math.min(25, Math.round((nonEmptyCount / targetSections) * 20) + (matchedPack ? 5 : 2));

    // 3. Consistency (0-20)
    const warnCount = (conflicts || []).filter(c => c.level === 'warn').length;
    const infoCount = (conflicts || []).filter(c => c.level === 'info').length;
    const consistency = Math.max(6, 20 - warnCount * 6 - infoCount * 2);

    // 4. Clarity & richness (0-15)
    const len = combinedText.length;
    let clarity = 9;
    if (level === 'basic') clarity = len >= 60 && len <= 420 ? 15 : 12;
    else if (level === 'standard') clarity = len >= 180 ? 15 : 12;
    else clarity = len >= 320 ? 15 : 12;

    // 5. Platform readiness / constraints (0-15)
    let readiness = 9;
    if (extra && extra.zh) readiness += 4;
    if (constraints && constraints.length) readiness += 2;
    if (domainKey === 'video' || domainKey === 'image') {
      if (/EN:|35mm|ratio|--ar|fps|4K|HD|模型|适配/.test(combinedText)) readiness = Math.min(15, readiness + 2);
    }
    readiness = Math.min(15, readiness);

    const score = Math.max(0, Math.min(100, intent + completeness + consistency + clarity + readiness));
    const tips = [];
    if (idea.length < 6) tips.push('输入更具体的主体、动作或场景词，意图保留度会更高。');
    if (!matchedPack) tips.push('当前未命中细分场景库，可尝试补充核心题材词或使用「分项微调」。');
    if (warnCount > 0) tips.push(`检测到 ${warnCount} 处参数冲突，查看上方提示微调即可。`);
    if (!extra && level !== 'basic') tips.push('建议补充「负面约束 / 排除词」减少 AI 自由发挥出错。');
    if (!tips.length) tips.push('结构完整且逻辑一致，可以直接复制使用。');

    return {
      score,
      dimensions: [
        { key: 'intent', label: '意图保留', value: intent, max: 25 },
        { key: 'completeness', label: '结构完整', value: completeness, max: 25 },
        { key: 'consistency', label: '逻辑一致', value: consistency, max: 20 },
        { key: 'clarity', label: '细节清晰', value: clarity, max: 15 },
        { key: 'readiness', label: '平台适配', value: readiness, max: 15 }
      ],
      tips
    };
  }

  // Score-based matcher: picks the best scenePack (custom packs get slight priority boost)
  function matchScenePack(domain, idea) {
    const lower = (idea || '').toLowerCase();
    let best = null;
    let bestScore = 0;

    for (const pack of domain.scenePacks) {
      if (pack.requireAllGroups) {
        const allMet = pack.requireAllGroups.every(group =>
          group.some(kw => lower.includes(kw.toLowerCase()))
        );
        if (!allMet) continue;
      }
      let score = 0;
      (pack.keywords || []).forEach(kw => {
        if (kw && lower.includes(kw.toLowerCase())) score += 2;
      });
      if (score > 0 && pack.isCustom) score += 1.5;
      if (score > bestScore) {
        bestScore = score;
        best = pack;
      }
    }
    return best;
  }

  function expand({ domainKey, rawIdea, level, selectedOptions, activeBoosterIds, userConstraints }) {
    const domain = getMergedDomain(domainKey);
    const idea = (rawIdea || '').trim() || domain.examples[0];
    const matched = matchScenePack(domain, idea);
    const constraints = parseConstraints(idea, userConstraints);
    const conflicts = checkConflicts({ domainKey, rawIdea: idea, selectedOptions, activeBoosterIds, constraints });

    const finish = (payload) => {
      let extra = payload.extra;
      if (constraints.length) {
        const cZh = `避免/排除：${constraints.join('、')}`;
        const cEn = `Avoid: ${constraints.join(', ')}`;
        if (extra) {
          extra = {
            ...extra,
            zh: `${extra.zh}；${cZh}`,
            en: extra.en ? `${extra.en}, ${cEn}` : cEn
          };
        } else {
          extra = { label: '🚫 排除约束（Negative / Guardrails）', zh: cZh, en: cEn };
        }
      }
      const quality = evaluateQuality({
        domainKey,
        rawIdea: idea,
        level,
        sections: payload.sections,
        extra,
        matchedPack: payload.matchedPack,
        conflicts,
        constraints
      });
      return { ...payload, extra, constraints, conflicts, quality };
    };

    const getOpt = (key) => {
      const opt = domain.options.find(o => o.key === key);
      return opt.values.find(v => v.id === selectedOptions[key]) || opt.values[0];
    };

    const boosters = domain.boosters.filter(b => (activeBoosterIds || []).includes(b.id));
    const boosterZh = boosters.length ? boosters.map(b => b.zh).join('、') : '';
    const boosterEn = boosters.length ? boosters.map(b => b.en || b.zh).join(', ') : '';

    if (domainKey === 'video') {
      const target = getOpt('target');
      const style = getOpt('style');
      const camera = getOpt('camera');
      const lighting = getOpt('lighting');

      if (level === 'basic') {
        const coreZh = matched
          ? `核心画面（${idea}）：${matched.subjectZh.split('；')[0]}。`
          : `核心画面：${idea}，主体动作连贯自然，轮廓与动态清晰突出。`;
        const coreEn = matched?.subjectEn
          ? `${idea} — ${matched.subjectEn.split(';')[0]}.`
          : `Core action: "${idea}", clear focal subject with smooth continuous movement.`;
        return finish({
          matchedPack: matched,
          sections: [
            { key: 'core', title: '🐾 核心主体与动作', zh: coreZh, en: coreEn },
            { key: 'look', title: '🎥 风格与镜头光线', zh: `风格与镜头：${style.zh}，${camera.zh}，${lighting.zh}，高清稳定画质。`, en: `Look & camera: ${style.en}, ${camera.en}, ${lighting.en}, crisp stable HD video.` }
          ],
          extra: null
        });
      }

      const subjectZh = matched?.subjectZh || `核心画面聚焦「${idea}」，清晰呈现动作启动前的细微铺垫、核心动作爆发力与自然物理惯性，避免生硬平移。`;
      const subjectEn = matched?.subjectEn || `Centered on "${idea}", depicting rich subject textures, expressive motion, and organic physical follow-through.`;
      const envZh = `${matched?.envZh || `前景、中景、背景层次分明的三维空间：前景适度虚化增强纵深，中景承载「${idea}」核心舞台。`}光影采用${lighting.zh}。`;
      const envEn = `${matched?.envEn || `Three-layered cinematic space staging "${idea}" with blurred foreground depth.`} Illuminated by ${lighting.en}.`;
      const beatsZh = matched?.beatsZh || `分镜节奏：采用${camera.zh}；前段交代环境与主体状态，中段紧跟核心动作推进至高潮，尾段微慢定格收尾。`;
      const beatsEn = matched?.beatsEn || `Pacing: shot with ${camera.en}; opening sets mood, middle tracks peak beat, closing settles cleanly.`;
      const techZh = `风格与画质参数：${style.zh}，适配${target.zh}${boosterZh ? `，强化${boosterZh}` : ''}，4K 电影质感。`;
      const techEn = `Style & grade: ${style.en}, ${target.en}${boosterEn ? `, ${boosterEn}` : ''}, 4K cinema grade.`;
      const extra = {
        label: '🔊 音效与配乐建议',
        zh: matched?.extraZh || `原生音效建议：贴合「${idea}」的真实环境底噪、同步动作拟音（Foley）与克制的电影氛围配乐。`,
        en: matched?.extraEn || `Audio cues: natural ambience matching "${idea}", synced motion foley, subtle cinematic score.`
      };

      if (level === 'standard') {
        return finish({
          matchedPack: matched,
          sections: [
            { key: 'subject', title: '🐾 主体与动态细节', zh: subjectZh, en: subjectEn },
            { key: 'env', title: '🌅 场景与光影氛围', zh: envZh, en: envEn },
            { key: 'beats', title: '🎞️ 运镜与分镜节奏', zh: beatsZh, en: beatsEn },
            { key: 'tech', title: '🎥 风格与画质参数', zh: techZh, en: techEn }
          ],
          extra
        });
      }

      const microZh = matched?.microZh || `微观质感与物理细节：强化「${idea}」中毛发、织物、水面或空气粒子的真实物理交互与次表面散射，光线随主体移动产生实时反射与阴影变化。`;
      const microEn = matched?.microEn || `Micro-details & physics: authentic secondary motion on hair, fabric, particles, and dynamic contact shadows for "${idea}".`;
      const directorZh = '导演级光学与一致性约束：35mm 等效定焦镜头，f/2.0 电影浅景深，180度快门自然运动模糊；严格锁定主体外观、比例与环境道具跨帧一致，无闪烁、无穿模变形。';
      const directorEn = 'Director optics & continuity lock: 35mm prime lens, f/2.0 shallow depth of field, 180-degree shutter motion blur; strict temporal coherence, zero flickering or anatomical distortion.';

      return finish({
        matchedPack: matched,
        sections: [
          { key: 'subject', title: '🐾 主体与动态细节', zh: subjectZh, en: subjectEn },
          { key: 'micro', title: '🔬 微观质感与物理惯性', zh: microZh, en: microEn },
          { key: 'env', title: '🌅 前中后景与光影氛围', zh: envZh, en: envEn },
          { key: 'beats', title: '🎞️ 逐秒分镜时间轴', zh: beatsZh, en: beatsEn },
          { key: 'tech', title: '🎥 风格与画质参数', zh: techZh, en: techEn },
          { key: 'director', title: '🎬 镜头光学与防畸变约束', zh: directorZh, en: directorEn }
        ],
        extra
      });
    }

    if (domainKey === 'image') {
      const target = getOpt('target');
      const style = getOpt('style');
      const comp = getOpt('composition');
      const ratio = getOpt('ratio');

      if (level === 'basic') {
        return finish({
          matchedPack: matched,
          sections: [
            { key: 'core', title: '✨ 主体画面', zh: `主体画面：${idea}，焦点清晰、细节丰富。`, en: `Subject: "${idea}", crisp focus and clean visual hierarchy.` },
            { key: 'look', title: '🎨 风格与构图', zh: `风格构图：${style.zh}，${comp.zh}，画幅 ${ratio.zh}。`, en: `${style.en}, ${comp.en} ${target.en} ${ratio.en}`.replace(/\s+/g, ' ').trim() }
          ],
          extra: null
        });
      }

      const subjectZh = matched?.subjectZh || `画面核心主体为「${idea}」，重点刻画主体的清晰轮廓、真实表面肌理与生动神态细节，视觉中心一眼聚焦。`;
      const subjectEn = matched?.subjectEn || `Hero subject: "${idea}", showcasing intricate surface textures, expressive details, and unmistakable focal clarity.`;
      const compZh = `构图与景别：采用${comp.zh}，${matched?.beatsZh || '前景适度虚化增加纵深，背景干净不抢主体'}，画幅比例 ${ratio.zh}。`;
      const compEn = `Composition: ${comp.en}, ${matched?.beatsEn || 'balanced foreground depth and clean subject separation'}.`;
      const lightZh = `光影与氛围：${matched?.envZh || '明暗过渡自然通透，高光不过曝、暗部保留层次'}${boosterZh ? `，并融入${boosterZh}` : ''}。`;
      const lightEn = `Lighting & mood: ${matched?.envEn || 'nuanced tonal roll-off, cohesive cinematic color grading'}${boosterEn ? `, ${boosterEn}` : ''}.`;
      const styleZh = `艺术风格与画质：${style.zh}（${target.zh}），超高解析度与精致工艺质感。`;
      const styleEn = `Style & finish: ${style.en}, ultra-sharp focus, gallery-grade finish ${target.en} ${ratio.en}`.replace(/\s+/g, ' ').trim();
      const extra = {
        label: '🚫 负面提示词（Negative Prompt）',
        zh: matched?.extraZh || '模糊、低分辨率、畸形肢体、多余手指或爪子、面部崩坏、过曝死白、杂乱文字水印、廉价塑料感、构图残缺',
        en: matched?.extraEn || 'blurry, lowres, deformed anatomy, extra limbs or paws, distorted face, blown highlights, watermark, garbled text, cheap plastic look, awkward crop'
      };

      if (level === 'standard') {
        return finish({
          matchedPack: matched,
          sections: [
            { key: 'subject', title: '✨ 主体与细节刻画', zh: subjectZh, en: subjectEn },
            { key: 'comp', title: '📐 构图与景别参数', zh: compZh, en: compEn },
            { key: 'light', title: '💡 光影与氛围加料', zh: lightZh, en: lightEn },
            { key: 'style', title: '🎨 风格与出图参数', zh: styleZh, en: styleEn }
          ],
          extra
        });
      }

      const spaceZh = '空间前中后景层次：前景布置虚化的环境元素引导视线，中景锐利聚焦核心主体与互动细节，远景保留柔和空气透视与柔焦光斑。';
      const spaceEn = 'Spatial layering: softly blurred foreground framing leading the eye, tack-sharp midground hero subject, atmospheric background depth.';
      const colorZh = `色彩与材质工艺：${matched?.microZh || '遵循 60-30-10 电影级配色比例，真实还原毛发、皮肤、木纹、金属或织物的微观反光与粗糙度。'}`;
      const colorEn = `Color & material fidelity: ${matched?.microEn || 'balanced 60-30-10 color harmony, physically accurate micro-roughness and natural surface textures.'}`;

      return finish({
        matchedPack: matched,
        sections: [
          { key: 'subject', title: '✨ 主体与细节刻画', zh: subjectZh, en: subjectEn },
          { key: 'space', title: '🏔️ 前中后景空间层次', zh: spaceZh, en: spaceEn },
          { key: 'comp', title: '📐 构图与景别参数', zh: compZh, en: compEn },
          { key: 'light', title: '💡 光影与氛围加料', zh: lightZh, en: lightEn },
          { key: 'color', title: '🎨 色彩体系与材质工艺', zh: colorZh, en: colorEn },
          { key: 'style', title: '📷 风格与模型参数', zh: styleZh, en: styleEn }
        ],
        extra
      });
    }

    if (domainKey === 'marketing') {
      const platform = getOpt('platform');
      const audience = getOpt('audience');
      const goal = getOpt('goal');
      const tone = getOpt('tone');

      if (level === 'basic') {
        return finish({
          matchedPack: matched,
          sections: [
            { key: 'task', title: '🎯 核心写作任务', zh: `请帮我写一篇用于「${platform.zh}」的推广文案，主题是：${idea}。目标人群是${audience.zh}，核心目标是${goal.zh}。` },
            { key: 'style', title: '✍️ 风格与输出要求', zh: `语气保持「${tone.zh}」，给出 3 个吸睛标题、1 篇精炼正文（含明确 CTA）和 4 个精准标签。` }
          ],
          extra: null
        });
      }

      const roleZh = `请你担任拥有 10 年操盘经验的资深增长总监与「${platform.zh}」爆款内容专家，深谙平台推荐算法与用户消费心理。`;
      const contextZh = `推广对象与想法：${idea}。\n目标受众：${audience.zh}；核心目标：${goal.zh}。\n行业洞察：${matched?.envZh || '请先拆解该人群的 3 个真实生活痛点。'}\n卖点表达：${matched?.subjectZh || '将产品特点翻译成用户一秒听懂的具体生活好处（USP）。'}`;
      const structureZh = `请按以下结构输出可直接落地的方案：\n1）开篇钩子：给出 3 个不同角度的吸睛开头（痛点型 / 反常识型 / 真实体验型）；\n2）主体框架：${matched?.beatsZh || '痛点共鸣 → 核心卖点具象化拆解 → 真实使用场景与信任背书 → 低门槛行动号召（CTA）'}；\n3）配套 4-6 个高精准平台搜索标签。`;
      const guardrailsZh = `表达调性：保持「${tone.zh}」。严禁空泛套话和堆砌形容词（如“极致体验”“重磅来袭”），多用短句、具体数字和画面感动词。${boosterZh ? `\n额外必含模块：${boosterZh}。` : ''}`;
      const extra = {
        label: '💬 生成初稿后的进阶追问话术',
        zh: matched?.extraZh || '“请把第 2 版改得更像真实素人口吻，删掉像广告的句子，并把结尾引导互动的话术写得更自然。”'
      };

      if (level === 'standard') {
        return finish({
          matchedPack: matched,
          sections: [
            { key: 'role', title: '👤 角色定位（Role）', zh: roleZh },
            { key: 'context', title: '🎯 受众痛点与卖点', zh: contextZh },
            { key: 'structure', title: '🧩 爆款结构与 CTA', zh: structureZh },
            { key: 'guardrails', title: '🛡️ 调性约束与加料', zh: guardrailsZh }
          ],
          extra
        });
      }

      const funnelZh = `转化漏斗与信任背书：${matched?.microZh || '补充“首屏停留 → 中段种草 → 评论区互动 → 下单转化”的完整路径，附 3 条评论区神评/置顶引导话术与 2 个降低决策门槛的福利钩子。'}`;
      const executionZh = '落地执行与复盘清单：附带视觉封面/配图拍摄建议（构图、大字文案、色调）、最佳发布时段建议、A/B 测试变量表及上线前合规自检清单。';

      return finish({
        matchedPack: matched,
        sections: [
          { key: 'role', title: '👤 专家角色定位', zh: roleZh },
          { key: 'context', title: '🎯 人群分层与卖点洞察', zh: contextZh },
          { key: 'structure', title: '🧩 多版本内容与钩子', zh: structureZh },
          { key: 'funnel', title: '📈 转化漏斗与背书技巧', zh: funnelZh },
          { key: 'guardrails', title: '🛡️ 调性约束与合规红线', zh: guardrailsZh },
          { key: 'execution', title: '📋 视觉配图与落地清单', zh: executionZh }
        ],
        extra
      });
    }

    // story
    const genre = getOpt('genre');
    const pov = getOpt('pov');
    const mood = getOpt('mood');
    const length = getOpt('length');

    if (level === 'basic') {
      return finish({
        matchedPack: matched,
        sections: [
          { key: 'idea', title: '🌍 故事灵感与题材', zh: `请以「${idea}」为核心灵感，创作一篇「${genre.zh}」风格的故事（${length.zh}）。` },
          { key: 'style', title: '✒️ 视角与基调', zh: `采用${pov.zh}，整体基调「${mood.zh}」，开头迅速入戏、结尾有余韵。` }
        ],
        extra: null
      });
    }

    const worldZh = `请以这个核心灵感创作故事：「${idea}」。\n题材定位：${genre.zh}。\n世界观与氛围：${matched?.envZh || '在开篇前 200 字内通过具体物件、光线和环境声自然带出世界观，让读者身临其境。'}`;
    const charZh = `人物塑造：${matched?.subjectZh || '为主角设定具体可感的当下目标、真实性格小缺点与隐秘动机；配角通过简短对话和微动作立住形象。'}`;
    const plotZh = `篇幅与起承转合（${length.zh}）：${matched?.beatsZh || '起（具体异常切入） → 承（行动遇阻线索升级） → 转（情感或真相关键抉择） → 合（回收伏笔留白余韵）。'}`;
    const styleZh = `视角与文风：采用「${pov.zh}」，情感基调为「${mood.zh}」。坚持“展示而非告知（Show, don't tell）”。${boosterZh ? `\n创作加料要求：${boosterZh}。` : ''}`;
    const extra = {
      label: '✨ 故事写完后的打磨追问话术',
      zh: matched?.extraZh || '“把转折处的画面感再写细一点，删掉直接总结道理的句子，让结尾多留一点余韵。”'
    };

    if (level === 'standard') {
      return finish({
        matchedPack: matched,
        sections: [
          { key: 'world', title: '🌍 灵感与世界观氛围', zh: worldZh },
          { key: 'char', title: '🎭 角色与核心动机', zh: charZh },
          { key: 'plot', title: '📈 起承转合大纲', zh: plotZh },
          { key: 'style', title: '✒️ 视角与文风要求', zh: styleZh }
        ],
        extra
      });
    }

    const arcZh = `人物弧光与伏笔设计：${matched?.microZh || '设计一件贯穿全文的象征性核心道具（开篇、转折、结尾各出现一次且含义递进），刻画主角内心松动与蜕变的心理曲线。'}`;
    const craftZh = '文风精修与避坑禁区：每段对话都要藏有潜台词；严禁“他感到非常难过”这类概括性陈词滥调；先输出简短分场提纲与伏笔清单，再展开正文精写。';

    return finish({
      matchedPack: matched,
      sections: [
        { key: 'world', title: '🌍 世界观与感官开篇', zh: worldZh },
        { key: 'char', title: '🎭 角色反差与动机', zh: charZh },
        { key: 'arc', title: '🔑 人物弧光与伏笔道具', zh: arcZh },
        { key: 'plot', title: '📈 三幕起承转合详纲', zh: plotZh },
        { key: 'style', title: '✒️ 视角与基调控制', zh: styleZh },
        { key: 'craft', title: '💎 潜台词与文风禁区', zh: craftZh }
      ],
      extra
    });
  }

  return {
    loadSharedCloudLexicon,
    getSharedCloudLexicon,
    loadCustomLexicon,
    saveCustomLexicon,
    getMergedDomain,
    addCustomEntries,
    deleteCustomPack,
    deleteCustomBooster,
    parseConstraints,
    checkConflicts,
    evaluateQuality,
    expand
  };
})();
