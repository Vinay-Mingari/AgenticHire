const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function generateJson(prompt, schemaHint) {
  const providers = [
    process.env.GROQ_API_KEY && { url: GROQ_URL, key: process.env.GROQ_API_KEY, model: process.env.GROQ_MODEL || "llama-3.1-8b-instant" },
    process.env.OPENROUTER_API_KEY && { url: OPENROUTER_URL, key: process.env.OPENROUTER_API_KEY, model: process.env.OPENROUTER_MODEL || "openrouter/free" }
  ].filter(Boolean);

  for (const provider of providers) {
    try {
      const response = await fetch(provider.url, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${provider.key}`,
          "Content-Type": "application/json",
          ...(provider.url === OPENROUTER_URL ? { "HTTP-Referer": process.env.APP_URL || "http://localhost:3000", "X-Title": "AgenticHire" } : {})
        },
        body: JSON.stringify({
          model: provider.model,
          messages: [{ role: "system", content: `Return valid JSON only. ${schemaHint}` }, { role: "user", content: prompt }],
          response_format: { type: "json_object" },
          temperature: 0
        })
      });
      if (!response.ok) throw new Error(`LLM provider returned ${response.status}`);
      const payload = await response.json();
      return JSON.parse(payload.choices[0].message.content);
    } catch (error) {
      if (provider === providers.at(-1)) throw error;
    }
  }
  return null;
}
