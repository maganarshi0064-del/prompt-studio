import fs from 'fs';
import path from 'path';

const LEXICON_FILE = path.resolve(process.cwd(), 'data/custom-lexicon.json');
const apiKey = (process.env.GEMINI_API_KEY || '').trim();
const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
const requestedDomain = (process.env.ENRICH_DOMAIN || 'all').trim();
const topicsRaw = (process.env.ENRICH_TOPICS || '').trim();

const VALID_DOMAINS = ['video', 'image', 'marketing', 'story'];
const DOMAIN_LABELS = {
  video: '视频生成（电影/动画/写实/微距/创意短片）',
  image: '图像创作（摄影/插画/3D/海报/商业静物/国风）',
  marketing: '营销推广方案（小红书/抖音/公众号/电商/线下活动）',
  story: '故事创作（悬疑/治愈/科幻/奇幻/都市/古风）'
};

if (!apiKey) {
  console.error('Missing GEMINI_API_KEY secret.');
  process.exit(1);
}

function getEndpoint(mdl) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent`;
}

function buildPrompt(dom, topic, existingLabels) {
  const existingNote = existingLabels.length
    ? `以下主题已经存在，请务必避开重复：${existingLabels.join('、')}。`
    : '';
  const topicInstruction = topic
    ? `请围绕指定主题「${topic}」生成词条。`
    : `请自主构思 1 个当前热门、实用且高颜值的全新创作主题（贴合「${DOMAIN_LABELS[dom]}」领域，且不能与已有主题重复），并为其生成词条。`;

  return [
    '你是一个专业的提示词词库构建专家。请生成可直接写入网站共享词库的结构化 JSON（不要输出 markdown 代码块，仅输出合法 JSON）：',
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
    `领域：${dom}（${DOMAIN_LABELS[dom]}）`,
    topicInstruction,
    existingNote
  ].filter(Boolean).join('\n');
}

async function fetchTopicEntry(dom, topic, existingLabels) {
  const candidates = [model, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-4-hydrogen']
    .filter((v, i, a) => v && a.indexOf(v) === i);

  let lastError;
  for (const mdl of candidates) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const res = await fetch(getEndpoint(mdl), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: buildPrompt(dom, topic, existingLabels) }] }],
          generationConfig: { temperature: 0.8, responseMimeType: 'application/json' }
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
for (const d of VALID_DOMAINS) {
  if (!lexicon[d]) lexicon[d] = { scenePacks: [], boosters: [] };
}

const targetDomains = requestedDomain === 'all'
  ? VALID_DOMAINS
  : VALID_DOMAINS.includes(requestedDomain) ? [requestedDomain] : VALID_DOMAINS;

const manualTopics = topicsRaw.split(/[,，、;\n]+/).map(s => s.trim()).filter(Boolean);

let addedCount = 0;

for (const dom of targetDomains) {
  const existingLabels = (lexicon[dom].scenePacks || []).map(p => p.label).filter(Boolean);
  const topicsForDomain = manualTopics.length ? manualTopics : [''];

  for (const topic of topicsForDomain) {
    console.log(`Enriching [${dom}] ${topic ? `topic: ${topic}` : '(auto-discover new topic)'} ...`);
    const parsed = await fetchTopicEntry(dom, topic, existingLabels);

    if (parsed?.scenePack?.label) {
      const pack = {
        ...parsed.scenePack,
        id: parsed.scenePack.id || `auto_${dom}_${Date.now()}_${addedCount}`,
        isSharedCloud: true,
        keywords: Array.isArray(parsed.scenePack.keywords) && parsed.scenePack.keywords.length
          ? parsed.scenePack.keywords
          : [parsed.scenePack.label]
      };
      lexicon[dom].scenePacks = [
        pack,
        ...lexicon[dom].scenePacks.filter(p => p.id !== pack.id && p.label !== pack.label)
      ];
      existingLabels.push(pack.label);
      addedCount++;
      console.log(`  + Added scenePack: ${pack.label}`);
    }

    if (Array.isArray(parsed?.boosters)) {
      const existing = new Set((lexicon[dom].boosters || []).map(b => b.zh));
      for (const [idx, b] of parsed.boosters.entries()) {
        if (!b?.zh || existing.has(b.zh)) continue;
        lexicon[dom].boosters.push({
          id: b.id || `ab_${Date.now()}_${idx}`,
          zh: b.zh,
          en: b.en || b.zh,
          isSharedCloud: true
        });
        existing.add(b.zh);
      }
    }
  }
}

lexicon.updatedAt = new Date().toISOString().slice(0, 10);
fs.writeFileSync(LEXICON_FILE, JSON.stringify(lexicon, null, 2) + '\n', 'utf8');
console.log(`Done. Added/updated ${addedCount} topic(s) in data/custom-lexicon.json`);
