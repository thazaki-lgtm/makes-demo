// Vercel のサーバーレス関数：画面からの依頼を Claude API に中継する
// 環境変数 ANTHROPIC_API_KEY が未設定のときは、画面側がサンプル回答に切り替わる
// 任意：DEMO_KEY を設定すると、URL に ?key=（同じ値）を付けて開いた人だけがAIを使える
module.exports = async (req, res) => {
  const key = process.env.ANTHROPIC_API_KEY;
  const demoKey = process.env.DEMO_KEY;
  const allowed = !demoKey || req.headers['x-demo-key'] === demoKey;

  if (req.method === 'GET') {
    return res.status(200).json({ ai: Boolean(key) && allowed });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  if (!key) return res.status(503).json({ error: 'no_api_key' });
  if (!allowed) return res.status(401).json({ error: 'unauthorized' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const prompt = body.prompt;
  if (typeof prompt !== 'string' || !prompt || prompt.length > 20000) {
    return res.status(400).json({ error: 'bad_request' });
  }
  const content = body.json
    ? prompt + '\n\nJSONのみを出力し、前後に説明文やコードブロックの記号を付けないこと。'
    : prompt;

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
        max_tokens: 1500,
        messages: [{ role: 'user', content }]
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'upstream_error', status: r.status });
    const data = await r.json();
    const text = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(500).json({ error: 'server_error' });
  }
};
