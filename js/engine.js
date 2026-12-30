// 提示词与成稿编译引擎：
// - 图像 / 视频：可直接粘贴进生图/生视频模型的纯净提示词（支持正负面合并无分段输出或分开复制）
// - 文案推荐：直接生成小红书 / 微博 / Instagram / 朋友圈 / 抖音口播等可发布成稿文案（不再输出提示词）
// - 故事创作：保留并升级高水准结构化 AI 故事创作提示词
window.PromptEngine = (function () {
  const CUSTOM_LEXICON_KEY = 'prompt_studio_custom_lexicon_v1';
  let sharedCloudLexicon = {
    video: { scenePacks: [], boosters: [] },
    image: { scenePacks: [], boosters: [] },
    marketing: { scenePacks: [], boosters: [] },
    story: { scenePacks: [], boosters: [] }
  };
  let cachedCustomLexicon = null;

  async function loadSharedCloudLexicon() {
    try {
      const resp = await fetch(`./data/custom-lexicon.json?t=${Date.now()}`, { cache: 'no-cache' });
      if (resp.ok) {
        const data = await resp.json();
        if (data && typeof data === 'object') sharedCloudLexicon = data;
      }
    } catch (_) {}
    return sharedCloudLexicon;
  }

  function getSharedCloudLexicon() {
    return sharedCloudLexicon;
  }

  function loadCustomLexicon() {
    if (cachedCustomLexicon) return cachedCustomLexicon;
    try {
      const raw = localStorage.getItem(CUSTOM_LEXICON_KEY);
      if (raw) {
        cachedCustomLexicon = JSON.parse(raw);
        return cachedCustomLexicon;
      }
    } catch (_) {}
    cachedCustomLexicon = {
      video: { scenePacks: [], boosters: [] },
      image: { scenePacks: [], boosters: [] },
      marketing: { scenePacks: [], boosters: [] },
      story: { scenePacks: [], boosters: [] }
    };
    return cachedCustomLexicon;
  }

  function getAllOptionValues(opt) {
    if (!opt) return [];
    if (Array.isArray(opt.values)) return opt.values;
    if (Array.isArray(opt.groups)) return opt.groups.flatMap(g => g.values || []);
    return [];
  }

  function getMergedDomain(domainKey) {
    const base = window.PROMPT_LEXICON.domains[domainKey];
    const shared = sharedCloudLexicon[domainKey] || { scenePacks: [], boosters: [] };
    const custom = loadCustomLexicon()[domainKey] || { scenePacks: [], boosters: [] };
    const extraBoosters = [
      ...(shared.boosters || []).map(b => ({ ...b, group: b.group || 'cloud' })),
      ...(custom.boosters || []).map(b => ({ ...b, group: b.group || 'cloud' }))
    ];
    return {
      ...base,
      boosters: [...(base.boosters || []), ...extraBoosters],
      scenePacks: [...(custom.scenePacks || []), ...(shared.scenePacks || []), ...(base.scenePacks || [])]
    };
  }

  function matchScenePack(domain, idea) {
    const lower = (idea || '').toLowerCase();
    let best = null;
    let bestScore = 0;

    for (const pack of (domain.scenePacks || [])) {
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

  function splitCustomNegative(text) {
    const clean = String(text || '').trim();
    if (!clean) return { positive: '', negative: '' };
    const clauses = clean.split(/[，,；;。\n]+/).map(s => s.trim()).filter(Boolean);
    const pos = [];
    const neg = [];
    const negPattern = /^(不要|别出现|不要出现|禁止|去掉|避免|不含|不能有|no\s+|without\s+|avoid\s+)/i;
    clauses.forEach(c => {
      if (negPattern.test(c)) {
        const stripped = c.replace(negPattern, '').trim();
        if (stripped) neg.push(stripped);
      } else {
        pos.push(c);
      }
    });
    return { positive: pos.join('，'), negative: neg.join('、') };
  }

  function trimTopicIdea(idea) {
    return String(idea || '').trim().replace(/[。！!？?]+$/g, '');
  }

  function smartShortTitle(topic, maxLen = 18) {
    const clean = trimTopicIdea(topic);
    if (clean.length <= maxLen) return clean;
    // Prefer cutting cleanly at punctuation before maxLen
    const seg = clean.split(/[，,；;：:｜|]/)[0].trim();
    if (seg.length >= 4 && seg.length <= maxLen) return seg;
    return clean.slice(0, maxLen).replace(/[，,、的了和与在就]$/, '').trim();
  }

  function normalizeEnSentence(str) {
    return String(str || '')
      .replace(/\s+/g, ' ')
      .replace(/\.{2,}/g, '.')
      .replace(/,\s*\./g, '.')
      .replace(/\s+,/g, ',')
      .replace(/\s+\./g, '.')
      .replace(/(^|[.!?]\s+)([a-z])/g, (_, pre, ch) => pre + ch.toUpperCase())
      .trim();
  }

  function buildPromoCopy({ idea, matched, level, platform, audience, goal, tone, activeBoosterIds, customReq }) {
    const topic = trimTopicIdea(idea);
    const has = (id) => (activeBoosterIds || []).includes(id);
    const shortTopic = smartShortTitle(topic, 18);

    const hookMap = {
      authentic: `最近用下来觉得挺值得留着的一件东西：${topic}。`,
      restrained: `${topic}，没有夸张宣传，先说几个实打实的细节。`,
      contrast: `之前一直没找到顺手的，直到换了${shortTopic}，省心不少。`,
      data: `简单做个真实体验记录：${topic}。`
    };
    const openingZh = hookMap[tone.id] || hookMap.authentic;
    const hasChineseInTopic = /[\u4e00-\u9fa5]/.test(topic);
    const topicEnLabel = hasChineseInTopic ? (matched?.label === '食品饮品' ? 'this drink' : matched?.label === '小家电与数码' ? 'this compact gadget' : matched?.label === '线下门店活动' ? 'this neighborhood spot' : matched?.label === '软件与效率工具' ? 'this lightweight tool' : 'this recent find') : shortTopic;
    const openingEn = {
      authentic: `Been reaching for ${topicEnLabel} lately and honestly glad I tried it.`,
      restrained: `A quiet, honest note on ${topicEnLabel}.`,
      contrast: `Switched to ${topicEnLabel} recently and the everyday difference is clear.`,
      data: `Quick real-world notes after spending time with ${topicEnLabel}.`
    }[tone.id] || `A quick note on ${topicEnLabel}.`;

    const bodyZh = matched?.subjectZh || `整体用下来最明显的感受是踏实顺手，细节做得很克制，刚好对上${audience.zh}平时最在意的那几点。`;
    const bodyEn = matched?.subjectEn || `Clean details, easy to use day to day, and thoughtfully balanced without unnecessary noise.`;
    const painZh = matched?.envZh || `平时挑同类东西最怕踩雷或者花哨不实用，这次试下来反而是简单直接的那种更耐看耐用。`;
    const extraLineZh = matched?.beatsZh || `如果你最近正好也在看类似方向，可以先从自己最常出现的场景试起来。`;

    const ctaZh = has('no_preach')
      ? ''
      : ({
          viral: '有类似需求的朋友可以先收藏留着慢慢看。',
          convert: '想尝鲜的话趁活动期试一次就够了解适不适合自己。',
          brand: '慢慢打磨出来的东西，时间久了能感觉到区别。',
          lead: '想看更多细节或到店时间，直接评论或私信问就行。'
        }[goal.id] || '');
    const ctaEn = has('no_preach')
      ? ''
      : ({
          viral: 'Saving this here in case it helps you too.',
          convert: 'Worth trying once if it fits your routine.',
          brand: 'Quiet quality tends to speak for itself over time.',
          lead: 'Drop a note below if you want the details.'
        }[goal.id] || '');

    const rawTagsZh = matched?.tagsZh || ['#好物分享', '#日常记录', '#实用推荐', '#生活细节'];
    const rawTagsEn = matched?.tagsEn || ['#dailyfinds', '#simpleliving', '#honestreview', '#minimalstyle'];
    const customPos = splitCustomNegative(customReq).positive;

    const titleChoices = [
      `${shortTopic}｜真实用下来最直观的感受`,
      `试了一阵子，聊聊${shortTopic}值不值得留`,
      `不吹不黑，把${shortTopic}的细节说清楚`
    ];

    const zhLines = [];
    const enLines = [];

    if (platform.id === 'xhs') {
      if (has('ab_titles')) {
        zhLines.push(`备选标题：\n1. ${titleChoices[0]}\n2. ${titleChoices[1]}\n3. ${titleChoices[2]}`);
      } else {
        zhLines.push(titleChoices[0]);
      }
      zhLines.push(openingZh);
      if (level !== 'basic') {
        if (has('compare') || level === 'detailed') zhLines.push(painZh);
        zhLines.push(bodyZh);
        if (level === 'detailed') zhLines.push(extraLineZh);
      } else {
        zhLines.push(bodyZh);
      }
      if (customPos) zhLines.push(customPos + (/[。！？]$/.test(customPos) ? '' : '。'));
      if (ctaZh) zhLines.push(ctaZh);
      zhLines.push(rawTagsZh.join(' '));

      enLines.push(openingEn, bodyEn);
      if (ctaEn) enLines.push(ctaEn);
      enLines.push(rawTagsEn.join(' '));
    } else if (platform.id === 'weibo') {
      const weiboTag = `#${(rawTagsZh[0] || '#日常分享').replace(/^#/, '')}#`;
      const parts = [openingZh];
      if (level !== 'basic') parts.push(bodyZh);
      if (level === 'detailed') parts.push(painZh);
      if (customPos) parts.push(customPos + '。');
      if (ctaZh) parts.push(ctaZh);
      zhLines.push(`${weiboTag} ${parts.join(has('short_lines') ? '\n\n' : '')}`);
      if (has('ab_titles')) zhLines.unshift(`短标题备选：${titleChoices.join(' / ')}`);

      enLines.push(`${openingEn}\n${bodyEn}`);
    } else if (platform.id === 'ins') {
      zhLines.push(openingZh);
      if (level !== 'basic') zhLines.push(bodyZh);
      if (customPos) zhLines.push(customPos);
      if (ctaZh) zhLines.push(ctaZh);
      zhLines.push('.');
      zhLines.push(rawTagsZh.slice(0, 3).concat(rawTagsEn.slice(0, 3)).join(' '));

      enLines.push(openingEn);
      if (level !== 'basic') enLines.push(bodyEn);
      if (ctaEn) enLines.push(ctaEn);
      enLines.push('.');
      enLines.push(rawTagsEn.join(' '));
    } else if (platform.id === 'moments') {
      zhLines.push(level === 'basic' ? `${openingZh}${customPos ? customPos : ''}` : `${openingZh}\n${bodyZh}`);
      if (level === 'detailed') zhLines.push(extraLineZh);
      if (customPos && level !== 'basic') zhLines.push(customPos);
      if (ctaZh) zhLines.push(ctaZh);

      enLines.push(level === 'basic' ? openingEn : `${openingEn}\n${bodyEn}`);
    } else {
      zhLines.push(`开场（前3秒）：${openingZh}`);
      zhLines.push(`中段演示：${level === 'basic' ? bodyZh : `${painZh}\n${bodyZh}`}`);
      if (customPos) zhLines.push(`补充点：${customPos}`);
      zhLines.push(`收尾：${ctaZh || extraLineZh}`);

      enLines.push(`Hook: ${openingEn}\nBody: ${bodyEn}${ctaEn ? `\nClose: ${ctaEn}` : ''}`);
    }

    const extraNotes = [];
    if (has('visual') || level === 'detailed') extraNotes.push(matched?.microZh || '实拍建议：靠窗自然光，单主体近景，少加滤镜。');
    if (has('comments')) extraNotes.push(matched?.extraZh || '评论区暖场：“你们平时遇到类似情况一般怎么选？”');

    return {
      sections: [{
        key: 'post',
        title: `${platform.zh}成稿`,
        zh: zhLines.join('\n\n'),
        en: enLines.join('\n\n')
      }],
      extra: extraNotes.length ? { label: '配图与评论区参考（复制正文时不会混入）', zh: extraNotes.join('\n') } : null
    };
  }

  function matchDailyScene(domain, idea) {
    const lower = String(idea || '').toLowerCase();
    let best = null;
    let bestScore = 0;
    for (const pack of (domain.dailyScenePacks || [])) {
      let score = 0;
      (pack.keywords || []).forEach(kw => {
        if (kw && lower.includes(kw.toLowerCase())) score += 1;
      });
      if (score > bestScore) {
        bestScore = score;
        best = pack;
      }
    }
    return best;
  }

  function buildDailyPost({ domain, idea, level, persona, topic, channel, rhythm, activeBoosterIds, customReq, customPersona }) {
    const cleanIdea = trimTopicIdea(idea);
    const has = (id) => (activeBoosterIds || []).includes(id);
    const customPos = splitCustomNegative(customReq).positive;
    const isShort = level === 'basic' || (level === 'standard' && rhythm.id === 'short');
    const customPersonaClean = String(customPersona || '').trim();
    const dScene = matchDailyScene(domain, cleanIdea);

    const voiceOpeners = {
      gentle: `${cleanIdea}。`,
      worker: `今日份微小进展：${cleanIdea}。`,
      cat: `汇报一下，${cleanIdea}。顺便怀疑它是不是故意的。`,
      minimal: `${cleanIdea}。`,
      curious: `突然注意到一件小事：${cleanIdea}。`,
      traveler: `路上记一笔，${cleanIdea}。`,
      custom: customPersonaClean ? `（${smartShortTitle(customPersonaClean, 14)}视角）${cleanIdea}。` : `${cleanIdea}。`
    };
    const voiceFollows = {
      gentle: dScene?.midZh || '当时没急着赶路，就那样顺手停了两分钟，心里松下来一点。',
      worker: dScene?.midZh || '算下来比昨天顺畅一点点，勉强算本周值得记下的好消息。',
      cat: dScene?.midZh || '嘴上说了两句，转身还是乖乖把事情善了后。',
      minimal: dScene?.midZh || '光线干净，颜色很低，画面里刚好没有多余的东西。',
      curious: dScene?.midZh || '平时路过十次都没留意，换个时间点看居然完全不一样。',
      traveler: dScene?.midZh || '没专门做攻略，反而是这种拐角遇上的小插曲更好记。',
      custom: customPersonaClean
        ? `${dScene?.midZh || `以「${smartShortTitle(customPersonaClean, 18)}」的口吻，把这一瞬原样留着。`}`
        : (dScene?.midZh || '把当时的画面原样留着，不用写太满。')
    };
    const voiceEnds = {
      gentle: '今天大概也就这样，挺好。',
      worker: '行吧，明天继续搬砖，今晚先早点歇着。',
      cat: '算了，家里总得有一个脾气好的，显然不是它。',
      minimal: '刚好留白。',
      curious: '你们平时会不会也偶尔留意到这种小细节？',
      traveler: '先记下来，免得过两天忘了。',
      custom: '先记在这儿。'
    };

    const pId = voiceOpeners[persona.id] ? persona.id : 'gentle';
    const zhParts = [voiceOpeners[pId]];

    // Show vivid middle paragraph for standard/detailed (or when custom persona is set!)
    if (!isShort || (pId === 'custom' && customPersonaClean)) {
      zhParts.push(voiceFollows[pId]);
    }
    // Show rich sensory detail paragraph on 细写 mode (or when object_anchor is explicitly chosen)
    if (level === 'detailed' && dScene?.detailZh) {
      zhParts.push(dScene.detailZh);
    } else if (has('object_anchor') && !dScene?.detailZh && level === 'detailed') {
      zhParts.push('风停了一小会儿，手边那点温度和周围的动静，比匆忙拍十张照更记得住。');
    }
    if (has('light_humor') && pId !== 'worker' && pId !== 'cat') {
      zhParts.push('（虽然理智告诉我这没什么了不起，但心情确实变好了那么两分。）');
    }
    if (customPos) zhParts.push(customPos + (/[。！？]$/.test(customPos) ? '' : '。'));
    if (!has('no_preach') && level !== 'basic') zhParts.push(voiceEnds[pId]);

    const tagsZh = channel.id === 'xhs'
      ? '#日常碎碎念 #生活记录 #今日小事'
      : channel.id === 'weibo'
        ? '#日常碎片#'
        : channel.id === 'ins'
          ? '#dailyjournal #quietmoments #everydaylife'
          : '';

    let zhPost = '';
    if (channel.id === 'weibo' && tagsZh) {
      zhPost = `${tagsZh} ${zhParts.join(has('short_lines') ? '\n\n' : '')}`;
    } else if (channel.id === 'ins') {
      zhPost = `${zhParts.join('\n\n')}\n\n.\n${tagsZh}`;
    } else if (channel.id === 'xhs') {
      const titleLine = smartShortTitle(cleanIdea, 16);
      zhPost = `${titleLine}\n\n${zhParts.join('\n\n')}\n\n${tagsZh}`;
    } else {
      zhPost = zhParts.join(has('short_lines') ? '\n\n' : '\n');
    }

    // Pure, natural English caption without slapping raw Chinese inside!
    const hasChineseIdea = /[\u4e00-\u9fa5]/.test(cleanIdea);
    const enMain = dScene?.enShort || (hasChineseIdea
      ? {
          daily: 'Nothing dramatic today—just a quiet little moment worth keeping.',
          mood: 'Slowed down for a few minutes and let the day breathe.',
          photo: 'Unfiltered light, paused for a second.',
          rant: 'Mildly chaotic, slightly funny, moving on.',
          view: 'Funny how small details shift the whole day.',
          greet: 'Hope your day stays light and unhurried.'
        }[topic.id] || 'A quiet note from today.'
      : `${cleanIdea}.`);
    const enSecond = dScene?.enMid || 'Kept it simple and unhurried.';

    const enPost = channel.id === 'ins'
      ? `${enMain}${level !== 'basic' ? `\n\n${enSecond}` : ''}\n\n.\n#dailyjournal #quietmoments #simpledays`
      : `${enMain}${level !== 'basic' ? `\n\n${enSecond}` : ''}`;

    const extras = [];
    if (has('three_versions')) {
      extras.push(`更短配图句：「${smartShortTitle(cleanIdea, 16)}，刚好记一下。」`);
    }
    if (has('photo_tip')) {
      extras.push('随手拍建议：平视或微俯拍，把背景里杂乱边角裁掉，留自然光线就好。');
    }

    return {
      sections: [{
        key: 'daily_post',
        title: `${channel.zh}成稿`,
        zh: zhPost,
        en: enPost
      }],
      extra: extras.length ? { label: '搭配小参考（复制正文时不会混入）', zh: extras.join('\n') } : null
    };
  }

  function expand({ domainKey, rawIdea, level, selectedOptions, activeBoosterIds, customRequirement, copyMode = 'promo', customPersona = '' }) {
    const domain = getMergedDomain(domainKey);
    const isDaily = domainKey === 'marketing' && copyMode === 'daily';
    const idea = (rawIdea || '').trim() || (isDaily ? domain.dailyExamples[0] : domain.examples[0]);
    const customReq = String(customRequirement || '').trim();
    const matched = isDaily ? null : matchScenePack(domain, idea);

    const optList = isDaily ? domain.dailyOptions : domain.options;
    const getOpt = (key) => {
      const opt = optList.find(o => o.key === key);
      const vals = getAllOptionValues(opt);
      return vals.find(v => v.id === selectedOptions[key]) || vals[0] || { id: '', zh: '', en: '' };
    };

    const boosterSource = isDaily ? (domain.dailyBoosters || []) : (domain.boosters || []);
    const boosters = boosterSource.filter(b => (activeBoosterIds || []).includes(b.id));
    const boosterZh = boosters.length ? boosters.map(b => b.zh).join('、') : '';
    const boosterEn = boosters.length ? boosters.map(b => b.en || b.zh).join(', ') : '';

    // ─── VIDEO (Directly usable in Veo / Sora / 可灵 / 即梦 / Runway) ───
    if (domainKey === 'video') {
      const target = getOpt('target');
      const style = getOpt('style');
      const camera = getOpt('camera');
      const lighting = getOpt('lighting');
      const customParts = splitCustomNegative(customReq);

      const negZh = customParts.negative
        ? `画面闪烁、主体变形、穿模、多余肢体、文字水印、${customParts.negative}`
        : '画面闪烁、主体变形、穿模、多余肢体、文字水印';
      const negEn = customParts.negative
        ? `flicker, morphing, clipping, extra limbs, watermark, text, ${customParts.negative}`
        : 'flicker, morphing, clipping, extra limbs, watermark, text';

      const extra = {
        label: '负面排除词（可单独复制或随正文合并复制）',
        zh: negZh,
        en: negEn
      };

      if (level === 'basic') {
        const coreZh = matched ? matched.subjectZh.split('；')[0] : `${idea}，动作连贯自然`;
        const coreEn = matched?.subjectEn ? matched.subjectEn.split(';')[0] : `${idea}, smooth grounded movement`;
        const sections = [
          { key: 'core', title: '画面与动作', zh: `${coreZh}。`, en: `${coreEn}.` },
          { key: 'look', title: '风格、运镜与光影', zh: `${style.zh}，${camera.zh}，${lighting.zh}${boosterZh ? `，${boosterZh}` : ''}。`, en: `${style.en}, ${camera.en}, ${lighting.en}${boosterEn ? `, ${boosterEn}` : ''}.` }
        ];
        if (customParts.positive) sections.push({ key: 'custom', title: '自定义要求', zh: `${customParts.positive}。`, en: `${customParts.positive}.` });
        return { matchedPack: matched, sections, extra, isDirectMediaPrompt: true };
      }

      const subjectZh = matched?.subjectZh || `聚焦${idea}，呈现动作起势、连贯运动轨迹和自然物理重心。`;
      const subjectEn = matched?.subjectEn || `Centered on ${idea}, depicting natural anticipation, grounded motion, and organic follow-through.`;
      const envZh = `${matched?.envZh || `前中后景分明的真实空间，前景轻微虚化增加纵深。`}${lighting.zh}。`;
      const envEn = `${matched?.envEn || `Layered real-world space with subtle foreground depth.`} ${lighting.en}.`;
      const beatsZh = matched?.beatsZh || `${camera.zh}，0–2秒交代环境与状态，2–6秒紧跟主体动作，6–8秒平稳停住留白。`;
      const beatsEn = matched?.beatsEn || `${camera.en}. 0–2s establish setting, 2–6s track peak motion, 6–8s calm hold.`;
      const techZh = `${style.zh}${target.id !== 'general' ? `，${target.zh.split('（')[0]}` : ''}${boosterZh ? `，${boosterZh}` : ''}。`;
      const techEn = `${style.en}${target.en ? `, ${target.en}` : ''}${boosterEn ? `, ${boosterEn}` : ''}.`;

      const sections = level === 'standard'
        ? [
            { key: 'subject', title: '主体与动作', zh: subjectZh, en: subjectEn },
            { key: 'env', title: '环境与光影', zh: envZh, en: envEn },
            { key: 'beats', title: '运镜与节奏', zh: beatsZh, en: beatsEn },
            { key: 'tech', title: '风格与质感', zh: techZh, en: techEn }
          ]
        : [
            { key: 'subject', title: '主体与动作', zh: subjectZh, en: subjectEn },
            { key: 'micro', title: '物理细节', zh: matched?.microZh || '毛发、织物、尘粒或水面随风和惯性产生真实联动，保留细小表面纹理与接触阴影。', en: matched?.microEn || 'Natural secondary motion on hair, fabric, dust, or water with realistic contact shadows.' },
            { key: 'env', title: '环境与光影', zh: envZh, en: envEn },
            { key: 'beats', title: '逐秒分镜', zh: beatsZh, en: beatsEn },
            { key: 'tech', title: '风格与质感', zh: techZh, en: techEn },
            { key: 'director', title: '光学与一致性', zh: '35mm 等效镜头、180度快门自然动态模糊，跨帧锁定主体外观与比例一致。', en: '35mm lens, 180-degree shutter motion blur, strict temporal consistency across frames.' }
          ];

      if (customParts.positive) sections.push({ key: 'custom', title: '自定义要求', zh: `${customParts.positive}。`, en: `${customParts.positive}.` });
      return { matchedPack: matched, sections, extra, isDirectMediaPrompt: true };
    }

    // ─── IMAGE (Directly usable in MJ / Niji / 即梦 / Flux / SD / Imagen) ───
    if (domainKey === 'image') {
      const target = getOpt('target');
      const style = getOpt('style');
      const comp = getOpt('composition');
      const ratio = getOpt('ratio');
      const isMj = target.syntax === 'mj';
      const isSd = target.syntax === 'sd';
      const customParts = splitCustomNegative(customReq);
      const mjFlag = isMj ? `${target.en} ${ratio.en}`.replace(/\s+/g, ' ').trim() : '';

      const baseNegZh = matched?.extraZh || '模糊、畸形肢体、多余手指或爪子、面部扭曲、塑料假感、过曝死白、杂乱文字水印';
      const baseNegEn = matched?.extraEn || 'blurry, deformed anatomy, extra fingers or limbs, distorted face, plastic sheen, blown highlights, garbled text, watermark';
      const extra = {
        label: isMj ? '负面排除词（合并复制时自动转为 --no）' : '负面提示词（Negative Prompt）',
        zh: customParts.negative ? `${baseNegZh}、${customParts.negative}` : baseNegZh,
        en: customParts.negative ? `${baseNegEn}, ${customParts.negative}` : baseNegEn
      };

      if (level === 'basic') {
        const subZh = matched ? matched.subjectZh.split('；')[0] : idea;
        const subEn = matched?.subjectEn ? matched.subjectEn.split(';')[0] : idea;
        const lookZh = `${style.zh}，${comp.zh}，画幅 ${ratio.id}${boosterZh ? `，${boosterZh}` : ''}。`;
        const lookEn = isMj
          ? `${style.en}, ${comp.en}${boosterEn ? `, ${boosterEn}` : ''} ${mjFlag}`
          : `${style.en}, ${comp.en}${boosterEn ? `, ${boosterEn}` : ''}${isSd ? ', crisp detail, balanced exposure' : ''}.`;
        const sections = [
          { key: 'core', title: '主体画面', zh: `${subZh}。`, en: `${subEn}.` },
          { key: 'look', title: '风格、景别与画幅', zh: lookZh, en: lookEn }
        ];
        if (customParts.positive) sections.push({ key: 'custom', title: '自定义要求', zh: `${customParts.positive}。`, en: `${customParts.positive}.` });
        return { matchedPack: matched, sections, extra, isDirectMediaPrompt: true, isMj };
      }

      const subjectZh = matched?.subjectZh || `${idea}，轮廓清晰，姿态与神态松弛自然，表面纹理真实。`;
      const subjectEn = matched?.subjectEn || `${idea}, unposed natural posture, crisp silhouette, honest tactile surface texture.`;
      const envZh = `${matched?.envZh || '真实环境物件交代明确，前景留轻微遮挡纵深，背景简洁不抢主体。'}${boosterZh ? `${boosterZh}。` : ''}`;
      const envEn = `${matched?.envEn || 'Grounded real-world setting with subtle foreground depth and clean background.'}${boosterEn ? ` ${boosterEn}.` : ''}`;
      const beatsZh = (matched?.beatsZh && !['low_angle', 'high_angle', 'flat_lay', 'ots'].includes(comp.id))
        ? matched.beatsZh
        : '视线沿自然线条落向主体，留出舒服呼吸空间，';
      const beatsEn = (matched?.beatsEn && !['low_angle', 'high_angle', 'flat_lay', 'ots'].includes(comp.id))
        ? matched.beatsEn
        : 'natural leading lines guiding the eye cleanly to the focal subject';
      const compZh = `${comp.zh}，${beatsZh}画幅比例 ${ratio.id}。`;
      const compEn = normalizeEnSentence(`${comp.en}, ${beatsEn}.`);
      const styleZh = `${style.zh}，色彩克制自然，高光不过曝、暗部留层次。`;
      const styleEn = isMj
        ? `${normalizeEnSentence(style.en)} ${mjFlag}`.replace(/\s+/g, ' ').trim()
        : normalizeEnSentence(`${style.en}${isSd ? ', detailed natural lighting, sharp focus' : ', honest natural color balance'}.`);

      const envZhFull = `${matched?.envZh || '真实环境物件交代明确，前景留轻微遮挡纵深，背景简洁不抢主体。'}${boosterZh ? `${boosterZh}。` : ''}`;
      const envEnFull = normalizeEnSentence(`${matched?.envEn || 'Grounded real-world setting with subtle foreground depth and clean background.'}${boosterEn ? ` ${boosterEn}.` : ''}`);

      const sections = level === 'standard'
        ? [
            { key: 'subject', title: '主体与状态', zh: subjectZh, en: normalizeEnSentence(subjectEn) },
            { key: 'env', title: '环境与光线', zh: envZhFull, en: envEnFull },
            { key: 'comp', title: '景别与构图', zh: compZh, en: compEn },
            { key: 'style', title: '风格与参数', zh: styleZh, en: styleEn }
          ]
        : [
            { key: 'subject', title: '主体与状态', zh: subjectZh, en: normalizeEnSentence(subjectEn) },
            { key: 'env', title: '环境与光线', zh: envZhFull, en: envEnFull },
            { key: 'comp', title: '景别与构图', zh: compZh, en: compEn },
            { key: 'micro', title: '材质细节与瑕疵', zh: matched?.microZh || '保留木纹、布料折痕、皮肤微理和柔和接触阴影，拒绝塑料光滑感。', en: normalizeEnSentence(matched?.microEn || 'Authentic grain, faint creases, realistic contact shadows, zero sterile plastic sheen.') },
            { key: 'style', title: '风格与参数', zh: styleZh, en: styleEn },
            { key: 'color', title: '色调与层次', zh: '主色低饱和克制，以少量局部暖光拉出明暗秩序与自然空气透视。', en: 'Restrained desaturated palette, gentle tonal roll-off, subtle warm accent against cool ambient depth.' }
          ];

      if (customParts.positive) sections.push({ key: 'custom', title: '自定义要求', zh: `${customParts.positive}。`, en: `${customParts.positive}.` });
      return { matchedPack: matched, sections, extra, isDirectMediaPrompt: true, isMj };
    }

    // ─── COPYWRITING: DIRECT READY-TO-POST COPY (小红书 / 微博 / INS / 朋友圈) ───
    if (domainKey === 'marketing') {
      if (isDaily) {
        return buildDailyPost({
          domain,
          idea,
          matched,
          level,
          persona: getOpt('persona'),
          topic: getOpt('topic'),
          channel: getOpt('channel'),
          rhythm: getOpt('rhythm'),
          activeBoosterIds,
          customReq,
          customPersona
        });
      }
      return buildPromoCopy({
        idea,
        matched,
        level,
        platform: getOpt('platform'),
        audience: getOpt('audience'),
        goal: getOpt('goal'),
        tone: getOpt('tone'),
        activeBoosterIds,
        customReq
      });
    }

    // ─── STORY (Keep structured AI prompt, elevated literary quality) ───
    const genre = getOpt('genre');
    const pov = getOpt('pov');
    const mood = getOpt('mood');
    const length = getOpt('length');

    if (level === 'basic') {
      const sections = [
        { key: 'core', title: '故事核与体裁', zh: `【故事核】${idea}\n【体裁与篇幅】${genre.zh}｜${length.zh}` },
        { key: 'style', title: '视角与基调', zh: `【视角与基调】${pov.zh}｜${mood.zh}${boosterZh ? `｜要求：${boosterZh}` : ''}。开篇直接切入具体场景，结尾克制留白。` }
      ];
      if (customReq) sections.push({ key: 'custom', title: '自定义要求', zh: `【附加约束】${customReq}` });
      return { matchedPack: matched, sections, extra: null };
    }

    const coreZh = `【故事核与开场】以「${idea}」为核心事件（${genre.zh}，${length.zh}）。前 150 字内直接从具体动作、天气或一声声响切入现场，禁止写大段背景说明。`;
    const charZh = `【人物与内驱】${matched?.subjectZh || '主角须有明确眼下目标与一个不讨巧却真实的小缺点；配角不写履历，用一两句带潜台词的对话和一个小动作立住。'}`;
    const envZh = `【场景与感官】${matched?.envZh || '选取一处具体可感的狭小或有秩序的空间，用光线变化、气味和器物磨损状态建立氛围。'}`;
    const plotZh = `【起承转合节奏】${matched?.beatsZh || '起（异常细节打破日常）→ 承（主角行动遇阻、信息差扩大）→ 转（付出微小代价做出选择）→ 合（收束情绪、留白余韵）。'}`;
    const ruleZh = `【视角与文风红线】采用${pov.zh}，整体基调「${mood.zh}」。坚持“用动作展示情绪”（不写“他很难过”，写他把水杯放回原位时停顿了两秒）。严禁堆砌网感套话和结尾说教点题。${boosterZh ? `\n补充技巧：${boosterZh}。` : ''}`;

    const sections = level === 'standard'
      ? [
          { key: 'core', title: '故事核与开场', zh: coreZh },
          { key: 'char', title: '人物与内驱', zh: charZh },
          { key: 'env', title: '场景与感官', zh: envZh },
          { key: 'plot', title: '起承转合节奏', zh: plotZh },
          { key: 'rule', title: '视角与文风红线', zh: ruleZh }
        ]
      : [
          { key: 'core', title: '故事核与开场', zh: coreZh },
          { key: 'char', title: '人物与内驱', zh: charZh },
          { key: 'env', title: '场景与感官', zh: envZh },
          { key: 'prop', title: '核心意象与三次呼应', zh: `【意象呼应】${matched?.microZh || '设计 1 件贯穿全文的旧物件，在开篇、转折、结尾各出现一次，且每次含义递进或反转。'}` },
          { key: 'plot', title: '起承转合节奏', zh: plotZh },
          { key: 'plan', title: '分场提纲前置', zh: '【写作步骤】请先用 4–6 行列出分场提纲（每场写清“地点 + 冲突动作 + 信息变化”），自检人物动机无漏洞后再展开正文精写。' },
          { key: 'rule', title: '视角与文风红线', zh: ruleZh }
        ];

    if (customReq) sections.push({ key: 'custom', title: '自定义要求', zh: `【附加约束】${customReq}` });
    return {
      matchedPack: matched,
      sections,
      extra: {
        label: '初稿写完后推荐打磨追问',
        zh: matched?.extraZh || '“删掉所有直接总结人物情绪或点明中心思想的句子，把转折处的对话改短一半，留一点没说完的余地。”'
      }
    };
  }

  // Build clean combined Positive + Negative prompt without segmented headers
  function mergePromptWithNegative({ positiveText, negativeText, domainKey, isMj, lang }) {
    const pos = String(positiveText || '').trim();
    const neg = String(negativeText || '').trim();
    if (!neg || (domainKey !== 'image' && domainKey !== 'video')) return pos;

    if (isMj && lang !== 'zh') {
      const cleanNegEn = neg.replace(/^(EN:\s*)/i, '').trim();
      return `${pos} --no ${cleanNegEn}`;
    }
    if (lang === 'en') {
      return `${pos} Avoid: ${neg}.`;
    }
    return `${pos} 避免：${neg}。`;
  }

  return {
    loadSharedCloudLexicon,
    getSharedCloudLexicon,
    getMergedDomain,
    getAllOptionValues,
    expand,
    mergePromptWithNegative
  };
})();
