const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const PUBLIC_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 512 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch (err) { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

async function handleEnrichLexicon(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { error: err.message });
  }

  const apiKey = (body.apiKey || process.env.GEMINI_API_KEY || '').trim();
  const model = (body.model || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
  const domain = String(body.domain || 'video');
  const topic = String(body.topic || '').trim();

  if (!topic) {
    return sendJson(res, 400, { error: '请先输入想扩充词库的主题或关键词' });
  }
  if (!apiKey) {
    return sendJson(res, 400, { error: '未配置 Gemini API Key，请在「词库 & API 设置」中填入你的 Key。' });
  }

  const systemPrompt = [
    '你是一个专业的提示词词库构建专家。用户会提供一个创作领域（video/image/marketing/story）和一个主题关键词。',
    '请为该主题生成可直接加入本地提示词词库的结构化扩充词条，严格返回纯 JSON（不要 markdown 代码块），结构如下：',
    '{',
    '  "scenePack": {',
    '    "id": "简短英文ID",',
    '    "label": "主题名称(中文)",',
    '    "keywords": ["关键词1", "关键词2", "关键词3"],',
    '    "subjectZh": "主体与细节/核心卖点/角色设定描写(中文，60-120字)",',
    '    "subjectEn": "English equivalent for visual/video domains (or empty string for marketing/story)",',
    '    "envZh": "环境光影/场景痛点/世界观氛围描写(中文，50-100字)",',
    '    "envEn": "English equivalent (or empty string)",',
    '    "beatsZh": "分镜节奏/构图要点/转化框架/情节冲突建议(中文，50-100字)",',
    '    "beatsEn": "English equivalent (or empty string)",',
    '    "microZh": "深度专业细节(微观质感/潜台词/漏斗钩子，中文，50-100字)",',
    '    "microEn": "English equivalent (or empty string)",',
    '    "extraZh": "音效/负面词/追问话术建议(中文)",',
    '    "extraEn": "English equivalent (or empty string)"',
    '  },',
    '  "boosters": [',
    '    { "id": "英文id1", "zh": "加料标签1(4-10字)", "en": "concise English prompt modifier" },',
    '    { "id": "英文id2", "zh": "加料标签2(4-10字)", "en": "concise English prompt modifier" },',
    '    { "id": "英文id3", "zh": "加料标签3(4-10字)", "en": "concise English prompt modifier" }',
    '  ]',
    '}'
  ].join('\n');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [{ text: `${systemPrompt}\n\n领域：${domain}\n主题：${topic}` }]
        }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json'
        }
      })
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      return sendJson(res, upstream.status, {
        error: data?.error?.message || `API 请求失败 (${upstream.status})`
      });
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    return sendJson(res, 200, { ok: true, result: parsed });
  } catch (err) {
    return sendJson(res, 500, { error: `扩充词库失败：${err.message}` });
  }
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/healthz') {
    return sendJson(res, 200, { status: 'ok', hasServerKey: Boolean(process.env.GEMINI_API_KEY) });
  }
  if (urlPath === '/api/lexicon/enrich' && req.method === 'POST') {
    return handleEnrichLexicon(req, res);
  }

  let filePath = path.join(PUBLIC_DIR, urlPath === '/' ? 'index.html' : urlPath);
  filePath = path.normalize(filePath);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not Found');
    }
    const ext = path.extname(filePath);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(content);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Prompt Studio modular server running at http://localhost:${PORT}`);
});
