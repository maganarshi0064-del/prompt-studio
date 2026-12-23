// 提示词结构化扩写引擎：负责词库合并、语义匹配与三档（基础/完整/深度）动态编译
window.PromptEngine = (function () {
  const CUSTOM_LEXICON_KEY = 'prompt_studio_custom_lexicon_v1';
  let sharedCloudLexicon = {
    video: { scenePacks: [], boosters: [] },
    image: { scenePacks: [], boosters: [] },
    marketing: { scenePacks: [], boosters: [] },
    story: { scenePacks: [], boosters: [] }
  };

  async function loadSharedCloudLexicon() {
    try {
      const resp = await fetch(`./data/custom-lexicon.json?t=${Date.now()}`, { cache: 'no-cache' });
      if (resp.ok) {
        const data = await resp.json();
        if (data && typeof data === 'object') {
          sharedCloudLexicon = data;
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
    return {
      ...base,
      boosters: [...base.boosters, ...(shared.boosters || []), ...(custom.boosters || [])],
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

  function expand({ domainKey, rawIdea, level, selectedOptions, activeBoosterIds }) {
    const domain = getMergedDomain(domainKey);
    const idea = (rawIdea || '').trim() || domain.examples[0];
    const matched = matchScenePack(domain, idea);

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
        return {
          matchedPack: matched,
          sections: [
            { key: 'core', title: '🐾 核心主体与动作', zh: coreZh, en: coreEn },
            { key: 'look', title: '🎥 风格与镜头光线', zh: `风格与镜头：${style.zh}，${camera.zh}，${lighting.zh}，高清稳定画质。`, en: `Look & camera: ${style.en}, ${camera.en}, ${lighting.en}, crisp stable HD video.` }
          ],
          extra: null
        };
      }

      const subjectZh = matched?.subjectZh || `核心画面聚焦「${idea}」，清晰呈现动作启动前的细微铺垫、核心动作爆发力与自然物理惯性，避免生硬平移。`;
      const subjectEn = matched?.subjectEn || `Centered on "${idea}", depicting rich subject textures, expressive motion, and organic physical follow-through.`;
      const envZh = `${matched?.envZh || `前景、中景、背景层次分明的三维空间：前景适度虚化增强纵深，中景承载「${idea}」核心舞台。`}光影采用${lighting.zh}。`;
      const envEn = `${matched?.envEn || `Three-layered cinematic space staging "${idea}" with blurred foreground depth.`} Illuminated by ${lighting.en}.`;
      const beatsZh = matched?.beatsZh || `分镜节奏：采用${camera.zh}；前段交代环境与主体状态，中段紧跟核心动作推进至高潮，尾段微慢定格收尾。`;
      const beatsEn = matched?.beatsEn || `Pacing: shot with ${camera.en}; opening sets mood, middle tracks peak beat, closing settles cleanly.`;
      const techZh = `风格与技术参数：${style.zh}，${camera.zh}，适配${target.zh}${boosterZh ? `，强化${boosterZh}` : ''}，4K 电影质感。`;
      const techEn = `Style & camera: ${style.en}, ${camera.en}, ${target.en}${boosterEn ? `, ${boosterEn}` : ''}, 4K cinema grade.`;
      const extra = {
        label: '🔊 音效与配乐建议',
        zh: matched?.extraZh || `原生音效建议：贴合「${idea}」的真实环境底噪、同步动作拟音（Foley）与克制的电影氛围配乐。`,
        en: matched?.extraEn || `Audio cues: natural ambience matching "${idea}", synced motion foley, subtle cinematic score.`
      };

      if (level === 'standard') {
        return {
          matchedPack: matched,
          sections: [
            { key: 'subject', title: '🐾 主体与动态细节', zh: subjectZh, en: subjectEn },
            { key: 'env', title: '🌅 场景与光影氛围', zh: envZh, en: envEn },
            { key: 'beats', title: '🎞️ 运镜与分镜节奏', zh: beatsZh, en: beatsEn },
            { key: 'tech', title: '🎥 风格与画质参数', zh: techZh, en: techEn }
          ],
          extra
        };
      }

      const microZh = matched?.microZh || `微观质感与物理细节：强化「${idea}」中毛发、织物、水面或空气粒子的真实物理交互与次表面散射，光线随主体移动产生实时反射与阴影变化。`;
      const microEn = matched?.microEn || `Micro-details & physics: authentic secondary motion on hair, fabric, particles, and dynamic contact shadows for "${idea}".`;
      const directorZh = '导演级光学与一致性约束：35mm 等效定焦镜头，f/2.0 电影浅景深，180度快门自然运动模糊；严格锁定主体外观、比例与环境道具跨帧一致，无闪烁、无穿模变形。';
      const directorEn = 'Director optics & continuity lock: 35mm prime lens, f/2.0 shallow depth of field, 180-degree shutter motion blur; strict temporal coherence, zero flickering or anatomical distortion.';

      return {
        matchedPack: matched,
        sections: [
          { key: 'subject', title: '🐾 主体与动态细节', zh: subjectZh, en: subjectEn },
          { key: 'micro', title: '🔬 微观质感与物理惯性', zh: microZh, en: microEn },
          { key: 'env', title: '🌅 前中后景与光影氛围', zh: envZh, en: envEn },
          { key: 'beats', title: '🎞️ 逐秒分镜时间轴', zh: beatsZh, en: beatsEn },
          { key: 'tech', title: '🎥 风格与运镜参数', zh: techZh, en: techEn },
          { key: 'director', title: '🎬 镜头光学与防畸变约束', zh: directorZh, en: directorEn }
        ],
        extra
      };
    }

    if (domainKey === 'image') {
      const target = getOpt('target');
      const style = getOpt('style');
      const comp = getOpt('composition');
      const ratio = getOpt('ratio');

      if (level === 'basic') {
        return {
          matchedPack: matched,
          sections: [
            { key: 'core', title: '✨ 主体画面', zh: `主体画面：${idea}，焦点清晰、细节丰富。`, en: `Subject: "${idea}", crisp focus and clean visual hierarchy.` },
            { key: 'look', title: '🎨 风格与构图', zh: `风格构图：${style.zh}，${comp.zh}，画幅 ${ratio.zh}。`, en: `${style.en}, ${comp.en} ${target.en} ${ratio.en}`.replace(/\s+/g, ' ').trim() }
          ],
          extra: null
        };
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
        return {
          matchedPack: matched,
          sections: [
            { key: 'subject', title: '✨ 主体与细节刻画', zh: subjectZh, en: subjectEn },
            { key: 'comp', title: '📐 构图与景别参数', zh: compZh, en: compEn },
            { key: 'light', title: '💡 光影与氛围加料', zh: lightZh, en: lightEn },
            { key: 'style', title: '🎨 风格与出图参数', zh: styleZh, en: styleEn }
          ],
          extra
        };
      }

      const spaceZh = '空间前中后景层次：前景布置虚化的环境元素引导视线，中景锐利聚焦核心主体与互动细节，远景保留柔和空气透视与柔焦光斑。';
      const spaceEn = 'Spatial layering: softly blurred foreground framing leading the eye, tack-sharp midground hero subject, atmospheric background depth.';
      const colorZh = `色彩与材质工艺：${matched?.microZh || '遵循 60-30-10 电影级配色比例，真实还原毛发、皮肤、木纹、金属或织物的微观反光与粗糙度。'}`;
      const colorEn = `Color & material fidelity: ${matched?.microEn || 'balanced 60-30-10 color harmony, physically accurate micro-roughness and natural surface textures.'}`;

      return {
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
      };
    }

    if (domainKey === 'marketing') {
      const platform = getOpt('platform');
      const audience = getOpt('audience');
      const goal = getOpt('goal');
      const tone = getOpt('tone');

      if (level === 'basic') {
        return {
          matchedPack: matched,
          sections: [
            { key: 'task', title: '🎯 核心写作任务', zh: `请帮我写一篇用于「${platform.zh}」的推广文案，主题是：${idea}。目标人群是${audience.zh}，核心目标是${goal.zh}。` },
            { key: 'style', title: '✍️ 风格与输出要求', zh: `语气保持「${tone.zh}」，给出 3 个吸睛标题、1 篇精炼正文（含明确 CTA）和 4 个精准标签。` }
          ],
          extra: null
        };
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
        return {
          matchedPack: matched,
          sections: [
            { key: 'role', title: '👤 角色定位（Role）', zh: roleZh },
            { key: 'context', title: '🎯 受众痛点与卖点', zh: contextZh },
            { key: 'structure', title: '🧩 爆款结构与 CTA', zh: structureZh },
            { key: 'guardrails', title: '🛡️ 调性约束与加料', zh: guardrailsZh }
          ],
          extra
        };
      }

      const funnelZh = `转化漏斗与信任背书：${matched?.microZh || '补充“首屏停留 → 中段种草 → 评论区互动 → 下单转化”的完整路径，附 3 条评论区神评/置顶引导话术与 2 个降低决策门槛的福利钩子。'}`;
      const executionZh = '落地执行与复盘清单：附带视觉封面/配图拍摄建议（构图、大字文案、色调）、最佳发布时段建议、A/B 测试变量表及上线前合规自检清单。';

      return {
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
      };
    }

    // story
    const genre = getOpt('genre');
    const pov = getOpt('pov');
    const mood = getOpt('mood');
    const length = getOpt('length');

    if (level === 'basic') {
      return {
        matchedPack: matched,
        sections: [
          { key: 'idea', title: '🌍 故事灵感与题材', zh: `请以「${idea}」为核心灵感，创作一篇「${genre.zh}」风格的故事（${length.zh}）。` },
          { key: 'style', title: '✒️ 视角与基调', zh: `采用${pov.zh}，整体基调「${mood.zh}」，开头迅速入戏、结尾有余韵。` }
        ],
        extra: null
      };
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
      return {
        matchedPack: matched,
        sections: [
          { key: 'world', title: '🌍 灵感与世界观氛围', zh: worldZh },
          { key: 'char', title: '🎭 角色与核心动机', zh: charZh },
          { key: 'plot', title: '📈 起承转合大纲', zh: plotZh },
          { key: 'style', title: '✒️ 视角与文风要求', zh: styleZh }
        ],
        extra
      };
    }

    const arcZh = `人物弧光与伏笔设计：${matched?.microZh || '设计一件贯穿全文的象征性核心道具（开篇、转折、结尾各出现一次且含义递进），刻画主角内心松动与蜕变的心理曲线。'}`;
    const craftZh = '文风精修与避坑禁区：每段对话都要藏有潜台词；严禁“他感到非常难过”这类概括性陈词滥调；先输出简短分场提纲与伏笔清单，再展开正文精写。';

    return {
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
    };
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
    expand
  };
})();
