/**
 * Speed Reader AI — Compression Engine
 * Optional AI compression via Groq API. Heuristic fallback when no API key.
 */
(function () {
  const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

  function heuristicCompress(text) {
    if (typeof text !== 'string') return text;
    return text
      .replace(/\s+/g, ' ')
      .replace(/\b(very|really|quite|extremely|absolutely)\s+/gi, ' ')
      .replace(/\bin order to\b/gi, 'to')
      .replace(/\bdue to the fact that\b/gi, 'because')
      .replace(/\s+/g, ' ')
      .trim();
  }

  async function compressWithGroq(text, apiKey) {
    if (!apiKey || !text) return heuristicCompress(text);
    try {
      const res = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [{
            role: 'user',
            content: 'Compress this text by 20-40%, remove filler, keep meaning. Output only the compressed text, no explanation:\n\n' + text.slice(0, 8000)
          }],
          max_tokens: 2000,
          temperature: 0.3
        })
      });
      if (!res.ok) throw new Error('Groq API error');
      const data = await res.json();
      const compressed = data.choices?.[0]?.message?.content?.trim();
      return compressed || heuristicCompress(text);
    } catch (_) {
      return heuristicCompress(text);
    }
  }

  function compress(text, apiKey) {
    if (apiKey) return compressWithGroq(text, apiKey);
    return Promise.resolve(heuristicCompress(text));
  }

  if (typeof window !== 'undefined') {
    window.SpeedReaderCompressionEngine = { compress, heuristicCompress, compressWithGroq };
  }
})();
