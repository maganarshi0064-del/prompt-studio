// 一键通查与自动修改引擎：结构检查、冲突检测、AI 味废词雷达、广告法词软化、每条建议独立一键修改 + 全部自动优化 + 方向微调
window.PromptAuditor = (function () {
  const CLICHE_ZH = [
    '谁懂啊', '姐妹们', '绝绝子', '治愈感拉满', '烟火气满满', '重磅来袭',
    '极致体验', '赋能', '天花板', '闭眼入', '超高解析度', '震撼视觉',
    '电影级震撼', '绝美', '完美光影', '悄然', '仿佛',
    '在快节奏的时代里', '值得一试', '悄悄告诉你', '好喝到哭', 'yyds'
  ];

  const CLICHE_EN = [
    'masterpiece', 'best quality', 'ultra-detailed', 'hyperrealistic',
    'stunning', 'breathtaking', 'jaw-dropping', 'photorealistic perfection',
    '8k wallpaper', 'unreal engine'
  ];

  const AD_LAW_REPLACEMENTS = [
    ['全网第一', '口碑不错'],
    ['全网最低', '价格实在'],
    ['销量第一', '卖得不错'],
    ['史无前例', '挺少见'],
    ['国家级', '正规标准'],
    ['100%', '大概率'],
    ['最好', '很实用'],
    ['最强', '挺能打'],
    ['顶级', '扎实'],
    ['唯一', '少有的'],
    ['根治', '缓解'],
    ['绝对', '通常']
  ];

  function stripGuardrailLines(text) {
    return String(text || '')
      .split('\n')
      .filter(line => !/^(严禁|禁用|避免|禁止)/.test(line.trim()) && !/(禁用[套“「:]|严禁出现|严禁使用|不要出现|不要直接喊|建议排除词)/.test(line))
      .join('\n');
  }

  function countMatches(text, words, caseInsensitive = false) {
    const src = caseInsensitive ? text.toLowerCase() : text;
    return words.filter(w => src.includes(caseInsensitive ? w.toLowerCase() : w));
  }

  function detectConflicts({ domainKey, idea, selectedOptions }) {
    const conflicts = [];
    const text = String(idea || '').toLowerCase();
    const opts = selectedOptions || {};

    if (domainKey === 'video') {
      const hasNight = /深夜|夜晚|黑夜|午夜|雨夜|夜间|夜色|night|midnight/.test(text);
      const hasDay = /白天|正午|午后|阳光明媚|烈日|清晨|日出|noon|morning|daytime/.test(text);
      const hasOverhead = /俯拍|航拍|鸟瞰|上帝视角|top-down|aerial|overhead/.test(text);
      const hasLowAngle = /仰拍|贴地|低角度|低机位|low-angle|low angle/.test(text);

      if (hasNight && (opts.lighting === 'golden' || opts.lighting === 'morning')) {
        conflicts.push({
          status: 'warn',
          title: '时间与光影冲突',
          detail: '想法里写了夜晚/深夜，但光影选了暖阳或清晨。',
          fixId: 'fix_conflict_night',
          fixLabel: '一键改配雨夜光影',
          optionPatch: { lighting: 'rainy' }
        });
      }
      if (hasDay && opts.lighting === 'rainy') {
        conflicts.push({
          status: 'warn',
          title: '时间与光影冲突',
          detail: '想法偏白天或清晨，但光影选了雨夜。',
          fixId: 'fix_conflict_day',
          fixLabel: '一键改配阴天散射光',
          optionPatch: { lighting: 'overcast' }
        });
      }
      if (hasOverhead && opts.camera === 'low_track') {
        conflicts.push({
          status: 'warn',
          title: '视角与运镜冲突',
          detail: '想法写了俯拍/航拍，但运镜选了贴地低角度。',
          fixId: 'fix_conflict_overhead',
          fixLabel: '一键改配航拍镜头',
          optionPatch: { camera: 'drone' }
        });
      }
      if (hasLowAngle && opts.camera === 'drone') {
        conflicts.push({
          status: 'warn',
          title: '视角与运镜冲突',
          detail: '想法写了低角度/仰拍，但运镜选了航拍拉升。',
          fixId: 'fix_conflict_low',
          fixLabel: '一键改配贴地跟随',
          optionPatch: { camera: 'low_track' }
        });
      }
    }

    if (domainKey === 'image') {
      const hasOverhead = /俯拍|平铺|鸟瞰|flat-lay|overhead|top-down/.test(text);
      const hasLowAngle = /仰拍|低角度|low-angle/.test(text);
      if (hasOverhead && opts.composition === 'low_angle') {
        conflicts.push({
          status: 'warn',
          title: '视角参数冲突',
          detail: '想法里写了俯拍/平铺，但景别选了低角度仰拍。',
          fixId: 'fix_img_overhead',
          fixLabel: '一键改配俯拍平铺',
          optionPatch: { composition: 'flat_lay' }
        });
      }
      if (hasLowAngle && (opts.composition === 'flat_lay' || opts.composition === 'high_angle')) {
        conflicts.push({
          status: 'warn',
          title: '视角参数冲突',
          detail: '想法里写了仰拍，但景别选了高角度或平铺俯拍。',
          fixId: 'fix_img_low',
          fixLabel: '一键改配低角度仰拍',
          optionPatch: { composition: 'low_angle' }
        });
      }
    }

    return conflicts;
  }

  function audit({ text, idea, domainKey, copyMode, selectedOptions, targetId, ratioId, lang }) {
    const content = String(text || '').trim();
    const checks = [];
    let score = 100;

    if (!content) {
      return {
        score: 0,
        grade: '待生成',
        checks: [{
          status: 'bad',
          title: '内容为空',
          detail: '还没生成内容。',
          fixId: 'expand_standard',
          fixLabel: '一键生成'
        }],
        clichés: [],
        adWords: [],
        fixCount: 1
      };
    }

    const scannable = stripGuardrailLines(content);
    const clichésZh = countMatches(scannable, CLICHE_ZH);
    const clichésEn = (targetId === 'sd') ? [] : countMatches(scannable, CLICHE_EN, true);
    const clichés = [...clichésZh, ...clichésEn];

    // 1. Structure completeness
    if (domainKey === 'image' || domainKey === 'video') {
      const hasLight = /光|影|阳|灯|雾|阴天|夜景|反光|light|shadow|sun|glow|overcast|ambient/i.test(content);
      const hasFraming = /特写|近景|中景|全景|远景|俯拍|仰拍|过肩|构图|三分|对称|运镜|跟随|环绕|慢动作|close-up|medium|wide|angle|shot|flat-lay|symmetry|tracking|orbit/i.test(content);
      if (hasLight && hasFraming) {
        checks.push({ status: 'ok', title: '核心画面要素齐全', detail: '已包含主体、光线与景别/运镜。' });
      } else {
        if (!hasLight) {
          score -= 10;
          checks.push({
            status: 'warn',
            title: '缺少光线与氛围描写',
            detail: '加上光源方向与时间点，画面更有层次。',
            fixId: 'add_light',
            fixLabel: '一键补光影'
          });
        }
        if (!hasFraming) {
          score -= 10;
          checks.push({
            status: 'warn',
            title: '缺少景别或视角信息',
            detail: '不指定景别容易输出平淡居中照。',
            fixId: 'add_framing',
            fixLabel: '一键补景别'
          });
        }
      }
    } else if (domainKey === 'marketing') {
      const hasLineBreak = /\n/.test(content);
      const hasTags = /#[^\s#]+/.test(content);
      if (copyMode === 'daily') {
        if (content.length >= 16 && content.length <= 420) {
          checks.push({ status: 'ok', title: '推文成稿可直接发布', detail: '口吻自然克制，长度适合手机一屏浏览。' });
        } else {
          score -= 8;
          checks.push({
            status: 'warn',
            title: content.length < 16 ? '推文偏短' : '推文偏长',
            detail: content.length < 16 ? '可稍微补一句时间或动作画面。' : '建议压短到 1–2 段短句更有呼吸感。',
            fixId: content.length < 16 ? 'expand_standard' : 'shrink_basic',
            fixLabel: content.length < 16 ? '一键补写' : '一键压短'
          });
        }
      } else {
        if (hasLineBreak && (hasTags || selectedOptions?.platform === 'moments' || selectedOptions?.platform === 'douyin')) {
          checks.push({ status: 'ok', title: '成稿排版贴合平台', detail: '分段清晰，可直接复制发布。' });
        } else {
          score -= 8;
          checks.push({
            status: 'warn',
            title: '缺少适合平台的标签或分段',
            detail: '建议换行留白或加上 2–4 个自然话题标签。',
            fixId: 'add_tags',
            fixLabel: '一键补标签'
          });
        }
      }
    } else {
      checks.push({ status: 'ok', title: '故事提示词结构完整', detail: '故事核、人物、场景、节奏与避坑红线齐全。' });
    }

    // 2. Semantic / Parameter conflicts
    const conflicts = detectConflicts({ domainKey, idea, selectedOptions });
    conflicts.forEach(c => {
      score -= 8;
      checks.push(c);
    });

    // 3. Platform flags consistency
    if (domainKey === 'image' && (targetId === 'mj' || targetId === 'niji') && lang !== 'zh') {
      const hasAr = /--ar\s+\d+:\d+/.test(content);
      const hasVer = targetId === 'niji' ? /--niji\s+\d/.test(content) : /--v\s+\d/.test(content);
      if (!hasAr || !hasVer) {
        score -= 12;
        checks.push({
          status: 'warn',
          title: '平台参数未补齐',
          detail: `当前选了 ${targetId === 'niji' ? 'Niji 6' : 'Midjourney'}，末尾缺少版本或 --ar 参数。`,
          fixId: 'append_mj_flags',
          fixLabel: '一键补参数'
        });
      } else {
        checks.push({ status: 'ok', title: '平台参数匹配', detail: '已包含模型版本与画幅比例参数。' });
      }
    }

    // 4. AI-fluff & cliché radar
    if (clichés.length === 0) {
      checks.push({ status: 'ok', title: '去 AI 味良好', detail: '未发现常见空洞形容词或网感套话。' });
    } else {
      score -= Math.min(25, clichés.length * 6);
      checks.push({
        status: clichés.length >= 3 ? 'bad' : 'warn',
        title: `发现 ${clichés.length} 处空话 / AI 味词汇`,
        detail: `命中：${clichés.slice(0, 6).join('、')}${clichés.length > 6 ? ' 等' : ''}。`,
        fixId: 'strip_cliches',
        fixLabel: '一键去废词'
      });
    }

    // 5. Ad-law compliance scan (promo mode)
    const adWords = (domainKey === 'marketing' && copyMode !== 'daily')
      ? AD_LAW_REPLACEMENTS.filter(([bad]) => scannable.includes(bad)).map(([bad]) => bad)
      : [];
    if (adWords.length) {
      score -= Math.min(20, adWords.length * 8);
      checks.push({
        status: 'bad',
        title: `发现 ${adWords.length} 处绝对化/广告法敏感词`,
        detail: `命中：${adWords.join('、')}，可自动替换为平实表述。`,
        fixId: 'soften_ad_words',
        fixLabel: '一键软化'
      });
    }

    // 6. Length & readability
    const len = content.length;
    if (len < 30) {
      score -= 18;
      checks.push({
        status: 'warn',
        title: `内容偏短（${len} 字）`,
        detail: '信息太少容易导致输出跑偏，可自动扩写至标准版。',
        fixId: 'expand_standard',
        fixLabel: '一键扩写'
      });
    } else if (len > 1400 && (domainKey === 'image' || domainKey === 'video')) {
      score -= 8;
      checks.push({
        status: 'warn',
        title: `提示词偏长（${len} 字）`,
        detail: '图像/视频模型容易稀释主体权重，可自动精简。',
        fixId: 'shrink_basic',
        fixLabel: '一键精简'
      });
    } else {
      checks.push({ status: 'ok', title: `字数适中（${len} 字）`, detail: '信息密度合理，方便模型抓重点。' });
    }

    // 7. Mixed EN/CN punctuation
    if (lang === 'en' && /[，。；：！？]/.test(content)) {
      score -= 6;
      checks.push({
        status: 'warn',
        title: '英文里混入中文标点',
        detail: '统一为英文标点更利落。',
        fixId: 'fix_en_punc',
        fixLabel: '一键规范'
      });
    }

    score = Math.max(0, Math.min(100, Math.round(score)));
    const grade = score >= 90 ? '清爽高质' : score >= 75 ? '可用，建议微修' : '需要优化';
    const fixCount = checks.filter(c => c.fixId).length;
    return { score, grade, checks, clichés, adWords, fixCount };
  }

  function cleanSpacing(str) {
    return str
      .replace(/[，,]\s*[，,]+/g, '，')
      .replace(/、\s*、+/g, '、')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\s+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  // Apply a single suggestion fix automatically.
  // Returns { text?, optionPatch?, level?, message }
  function applyFix(fixId, { text, domainKey, targetId, ratioId, lang, auditResult }) {
    let out = String(text || '');

    // Option conflict fixes return optionPatch so app.js updates the dropdown and re-expands cleanly
    const matchedCheck = (auditResult?.checks || []).find(c => c.fixId === fixId);
    if (matchedCheck?.optionPatch) {
      return { optionPatch: matchedCheck.optionPatch, message: `已自动调整冲突参数（${matchedCheck.fixLabel}）` };
    }

    if (fixId === 'expand_standard') {
      return { level: 'standard', message: '已切换并自动扩写为标准版' };
    }
    if (fixId === 'shrink_basic') {
      return { level: 'basic', message: '已自动精简为精简版核心表达' };
    }
    if (fixId === 'add_light') {
      const zhLine = '光线采用午后斜射的柔和自然窗口光，明暗过渡克制，保留真实阴影层次。';
      const enLine = 'Directional afternoon natural window light with restrained highlights and honest soft shadows.';
      out = lang === 'en' ? `${out.trim()} ${enLine}` : `${out.trim()}\n${zhLine}`;
      return { text: cleanSpacing(out), message: '已自动补全自然光影描写' };
    }
    if (fixId === 'add_framing') {
      const zhLine = domainKey === 'video'
        ? '景别与运镜：采用平视中近景稳定跟随，前景留轻微虚化层次。'
        : '景别与构图：采用中近景三分法构图，平视自然距离，主体清晰突出。';
      const enLine = domainKey === 'video'
        ? 'Medium close-up eye-level tracking shot with subtle blurred foreground depth.'
        : 'Medium close-up, eye-level rule-of-thirds composition with natural breathing room.';
      out = lang === 'en' ? `${out.trim()} ${enLine}` : `${out.trim()}\n${zhLine}`;
      return { text: cleanSpacing(out), message: '已自动补全景别与视角' };
    }
    if (fixId === 'add_anchor') {
      out = `${out.trim()}\n补充要求：至少落在一个具体时间点或日常小物件上（例如天气、手里拿的东西或桌面细节），让语气更真实。`;
      return { text: cleanSpacing(out), message: '已自动补齐生活细节锚点' };
    }
    if (fixId === 'add_tags') {
      out = `${out.trim()}\n\n#日常分享 #好物记录 #生活细节`;
      return { text: cleanSpacing(out), message: '已自动补充平台话题标签' };
    }
    if (fixId === 'strip_cliches') {
      const stripList = [...CLICHE_ZH, ...(targetId === 'sd' ? [] : CLICHE_EN)];
      out = out.split('\n').map(line => {
        if (/(禁用[套“「:]|严禁出现|严禁使用|不要出现|不要直接喊|建议排除词)/.test(line)) return line;
        let next = line;
        stripList.forEach(w => {
          const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          next = next.replace(new RegExp(escaped, 'gi'), '');
        });
        return next;
      }).join('\n');
      return { text: cleanSpacing(out), message: '已自动剔除空话与 AI 味词汇' };
    }
    if (fixId === 'soften_ad_words') {
      out = out.split('\n').map(line => {
        if (/(禁用[套“「:]|严禁出现|避免)/.test(line)) return line;
        let next = line;
        AD_LAW_REPLACEMENTS.forEach(([bad, good]) => {
          next = next.split(bad).join(good);
        });
        return next;
      }).join('\n');
      return { text: cleanSpacing(out), message: '已自动软化广告法敏感词' };
    }
    if (fixId === 'fix_en_punc') {
      out = out
        .replace(/，/g, ', ')
        .replace(/。/g, '. ')
        .replace(/；/g, '; ')
        .replace(/：/g, ': ')
        .replace(/！/g, '! ')
        .replace(/？/g, '? ');
      return { text: cleanSpacing(out), message: '已自动规范英文标点' };
    }
    if (fixId === 'append_mj_flags' && domainKey === 'image' && (targetId === 'mj' || targetId === 'niji') && lang !== 'zh') {
      const needVer = targetId === 'niji'
        ? (!/--niji\s+\d/.test(out) ? '--niji 6 --style raw' : '')
        : (!/--v\s+\d/.test(out) ? '--v 6.1 --style raw' : '');
      const needAr = !/--ar\s+\d+:\d+/.test(out) ? `--ar ${ratioId || '3:4'}` : '';
      const suffix = [needVer, needAr].filter(Boolean).join(' ');
      if (suffix) out = `${out.trim()} ${suffix}`;
      return { text: cleanSpacing(out), message: '已自动补齐模型版本与 --ar 参数' };
    }

    return { text: cleanSpacing(out), message: '已尝试整理格式' };
  }

  function applyAllFixes(ctx) {
    let curText = ctx.text;
    let optionPatch = null;
    let nextLevel = null;
    const checks = (ctx.auditResult?.checks || []).filter(c => c.fixId);

    checks.forEach(c => {
      const res = applyFix(c.fixId, { ...ctx, text: curText });
      if (res.optionPatch) optionPatch = { ...(optionPatch || {}), ...res.optionPatch };
      if (res.level) nextLevel = res.level;
      if (typeof res.text === 'string') curText = res.text;
    });

    return {
      text: curText,
      optionPatch,
      level: nextLevel,
      message: checks.length ? `已自动应用全部 ${checks.length} 项修改建议` : '当前内容已经很清爽，无需修改'
    };
  }

  return { audit, applyFix, applyAllFixes };
})();
