export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, {headers: {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'*'}});
    }
    if (request.method !== 'POST') return new Response('Method Not Allowed', {status: 405});
    const url = new URL(request.url);
    const target = url.searchParams.get('t') || 'groq';
    let apiBase, apiKey;
    if (target === 'groq') { apiBase = 'https://api.groq.com/openai/v1'; apiKey = env.GROQ_KEY; }
    else if (target === 'gemini') { apiBase = 'https://generativelanguage.googleapis.com/v1beta/openai'; apiKey = env.GEMINI_KEY; }
    else return new Response('Unknown', {status: 400});
    const path = url.searchParams.get('path') || '/chat/completions';
    const headers = new Headers(request.headers);
    headers.set('Authorization', 'Bearer ' + apiKey);
    headers.delete('Host');
    const resp = await fetch(apiBase + path, {method:'POST', headers, body: await request.text()});
    return new Response(await resp.text(), {status: resp.status, headers: {'Content-Type': resp.headers.get('Content-Type')||'application/json','Access-Control-Allow-Origin':'*'}});
  }
};
