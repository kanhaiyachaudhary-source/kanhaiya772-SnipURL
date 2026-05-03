import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { generateJSON, fetchPageContent } from "@/lib/hf";

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { url } = await req.json();
    if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 });

    let normalizedUrl = url.trim();
    if (!/^https?:\/\//i.test(normalizedUrl)) normalizedUrl = "https://" + normalizedUrl;

    // Fetch page content
    const page = await fetchPageContent(normalizedUrl);

    if (!page.title && !page.description && !page.content) {
      return NextResponse.json({
        title: "",
        summary: "",
        category: "Other",
        error: "Could not fetch page (may be blocked or down)",
      });
    }

    // AI generates clean title + summary
    const result = await generateJSON(
      `You are a smart link curator. Generate a concise, descriptive title and summary for a webpage.`,
      `URL: ${normalizedUrl}
Raw page title: ${page.title || "(none)"}
Description: ${page.description || "(none)"}
Content excerpt: ${page.content || "(none)"}

Return JSON:
{
  "title": "Clean, concise title (max 60 chars, no clickbait)",
  "summary": "1-2 sentence description of what this page is about (max 200 chars)",
  "category": "Documentation" | "Article" | "Product" | "Tool" | "Video" | "Code Repository" | "Social Media" | "News" | "Tutorial" | "Other"
}

Make the title human-friendly. Strip site names like "| Twitter" or "- YouTube" from titles.`
    );

    return NextResponse.json({
      title: (result.title || page.title || "").slice(0, 100),
      summary: (result.summary || page.description || "").slice(0, 300),
      category: result.category || "Other",
      raw: { title: page.title, description: page.description },
    });
  } catch (e: any) {
    console.error("[ai/title] error:", e);
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 });
  }
}
