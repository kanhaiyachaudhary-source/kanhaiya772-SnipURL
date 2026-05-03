/**
 * Hugging Face integration for SnipURL
 * Powers AI auto-slug, title extraction, link insights, and the agentic chatbot
 */
const HF_TOKEN = process.env.HF_TOKEN!;
const CHAT_MODEL = "openai/gpt-oss-120b";

export async function generateChat(systemPrompt: string, userPrompt: string, maxTokens = 1024, temperature = 0.3): Promise<string> {
  if (!HF_TOKEN) throw new Error("HF_TOKEN not configured");
  const url = `https://router.huggingface.co/v1/chat/completions`;
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${HF_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: CHAT_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: maxTokens,
      temperature,
      stream: false,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`AI error (${res.status}): ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  return (data.choices?.[0]?.message?.content || "").trim();
}

export async function chatTurn(messages: { role: string; content: string }[], maxTokens = 800): Promise<string> {
  if (!HF_TOKEN) throw new Error("HF_TOKEN not configured");
  const url = `https://router.huggingface.co/v1/chat/completions`;
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${HF_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: CHAT_MODEL,
      messages,
      max_tokens: maxTokens,
      temperature: 0.4,
      stream: false,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`AI error (${res.status}): ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  return (data.choices?.[0]?.message?.content || "").trim();
}

export async function generateJSON(systemPrompt: string, userPrompt: string, maxTokens = 1500): Promise<any> {
  const fullSystem = `${systemPrompt}

CRITICAL: Respond with ONLY valid JSON. No markdown code fences, no explanation. Start with { and end with }.`;
  const text = await generateChat(fullSystem, userPrompt, maxTokens);
  let jsonStr = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  const start = jsonStr.indexOf("{");
  const end = jsonStr.lastIndexOf("}");
  if (start !== -1 && end !== -1) jsonStr = jsonStr.slice(start, end + 1);
  try {
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error("[generateJSON] Parse failed:", jsonStr.slice(0, 300));
    throw new Error("AI returned invalid JSON. Try again.");
  }
}

/**
 * Fetches webpage HTML to extract title/description for AI processing.
 * Returns clean text excerpt (max 3000 chars).
 */
export async function fetchPageContent(url: string): Promise<{ title: string; description: string; content: string }> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; SnipURL-Bot/1.0)",
        "Accept": "text/html,application/xhtml+xml",
      },
      redirect: "follow",
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return { title: "", description: "", content: "" };
    }

    const html = await res.text();
    // Extract <title>
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim().slice(0, 200) : "";

    // Extract meta description
    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i)
      || html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["']/i)
      || html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i);
    const description = descMatch ? descMatch[1].trim().slice(0, 300) : "";

    // Extract h1 + first paragraph as fallback content
    const h1Match = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
    const firstP = html.match(/<p[^>]*>([^<]+)<\/p>/i);
    const content = [h1Match?.[1], firstP?.[1]].filter(Boolean).join(" ").trim().slice(0, 2000);

    return { title, description, content };
  } catch (e) {
    return { title: "", description: "", content: "" };
  }
}
