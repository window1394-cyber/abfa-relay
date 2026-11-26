export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: corsHeaders,
      });
    }

    const auth = request.headers.get("Authorization");
    if (auth !== `Bearer ${env.WORKER_TOKEN}`) {
      return new Response("Unauthorized", {
        status: 401,
        headers: corsHeaders,
      });
    }

    const url = new URL(request.url);
    const target = url.searchParams.get("t") || "groq";

    let apiBase;
    let apiKey;

    if (target === "groq") {
      apiBase = "https://api.groq.com/openai/v1";
      apiKey = env.GROQ_KEY;
    } else if (target === "gemini") {
      apiBase = "https://generativelanguage.googleapis.com/v1beta/openai";
      apiKey = env.GEMINI_KEY;
    } else {
      return new Response("Unknown", {
        status: 400,
        headers: corsHeaders,
      });
    }

    if (!apiKey) {
      return new Response("API key not configured", {
        status: 500,
        headers: corsHeaders,
      });
    }

    const path = url.searchParams.get("path") || "/chat/completions";
    const headers = new Headers(request.headers);

    headers.set("Authorization", `Bearer ${apiKey}`);
    headers.delete("Host");

    try {
      const response = await fetch(apiBase + path, {
        method: "POST",
        headers,
        body: await request.text(),
      });

      return new Response(await response.text(), {
        status: response.status,
        headers: {
          ...corsHeaders,
          "Content-Type":
            response.headers.get("Content-Type") || "application/json",
        },
      });
    } catch (error) {
      return new Response("Upstream request failed", {
        status: 502,
        headers: corsHeaders,
      });
    }
  },
};
