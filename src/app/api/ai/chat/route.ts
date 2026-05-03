import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { supabase } from "@/lib/supabase";
import { getSession } from "@/lib/auth";
import { generateJSON, fetchPageContent } from "@/lib/hf";

export const maxDuration = 45;

/**
 * Agentic chatbot that can:
 * - List/search/filter the user's links
 * - Show stats and top performers
 * - CREATE new short links
 * - DELETE existing links (with confirmation)
 * - Answer questions about link patterns
 *
 * Uses a function-calling pattern: AI returns a tool call as JSON,
 * we execute it server-side, and provide the result back.
 */

type ToolName =
  | "list_links"
  | "search_links"
  | "get_stats"
  | "create_link"
  | "delete_link"
  | "respond";

interface ToolCall {
  tool: ToolName;
  parameters: any;
  message?: string;  // optional message to show alongside the tool result
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { message, history = [] } = await req.json();
    if (!message) return NextResponse.json({ error: "message required" }, { status: 400 });

    // Get user's link summary for context (cheaper than passing everything)
    const { data: linkCount } = await supabase
      .from("links")
      .select("id", { count: "exact", head: true })
      .eq("user_id", session.userId);

    // Step 1: AI decides which tool to use
    const decision = await decideTool(message, history, session.username);

    // Step 2: Execute the tool
    let toolResult: any = null;
    let actionTaken = "";

    switch (decision.tool) {
      case "list_links": {
        const { limit = 10, sortBy = "created_at" } = decision.parameters;
        const { data } = await supabase
          .from("links")
          .select("*")
          .eq("user_id", session.userId)
          .order(sortBy === "clicks" ? "clicks" : "created_at", { ascending: false })
          .limit(Math.min(limit, 50));
        toolResult = { links: data || [], count: data?.length || 0 };
        break;
      }

      case "search_links": {
        const { query = "" } = decision.parameters;
        const q = String(query).toLowerCase();
        const { data } = await supabase
          .from("links")
          .select("*")
          .eq("user_id", session.userId)
          .order("clicks", { ascending: false });
        const filtered = (data || []).filter((l) =>
          l.slug.toLowerCase().includes(q) ||
          l.original_url.toLowerCase().includes(q) ||
          (l.title || "").toLowerCase().includes(q)
        );
        toolResult = { links: filtered.slice(0, 20), count: filtered.length, query: q };
        break;
      }

      case "get_stats": {
        const { data: all } = await supabase.from("links").select("*").eq("user_id", session.userId);
        const links = all || [];
        const totalClicks = links.reduce((s, l) => s + (l.clicks || 0), 0);
        const top = [...links].sort((a, b) => (b.clicks || 0) - (a.clicks || 0)).slice(0, 3);
        toolResult = {
          total_links: links.length,
          total_clicks: totalClicks,
          avg_clicks: links.length ? Math.round(totalClicks / links.length) : 0,
          zero_click_count: links.filter((l) => l.clicks === 0).length,
          top_3: top,
        };
        break;
      }

      case "create_link": {
        const { url, custom_slug, title } = decision.parameters;
        if (!url) {
          toolResult = { error: "URL is required to create a link" };
          break;
        }
        let normalizedUrl = String(url).trim();
        if (!/^https?:\/\//i.test(normalizedUrl)) normalizedUrl = "https://" + normalizedUrl;
        try { new URL(normalizedUrl); } catch {
          toolResult = { error: `Invalid URL: ${url}` };
          break;
        }

        // Determine slug
        let slug = String(custom_slug || "").toLowerCase().replace(/[^a-z0-9_-]/g, "");
        if (slug && (slug.length < 3 || slug.length > 32)) {
          toolResult = { error: "Slug must be 3-32 characters" };
          break;
        }
        if (slug) {
          const { data: existing } = await supabase.from("links").select("id").eq("slug", slug).maybeSingle();
          if (existing) {
            toolResult = { error: `Slug "${slug}" is already taken. Pick another.` };
            break;
          }
        } else {
          // Auto-generate
          for (let i = 0; i < 5; i++) {
            slug = nanoid(7);
            const { data } = await supabase.from("links").select("id").eq("slug", slug).maybeSingle();
            if (!data) break;
          }
        }

        // Try to fetch title if not provided
        let finalTitle = title;
        if (!finalTitle) {
          const page = await fetchPageContent(normalizedUrl);
          finalTitle = page.title?.slice(0, 100) || "";
        }

        const { data: newLink, error } = await supabase
          .from("links")
          .insert({
            user_id: session.userId,
            slug,
            original_url: normalizedUrl,
            title: finalTitle || "",
          })
          .select()
          .single();

        if (error) {
          toolResult = { error: error.message };
        } else {
          toolResult = { success: true, link: newLink };
          actionTaken = "create";
        }
        break;
      }

      case "delete_link": {
        const { slug } = decision.parameters;
        if (!slug) {
          toolResult = { error: "Need to know which slug to delete" };
          break;
        }
        const { data: link } = await supabase
          .from("links")
          .select("*")
          .eq("user_id", session.userId)
          .eq("slug", slug)
          .maybeSingle();
        if (!link) {
          toolResult = { error: `No link found with slug "${slug}"` };
          break;
        }
        await supabase.from("links").delete().eq("id", link.id);
        toolResult = { success: true, deleted: link };
        actionTaken = "delete";
        break;
      }

      case "respond":
      default:
        toolResult = null;
        break;
    }

    // Step 3: AI formats the final response based on the tool result
    const reply = await formatReply(message, decision, toolResult, session.username);

    return NextResponse.json({
      message: reply,
      tool_used: decision.tool,
      action_taken: actionTaken,
      data: toolResult,
    });
  } catch (e: any) {
    console.error("[ai/chat] error:", e);
    return NextResponse.json({ error: e.message || "Chat failed" }, { status: 500 });
  }
}

