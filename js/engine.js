// 提示词编译引擎：词库合并、分组参数解析、去 AI 味高质量模板、自定义要求/负面词自动提取与双模式文案生成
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

  // Extract negative constraints from custom requirement text for image prompts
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

  function personaVoiceGuide(personaId, customPersona) {
    const map = {
      gentle: '像一个观察细腻、语气平缓的普通人，记录小事时带着恰到好处的温度，不喊口号、不矫情。',
      worker: '像一个经历过周一早会和地铁晚高峰的职场人，语气略带干爽自嘲，短句干脆，吐槽点落在小细节上。',
      cat: '像一个嘴上嫌猫麻烦、身体却乖乖铲屎开罐头的人，语气有轻微反差幽默，不滥用网络叠词。',
      minimal: '偏好克制留白与具体色彩材质描写，像在翻一本安静的生活杂志，少形容词、多名词和动词。',
      curious: '习惯从身边不起眼的现象里拎出一个有意思的小常识，语气轻松像朋友聊天，不说教。',
      traveler: '带着刚下车或坐在窗边的松弛感，多写路边光影、天气和陌生小店的偶遇，不写景点说明书。'
    };
    if (personaId === 'custom' && customPersona) {
      return `严格贴合自定义人设：「${customPersona}」。让语气、用词习惯和看问题的角度自然体现这个人设，不要自我介绍人设。`;
    }
    return map[personaId] || map.gentle;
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

    // ─── VIDEO ───
    if (domainKey === 'video') {
      const target = getOpt('target');
      const style = getOpt('style');
      const camera = getOpt('camera');
      const lighting = getOpt('lighting');

      if (level === 'basic') {
        const coreZh = matched
          ? `${matched.subjectZh.split('；')[0]}。`
          : `${idea}，主体动作连贯自然，起止姿态有清楚重心。`;
        const coreEn = matched?.subjectEn
          ? `${matched.subjectEn.split(';')[0]}.`
          : `${idea}, smooth grounded movement with clear focal action.`;
        const sections = [
          { key: 'core', title: '主体与动作', zh: coreZh, en: coreEn },
          { key: 'look', title: '风格、运镜与光影', zh: `${style.zh}，${camera.zh}，${lighting.zh}${boosterZh ? `，${boosterZh}` : ''}。`, en: `${style.en}, ${camera.en}, ${lighting.en}${boosterEn ? `, ${boosterEn}` : ''}.` }
        ];
        if (customReq) sections.push({ key: 'custom', title: '自定义要求', zh: `附加要求：${customReq}。`, en: `Custom note: ${customReq}.` });
        return { matchedPack: matched, sections, extra: null };
      }

      const subjectZh = matched?.subjectZh || `聚焦「${idea}」，清楚呈现动作开始前的短暂蓄势、主体核心动作的连贯轨迹以及结束后的自然余势。`;
      const subjectEn = matched?.subjectEn || `Centered on "${idea}", capturing subtle anticipation, grounded continuous action, and natural follow-through.`;
      const envZh = `${matched?.envZh || `画面分前中后三层：前景留有微虚遮挡营造纵深，中景交代「${idea}」发生的真实生活空间与环境物件。`}光线采用${lighting.zh}。`;
      const envEn = `${matched?.envEn || `Three-layered real space staging "${idea}" with subtle blurred foreground framing.`} Lit by ${lighting.en}.`;
      const beatsZh = matched?.beatsZh || `运镜采用${camera.zh}。0–2秒 交代空间和主体状态；2–6秒 紧跟核心动作推进；6–8秒 轻缓停稳留白。`;
      const beatsEn = matched?.beatsEn || `${camera.en}. 0–2s establish environment and posture; 2–6s track peak movement; 6–8s calm natural settle.`;
      const techZh = `${style.zh}${target.id !== 'general' ? `（${target.zh}）` : ''}，自然动态模糊${boosterZh ? `，并加入${boosterZh}` : ''}。`;
      const techEn = `${style.en}${target.en ? `, ${target.en}` : ''}${boosterEn ? `, ${boosterEn}` : ''}.`;
      const extra = {
        label: '同期声音与配乐建议',
        zh: matched?.extraZh || `贴合「${idea}」的自然环境底噪、清晰动作拟音，可保持克制安静或配极轻的原声底乐。`,
        en: matched?.extraEn || `Natural ambient tone matching "${idea}", crisp synced foley, restrained minimal score or pure diegetic sound.`
      };

      const sections = level === 'standard'
        ? [
            { key: 'subject', title: '主体与动作', zh: subjectZh, en: subjectEn },
            { key: 'env', title: '空间与光影', zh: envZh, en: envEn },
            { key: 'beats', title: '运镜与时间轴', zh: beatsZh, en: beatsEn },
            { key: 'tech', title: '风格与参数', zh: techZh, en: techEn }
          ]
        : [
            { key: 'subject', title: '主体与动作', zh: subjectZh, en: subjectEn },
            { key: 'micro', title: '质感与物理细节', zh: matched?.microZh || `重点呈现「${idea}」里毛发、织物、水面或粉尘随风和重心产生的自然联动，保留真实表面磨损和阴影接触。`, en: matched?.microEn || `Authentic secondary movement in hair, cloth, water, or dust reacting to gravity and wind with accurate contact shadows.` },
            { key: 'env', title: '空间与光影', zh: envZh, en: envEn },
            { key: 'beats', title: '逐秒分镜', zh: beatsZh, en: beatsEn },
            { key: 'tech', title: '风格与参数', zh: techZh, en: techEn },
            { key: 'director', title: '光学与稳定性约束', zh: '35mm 等效焦段、180度快门自然运动模糊，跨帧锁定主体比例与服饰道具不变，避免闪烁和穿模。', en: '35mm equivalent lens, 180-degree shutter motion blur, consistent subject proportions and props across frames, no flicker.' }
          ];

      if (customReq) sections.push({ key: 'custom', title: '自定义要求', zh: `附加要求：${customReq}。`, en: `Additional direction: ${customReq}.` });
      return { matchedPack: matched, sections, extra };
    }

    // ─── IMAGE ───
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
        label: isMj ? '建议排除词（可附 --no）' : '负面提示词（Negative Prompt）',
        zh: customParts.negative ? `${baseNegZh}、${customParts.negative}` : baseNegZh,
        en: customParts.negative ? `${baseNegEn}, ${customParts.negative}` : baseNegEn
      };

      if (level === 'basic') {
        const subZh = matched ? `${matched.subjectZh.split('；')[0]}。` : `${idea}，焦点清晰、主体关系明确。`;
        const subEn = matched?.subjectEn ? `${matched.subjectEn.split(';')[0]}.` : `${idea}, clear focal subject.`;
        const lookZh = `${style.zh}，${comp.zh}，画幅 ${ratio.id}${boosterZh ? `，${boosterZh}` : ''}。`;
        const lookEn = isMj
          ? `${style.en}, ${comp.en}${boosterEn ? `, ${boosterEn}` : ''} ${mjFlag}`
          : `${style.en}, ${comp.en}${boosterEn ? `, ${boosterEn}` : ''}${isSd ? ', crisp detail, balanced exposure' : ''}`;
        const sections = [
          { key: 'core', title: '主体画面', zh: subZh, en: subEn },
          { key: 'look', title: '风格、景别与画幅', zh: lookZh, en: lookEn }
        ];
        if (customParts.positive) sections.push({ key: 'custom', title: '自定义要求', zh: `附加要求：${customParts.positive}。`, en: `${customParts.positive}.` });
        return { matchedPack: matched, sections, extra: isSd || isMj || customParts.negative ? extra : null };
      }

      const subjectZh = matched?.subjectZh || `主体为「${idea}」，写清轮廓、姿态与表面自然纹理，人物或动物神态松弛真实，不刻意摆拍。`;
      const subjectEn = matched?.subjectEn || `Subject: ${idea}, authentic unposed posture, crisp silhouette, honest tactile surface texture.`;
      const envZh = `${matched?.envZh || `交代具体发生的环境物件与光线来向：近处留少量自然遮挡物，中景稳妥托住主体，背景保持适度简化不抢戏。`}${boosterZh ? `细节融入${boosterZh}。` : ''}`;
      const envEn = `${matched?.envEn || `Grounded real-world setting with subtle foreground depth and quiet uncluttered background.`}${boosterEn ? ` ${boosterEn}.` : ''}`;
      const compZh = `${comp.zh}；${matched?.beatsZh || '利用环境线条引导视线落向主体，留出干净呼吸空间。'}画幅比例 ${ratio.id}。`;
      const compEn = `${comp.en}, ${matched?.beatsEn || 'natural leading lines guiding eye cleanly to the focal subject'}.`;
      const styleZh = `${style.zh}${target.id !== 'general' ? `（适配${target.zh.split('（')[0]}）` : ''}，色彩克制自然，高光不过曝、暗部留层次。`;
      const styleEn = isMj
        ? `${style.en}${isSd ? ', finely textured' : ''} ${mjFlag}`.replace(/\s+/g, ' ').trim()
        : `${style.en}${isSd ? ', detailed natural lighting, sharp focus' : ', honest natural color balance'}.`;

      const sections = level === 'standard'
        ? [
            { key: 'subject', title: '主体与状态', zh: subjectZh, en: subjectEn },
            { key: 'env', title: '环境与光线', zh: envZh, en: envEn },
            { key: 'comp', title: '景别与构图', zh: compZh, en: compEn },
            { key: 'style', title: '风格与模型参数', zh: styleZh, en: styleEn }
          ]
        : [
            { key: 'subject', title: '主体与状态', zh: subjectZh, en: subjectEn },
            { key: 'env', title: '环境与光线', zh: envZh, en: envEn },
            { key: 'comp', title: '景别与构图', zh: compZh, en: compEn },
            { key: 'micro', title: '材质细节与自然瑕疵', zh: matched?.microZh || '保留真实材质的细小纹理与岁月痕迹（木纹、布料折痕、皮肤微理、柔和接触阴影），拒绝塑料光滑感。', en: matched?.microEn || 'Honest surface micro-texture and small lived-in imperfections—grain, faint creases, realistic contact shadows, zero sterile sheen.' },
            { key: 'style', title: '风格与模型参数', zh: styleZh, en: styleEn },
            { key: 'color', title: '色调与层次控制', zh: '主色克制、低饱和度，以少量局部暖光或点缀色拉出明暗秩序，保持自然空气透视。', en: 'Restrained desaturated palette, gentle tonal roll-off, subtle warm practical accent against cool neutral ambient depth.' }
          ];

      if (customParts.positive) {
        sections.push({ key: 'custom', title: '自定义要求', zh: `附加要求：${customParts.positive}。`, en: `${customParts.positive}.` });
      }
      return { matchedPack: matched, sections, extra };
    }

    // ─── COPYWRITING: DAILY TWEET MODE ───
    if (isDaily) {
      const persona = getOpt('persona');
      const topic = getOpt('topic');
      const channel = getOpt('channel');
      const rhythm = getOpt('rhythm');
      const voiceRule = personaVoiceGuide(persona.id, customPersona);
      const personaDisplay = (persona.id === 'custom' && customPersona) ? customPersona : persona.zh;

      if (level === 'basic') {
        const sections = [
          { key: 'task', title: '写作任务', zh: `请帮我写一条发在「${channel.zh}」的${topic.zh}。\n素材想法：${idea}。\n人物设定：${personaDisplay}（${voiceRule}）。` },
          { key: 'tone', title: '语气与禁忌', zh: `节奏按「${rhythm.zh}」来写${boosterZh ? `，并做到：${boosterZh}` : ''}。不要像广告，也不要在结尾总结大道理。` }
        ];
        if (customReq) sections.push({ key: 'custom', title: '自定义要求', zh: `附加要求：${customReq}。` });
        return { matchedPack: null, sections, extra: null };
      }

      const roleZh = `请代入这个人物来写一条能直接发出去的推文：\n人设：${personaDisplay}\n语气特征：${voiceRule}`;
      const sceneZh = `发布平台：${channel.zh}｜主题：${topic.zh}\n原始素材：${idea}\n写法要求：把情绪落到具体时间、动作或一个小物件上，不要直接喊“好开心”“好累”“好治愈”。`;
      const craftZh = `节奏控制：${rhythm.zh}。允许短句换气和不那么工整的口语停顿，整条控制在适合「${channel.zh}」顺眼阅读的长度。${boosterZh ? `\n额外要求：${boosterZh}。` : ''}`;
      const banZh = '严禁出现以下 AI 味句式和网感套话：谁懂啊、姐妹们、绝绝子、治愈感拉满、烟火气满满、不仅…更是…、在快节奏的时代里、悄悄告诉你、生活明朗。结尾直接停在画面或一句轻描淡写上，禁止强行升华。';

      const sections = level === 'standard'
        ? [
            { key: 'role', title: '人物设定与口吻', zh: roleZh },
            { key: 'scene', title: '素材与切入点', zh: sceneZh },
            { key: 'craft', title: '节奏与格式', zh: craftZh },
            { key: 'ban', title: '去 AI 味禁忌', zh: banZh }
          ]
        : [
            { key: 'role', title: '人物设定与口吻', zh: roleZh },
            { key: 'scene', title: '素材与切入点', zh: sceneZh },
            { key: 'detail', title: '生活细节锚点', zh: '至少保留 2 个只属于「今天这次经历」的微小真实细节（例如气温、声音、价格、手里提的东西、手机电量或某个路人动作）。' },
            { key: 'craft', title: '节奏与多版本输出', zh: `${craftZh}\n请一次给出 2 版：A 版偏极简留白（适合配图），B 版略带口语叙述感。` },
            { key: 'ban', title: '去 AI 味禁忌', zh: banZh }
          ];

      if (customReq) sections.push({ key: 'custom', title: '自定义要求', zh: `附加要求：${customReq}。` });
      return {
        matchedPack: null,
        sections,
        extra: {
          label: '初稿太像 AI 时可以这样追问',
          zh: '“把形容词删掉一半，去掉像作文结尾的最后一句，读起来要像我刚放下手机随手敲的。”'
        }
      };
    }

    // ─── COPYWRITING: MARKETING PROMO MODE ───
    if (domainKey === 'marketing') {
      const platform = getOpt('platform');
      const audience = getOpt('audience');
      const goal = getOpt('goal');
      const tone = getOpt('tone');

      if (level === 'basic') {
        const sections = [
          { key: 'task', title: '推广任务', zh: `请写一篇发在「${platform.zh}」的内容，主题：${idea}。受众是${audience.zh}，目标是${goal.zh}。` },
          { key: 'style', title: '语气与交付', zh: `语气：${tone.zh}。请给 3 个平实抓人的标题和 1 篇可直接发出的正文${boosterZh ? `（注意：${boosterZh}）` : ''}。` }
        ];
        if (customReq) sections.push({ key: 'custom', title: '自定义要求', zh: `附加要求：${customReq}。` });
        return { matchedPack: matched, sections, extra: null };
      }

      const roleZh = `请你以熟悉「${platform.zh}」内容生态的真实操盘手身份撰写，写作习惯是讲人话、摆事实、少用形容词。`;
      const contextZh = `推广内容：${idea}\n目标人群：${audience.zh}｜目标：${goal.zh}\n人群顾虑：${matched?.envZh || '先想清楚这类人犹豫不想买/不想试的 2 个真实原因。'}\n核心讲法：${matched?.subjectZh || '把参数翻成日常能感受到的具体差别。'}`;
      const structureZh = `建议结构：\n1）3 个不同角度的标题（痛点直说 / 具体反差 / 真实体验），避免夸张标题党；\n2）正文脉络：${matched?.beatsZh || '具体场景切入 → 真实体验细节 → 适合谁/不适合谁 → 清晰的下一步动作'}；\n3）3–5 个精准搜索词标签。`;
      const banZh = `调性保持「${tone.zh}」。禁用套话：重磅来袭、极致体验、赋能、天花板、谁懂啊、绝绝子、闭眼入。多用短句、动词和具体数字。${boosterZh ? `\n额外要求：${boosterZh}。` : ''}`;

      const sections = level === 'standard'
        ? [
            { key: 'role', title: '身份与视角', zh: roleZh },
            { key: 'context', title: '人群与卖点拆解', zh: contextZh },
            { key: 'structure', title: '内容结构与交付', zh: structureZh },
            { key: 'ban', title: '去硬广味约束', zh: banZh }
          ]
        : [
            { key: 'role', title: '身份与视角', zh: roleZh },
            { key: 'context', title: '人群与卖点拆解', zh: contextZh },
            { key: 'structure', title: '内容结构与交付', zh: structureZh },
            { key: 'trust', title: '信任感与反套路细节', zh: matched?.microZh || '补充 1 句坦诚的使用边界（比如它不适合哪类需求），并提供低门槛体验或验证方式，比夸大宣传更有说服力。' },
            { key: 'ban', title: '去硬广味与合规', zh: banZh },
            { key: 'exec', title: '配图与发布备注', zh: '附 1–2 条无需棚拍也能出片的实拍配图思路（光线、景别、画面重点）以及适合互动置顶的 1 句补充说明。' }
          ];

      if (customReq) sections.push({ key: 'custom', title: '自定义要求', zh: `附加要求：${customReq}。` });
      return {
        matchedPack: matched,
        sections,
        extra: {
          label: '初稿出来后推荐追问',
          zh: matched?.extraZh || '“删掉里面所有像宣传单的句子，把太满的承诺改平实一点，保留最关键的 1 个真实画面。”'
        }
      };
    }

    // ─── STORY ───
    const genre = getOpt('genre');
    const pov = getOpt('pov');
    const mood = getOpt('mood');
    const length = getOpt('length');

    if (level === 'basic') {
      const sections = [
        { key: 'idea', title: '灵感与题材', zh: `以「${idea}」为核心灵感，写一篇「${genre.zh}」故事（${length.zh}）。` },
        { key: 'style', title: '视角与基调', zh: `${pov.zh}，基调「${mood.zh}」，开篇直接进场景${boosterZh ? `，并加入：${boosterZh}` : ''}。` }
      ];
      if (customReq) sections.push({ key: 'custom', title: '自定义要求', zh: `附加要求：${customReq}。` });
      return { matchedPack: matched, sections, extra: null };
    }

    const worldZh = `核心灵感：${idea}\n题材：${genre.zh}\n环境开篇：${matched?.envZh || '前 200 字内直接用天气、声音和具体物件带读者走进现场，不写大段背景说明。'}`;
    const charZh = matched?.subjectZh || '主角要有具体的当下目标和一个真实的小缺点；配角不必交代履历，靠两句对话和一个微动作立住。';
    const plotZh = `篇幅与节奏（${length.zh}）：${matched?.beatsZh || '意外切入 → 行动遇阻 → 做出带代价的选择 → 留白收尾。'}`;
    const styleZh = `视角与文风：${pov.zh}，基调「${mood.zh}」。用动作代替情绪形容词（不写“他很难过”，写他做了什么）。${boosterZh ? `\n加料要求：${boosterZh}。` : ''}`;

    const sections = level === 'standard'
      ? [
          { key: 'world', title: '场景与开篇', zh: worldZh },
          { key: 'char', title: '人物与动机', zh: charZh },
          { key: 'plot', title: '结构脉络', zh: plotZh },
          { key: 'style', title: '视角与写法', zh: styleZh }
        ]
      : [
          { key: 'world', title: '场景与开篇', zh: worldZh },
          { key: 'char', title: '人物与动机', zh: charZh },
          { key: 'arc', title: '物件呼应与伏笔', zh: matched?.microZh || '设计 1 件贯穿全文的小物件，在开头、转折、结尾各出现一次且含义微变，让人物变化落在细节里。' },
          { key: 'plot', title: '结构脉络', zh: plotZh },
          { key: 'style', title: '视角与写法', zh: styleZh },
          { key: 'craft', title: '文风避坑', zh: '每段对话尽量留出潜台词；避免陈词滥调和结尾说教式点题；可先给简短分场提纲再落正文。' }
        ];

    if (customReq) sections.push({ key: 'custom', title: '自定义要求', zh: `附加要求：${customReq}。` });
    return {
      matchedPack: matched,
      sections,
      extra: {
        label: '打磨初稿推荐追问',
        zh: matched?.extraZh || '“删掉直接解释人物心情的句子，把转折处的画面放慢写细，结尾多留一点没说完的余地。”'
      }
    };
  }

  return {
    loadSharedCloudLexicon,
    getSharedCloudLexicon,
    getMergedDomain,
    getAllOptionValues,
    expand
  };
})();
