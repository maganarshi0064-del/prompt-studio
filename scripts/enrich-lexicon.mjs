import fs from 'fs';
import path from 'path';

const LEXICON_FILE = path.resolve(process.cwd(), 'data/custom-lexicon.json');
const apiKey = (process.env.GEMINI_API_KEY || '').trim();
const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
const domain = (process.env.ENRICH_DOMAIN || 'video').trim();
const topicsRaw = (process.env.ENRICH_TOPICS || '').trim();

const VALID_DOMAINS = ['video', 'image', 'marketing', 'story'];
if (!VALID_DOMAINS.includes(domain)) {
  console.error(`Invalid domain: ${domain}. Must be one of ${VALID_DOMAINS.join(', ')}`);
  process.exit(1);
}
if (!apiKey) {
  console.error('Missing GEMINI_API_KEY secret.');
  process.exit(1);
}

const topics = topicsRaw.split(/[,，、;\n]+/).map(s => s.trim()).filter(Boolean);
if (!topics.length) {
  console.error('No topics provided in ENRICH_TOPICS.');
  process.exit(1);
}

function getEndpoint(mdl) {
  const m = encodeURIComponent(mdl);
  return `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`;
}

function buildPrompt(dom, topic) {
  return [
    '你是一个专业的提示词词库构建专家。请为指定领域和主题生成可直接写入网站共享词库的结构化 JSON（不要输出 markdown 代码块，仅输出合法 JSON）：',
    '{',
    '  "scenePack": {',
    '    "id": "简短英文下划线ID",',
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
    `领域：${dom}`,
    `主题：${topic}`
  ].join('\n');
}

async function fetchTopicEntry(dom, topic) {
  const candidates = [model, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-4-hydrogen']
    .filter((v, i, a) => v && a.indexOf(v) === i);

  let lastError;
  for (const mdl of candidates) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const endpoint = getEndpoint(mdl);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: buildPrompt(dom, topic) }] }],
          generationConfig: { temperature: 0.7, responseMimeType: 'application/json' }
        })
      });
      const data = await res.json();
      if (res.ok) {
        console.log(`  ✓ Used model: ${mdl}`);
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        return JSON.parse(cleaned);
      }
      const msg = data?.error?.message || `API HTTP ${res.status}`;
      lastError = new Error(`[${mdl}] ${msg}`);
      console.warn(`  ! Attempt ${attempt} on ${mdl} failed: ${msg}`);
      if (res.status === 503 || res.status === 429 || /high demand/i.test(msg)) {
        await new Promise(r => setTimeout(r, 2500));
        continue;
      }
      break;
    }
  }
  throw lastError;
}

const lexicon = JSON.parse(fs.readFileSync(LEXICON_FILE, 'utf8'));
if (!lexicon[domain]) lexicon[domain] = { scenePacks: [], boosters: [] };

let addedCount = 0;
for (const topic of topics) {
  console.log(`Enriching [${domain}] topic: ${topic} ...`);
  const parsed = await fetchTopicEntry(domain, topic);

  if (parsed?.scenePack?.label) {
    const pack = {
      ...parsed.scenePack,
      id: parsed.scenePack.id || `gh_${Date.now()}_${addedCount}`,
      isSharedCloud: true,
      keywords: Array.isArray(parsed.scenePack.keywords) && parsed.scenePack.keywords.length
        ? parsed.scenePack.keywords
        : [topic]
    };
    lexicon[domain].scenePacks = [
      pack,
      ...lexicon[domain].scenePacks.filter(p => p.id !== pack.id && p.label !== pack.label)
    ];
    addedCount++;
    console.log(`  + Added scenePack: ${pack.label}`);
  }

  if (Array.isArray(parsed?.boosters)) {
    const existing = new Set(lexicon[domain].boosters.map(b => b.zh));
    for (const [idx, b] of parsed.boosters.entries()) {
      if (!b?.zh || existing.has(b.zh)) continue;
      lexicon[domain].boosters.push({
        id: b.id || `gb_${Date.now()}_${idx}`,
        zh: b.zh,
        en: b.en || b.zh,
        isSharedCloud: true
      });
      existing.add(b.zh);
    }
  }
}

fs.writeFileSync(LEXICON_FILE, JSON.stringify(lexicon, null, 2) + '\n', 'utf8');
console.log(`Done. Added/updated ${addedCount} topic(s) in data/custom-lexicon.json`);