/**
 * Step 1: AI decides which tool to use based on user message
 */
async function decideTool(
  message: string,
  history: { role: string; content: string }[],
  username: string
): Promise<ToolCall> {
  const recentHistory = history.slice(-4).map((m) => `${m.role}: ${m.content}`).join("\n");

  const result = await generateJSON(
    `You are a tool router for a URL shortener chatbot. Pick the right tool for the user's intent.

Available tools:
1. "list_links" — show user's links. Parameters: { limit: number (default 10, max 50), sortBy: "clicks" | "created_at" }
2. "search_links" — search/filter links by keyword. Parameters: { query: string }
3. "get_stats" — show overall stats (total clicks, top performers, etc). No parameters needed.
4. "create_link" — CREATE a new short link. Parameters: { url: string (required), custom_slug?: string, title?: string }
5. "delete_link" — DELETE an existing link by its slug. Parameters: { slug: string (required) }
6. "respond" — for greetings, questions about features, or anything that doesn't need data. No parameters.

Pick exactly ONE tool. For ambiguous requests, default to "respond" and ask for clarification.`,
    `Chat history:
${recentHistory || "(empty)"}

User (${username}) says: "${message}"

Return JSON:
{
  "tool": "list_links" | "search_links" | "get_stats" | "create_link" | "delete_link" | "respond",
  "parameters": { ... }
}

Examples:
- "show me my links" → list_links, {}
- "top 5 by clicks" → list_links, { limit: 5, sortBy: "clicks" }
- "any github links?" → search_links, { query: "github" }
- "how am I doing?" → get_stats, {}
- "make a short link for huggingface.co/blog called hf" → create_link, { url: "huggingface.co/blog", custom_slug: "hf" }
- "shorten github.com/anthropic" → create_link, { url: "github.com/anthropic" }
- "delete my hf link" → delete_link, { slug: "hf" }
- "hi" → respond, {}
- "what can you do?" → respond, {}`
  );

  return {
    tool: result.tool || "respond",
    parameters: result.parameters || {},
  };
}

/**
 * Step 2: Format the final natural-language reply
 */
async function formatReply(
  userMessage: string,
  decision: ToolCall,
  toolResult: any,
  username: string
): Promise<string> {
  const baseSystem = `You are SnipURL's friendly AI assistant for ${username}. You help manage URL short links.
Be concise, warm, and helpful. Use markdown for clarity. Don't be verbose. Use emojis sparingly (1-2 max per response).`;

  // Pure conversational (no tool was used)
  if (decision.tool === "respond" || !toolResult) {
    const reply = await generateJSON(
      baseSystem,
      `User said: "${userMessage}"

Reply briefly and helpfully. If they're asking what you can do, mention you can:
- List/search their links
- Show stats and top performers
- Create new short links
- Delete links
Don't dump all features unless they ask. For greetings, be friendly.

Return JSON: { "reply": "your response" }`
    );
    return reply.reply || "Hi! How can I help?";
  }

  // Format tool results into natural reply
  const resultJson = JSON.stringify(toolResult).slice(0, 3000);

  const reply = await generateJSON(
    baseSystem,
    `User asked: "${userMessage}"
Tool used: ${decision.tool}
Tool result: ${resultJson}

Format a natural, helpful reply based on the tool result.

Rules:
- For list_links/search_links: show the links as a markdown list with slug, URL (truncated), and click count
- For get_stats: present numbers cleanly with markdown
- For create_link success: celebrate briefly, show the new short URL
- For delete_link success: confirm deletion
- For errors: be apologetic and explain
- Keep response short (max 5-6 lines unless showing a list of links)
- Format slugs in code: \`slug-name\`
- Don't repeat the data verbatim — summarize it

Return JSON: { "reply": "formatted markdown reply" }`
  );

  return reply.reply || "Done!";
}
