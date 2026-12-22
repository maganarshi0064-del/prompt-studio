// API 词库扩充器：自动兼容 Google AI Studio (AIza...) 与 Vertex AI Express (AQ....) Key，专门用于按需扩充本地词库
window.ApiLexiconEnricher = (function () {
  const API_CFG_KEY = 'prompt_studio_api_cfg_v1';

  function loadConfig() {
    try {
      const raw = localStorage.getItem(API_CFG_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      apiKey: '',
      model: 'gemini-2.5-flash',
      useServerProxy: true
    };
  }

  function saveConfig(cfg) {
    try { localStorage.setItem(API_CFG_KEY, JSON.stringify(cfg)); } catch (_) {}
  }

  function buildPrompt(domain, topic) {
    return [
      '你是一个专业的提示词词库构建专家。请为指定领域和主题生成可直接写入本地词库的结构化 JSON（不要输出 markdown 代码块，仅输出合法 JSON）：',
      '{',
      '  "scenePack": {',
      '    "id": "简短英文ID",',
      '    "label": "主题名称(中文，4-10字)",',
      '    "keywords": ["关键词1", "关键词2", "关键词3", "关键词4"],',
      '    "subjectZh": "主体与动态/核心卖点/角色设定描写(中文，60-120字)",',
      '    "subjectEn": "English equivalent for video/image (empty string for marketing/story)",',
      '    "envZh": "环境光影/受众痛点/世界观氛围(中文，50-100字)",',
      '    "envEn": "English equivalent (or empty string)",',
      '    "beatsZh": "分镜节奏/构图要点/转化框架/起承转合(中文，50-100字)",',
      '    "beatsEn": "English equivalent (or empty string)",',
      '    "microZh": "深度专业细节(微观物理/潜台词/漏斗钩子，中文，50-100字)",',
      '    "microEn": "English equivalent (or empty string)",',
      '    "extraZh": "音效/负面提示词/进阶追问话术(中文)",',
      '    "extraEn": "English equivalent (or empty string)"',
      '  },',
      '  "boosters": [',
      '    { "id": "英文id1", "zh": "加料标签1(4-10字)", "en": "concise English modifier" },',
      '    { "id": "英文id2", "zh": "加料标签2(4-10字)", "en": "concise English modifier" },',
      '    { "id": "英文id3", "zh": "加料标签3(4-10字)", "en": "concise English modifier" }',
      '  ]',
      '}',
      '',
      `领域：${domain}`,
      `主题：${topic}`
    ].join('\n');
  }

  function getDirectEndpoint(apiKey, model) {
    const encodedModel = encodeURIComponent(model);
    const encodedKey = encodeURIComponent(apiKey);
    if (apiKey.startsWith('AQ.')) {
      return `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodedModel}:generateContent?key=${encodedKey}`;
    }
    return `https://generativelanguage.googleapis.com/v1beta/models/${encodedModel}:generateContent?key=${encodedKey}`;
  }

  async function enrich({ domain, topic }) {
    const cfg = loadConfig();
    const cleanTopic = (topic || '').trim();
    if (!cleanTopic) throw new Error('请先输入想补充进词库的主题（如：敦煌大漠汉服、宠物智能喂食器）');

    const isStaticHost = /\.github\.io$/i.test(location.hostname) || location.protocol === 'file:';

    // 1. Try local Node server proxy when running on a dynamic server
    if (!isStaticHost && cfg.useServerProxy && /^https?:/.test(location.protocol)) {
      try {
        const resp = await fetch('/api/lexicon/enrich', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            domain,
            topic: cleanTopic,
            apiKey: cfg.apiKey,
            model: cfg.model || 'gemini-2.5-flash'
          })
        });
        if (resp.status !== 404) {
          const data = await resp.json();
          if (!resp.ok) throw new Error(data.error || `服务端返回错误 (${resp.status})`);
          return data.result;
        }
      } catch (err) {
        if (!cfg.apiKey) throw err;
      }
    }

    // 2. Direct browser call (GitHub Pages / static hosting)
    if (!cfg.apiKey) {
      throw new Error('请先在上方填入你的 Gemini API Key（支持 AIza... 与 AQ....），仅在点击「用 API 生成新词条」时才会消耗 1 次调用。');
    }

    const model = cfg.model || 'gemini-2.5-flash';
    const endpoint = getDirectEndpoint(cfg.apiKey, model);
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: buildPrompt(domain, cleanTopic) }] }],
        generationConfig: { temperature: 0.7, responseMimeType: 'application/json' }
      })
    });

    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data?.error?.message || `API 调用失败 (${resp.status})`);
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    return JSON.parse(cleaned);
  }

  return { loadConfig, saveConfig, enrich };
})();
