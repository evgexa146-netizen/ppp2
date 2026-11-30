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
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Вставь ключ sk-or-v1-... в поле выше' })
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7500);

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
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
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

      if (reply) {
        return {
          statusCode: 200,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reply, model: data.model || 'openrouter/free' })
        };
      }

      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Пустой ответ от модели' })
      };
    } catch (fetchErr) {
      clearTimeout(timer);
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Таймаут или сеть: ' + (fetchErr.message || 'ошибка') })
      };
    }//
  } catch (err) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Ошибка функции: ' + (err.message || 'unknown') })
    };
  }
}
