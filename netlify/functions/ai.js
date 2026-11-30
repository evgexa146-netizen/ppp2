export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      },
      body: ''
    };
  }

  try {
    const { apiKey, systemPrompt, userPrompt } = JSON.parse(event.body || '{}');
    const cleanKey = (apiKey || process.env.OPENROUTER_API_KEY || '').replace(/[^\x21-\x7E]/g, '');

    if (!cleanKey) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Ключ не передан. Вставь sk-or-v1-... в Настройках' })
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8500);

    try {
      const res = await fetch('https://openrouter.ai', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + cleanKey,
          'HTTP-Referer': 'https://netlify.app',
          'X-Title': 'MyVibeApp'
        },
        body: JSON.stringify({
          model: 'google/gemma-3-27b-it:free',
          max_tokens: 600,
          messages: [
            { role: 'system', content: systemPrompt || 'Ты весёлый друг.' },
            { role: 'user', content: userPrompt || 'Привет!' }
          ],
          temperature: 0.9
        })
      });

      clearTimeout(timer);
      const raw = await res.text();

      if (!res.ok) {
        return {
          statusCode: 200,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'OpenRouter ' + res.status + ': ' + raw.slice(0, 120) })
        };
      }

      const data = JSON.parse(raw);
      const msg = Array.isArray(data.choices) ? data.choices.at(0)?.message : null;
      const reply = (msg?.content || msg?.reasoning || '').trim();

      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reply ? { reply, model: data.model || 'gemma-3-27b' } : { error: 'Пустой ответ: ' + raw.slice(0, 100) })
      };
    } catch (fetchErr) {
      clearTimeout(timer);
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Таймаут OpenRouter: ' + (fetchErr.message || 'попробуй ещё раз') })
      };
    }
  } catch (err) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Ошибка: ' + (err.message || 'unknown') })
    };
  }
}
export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      },
      body: ''
    };
  }

  try {
    const { apiKey, systemPrompt, userPrompt } = JSON.parse(event.body || '{}');
    const cleanKey = (apiKey || process.env.OPENROUTER_API_KEY || '').replace(/[^\x21-\x7E]/g, '');

    if (!cleanKey) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Ключ не передан. Вставь sk-or-v1-... в Настройках' })
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch('https://openrouter.ai', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + cleanKey,
          'HTTP-Referer': 'https://netlify.app',
          'X-Title': 'MyVibeApp'
        },
        body: JSON.stringify({
          model: 'openrouter/free',
          messages: [
            { role: 'system', content: systemPrompt || 'Ты весёлый друг.' },
            { role: 'user', content: userPrompt || 'Привет!' }
          ],
          temperature: 0.9
        })
      });

      clearTimeout(timer);
      const raw = await res.text();

      if (!res.ok) {
        return {
          statusCode: 200,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'OpenRouter ' + res.status + ': ' + raw.slice(0, 120) })
        };
      }

      const data = JSON.parse(raw);
      const reply = Array.isArray(data.choices) && data.choices.at(0)?.message?.content
        ? data.choices.at(0).message.content.trim()
        : '';

      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reply ? { reply, model: data.model || 'openrouter/free' } : { error: 'Пустой ответ от модели' })
      };
    } catch (fetchErr) {
      clearTimeout(timer);
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Таймаут OpenRouter: ' + (fetchErr.message || 'попробуй ещё раз') })
      };
    }
  } catch (err) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Ошибка: ' + (err.message || 'unknown') })
    };
  }
}
