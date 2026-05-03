import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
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

    // Step 1: Fetch the page content
    const page = await fetchPageContent(normalizedUrl);

    // Step 2: AI generates 3-5 slug suggestions
    const result = await generateJSON(
      `You are a URL slug generator. Create memorable, short slugs (3-15 chars, lowercase, alphanumeric + hyphens only) based on the destination.`,
      `Destination URL: ${normalizedUrl}
Page title: ${page.title || "(unknown)"}
Page description: ${page.description || "(none)"}

Return JSON:
{
  "suggestions": [
    {"slug": "suggested-slug", "reason": "why this is memorable"}
  ]
}

Rules:
- 3-5 suggestions
- Each slug: 3-15 chars, lowercase letters/numbers/hyphens only
- Make them memorable and relevant to the content
- No spaces, no special chars
- First suggestion should be the BEST/shortest`
    );

    // Sanitize slugs
    const suggestions = (result.suggestions || [])
      .map((s: any) => ({
        slug: String(s.slug || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 15),
        reason: String(s.reason || "").slice(0, 100),
      }))
      .filter((s: any) => s.slug.length >= 3);

    // Check which slugs are already taken
    if (suggestions.length > 0) {
      const slugList = suggestions.map((s: any) => s.slug);
      const { data: existing } = await supabase
        .from("links")
        .select("slug")
        .in("slug", slugList);
      const taken = new Set((existing || []).map((e) => e.slug));
      suggestions.forEach((s: any) => {
        s.available = !taken.has(s.slug);
      });
    }

    return NextResponse.json({
      suggestions,
      page: { title: page.title, description: page.description },
    });
  } catch (e: any) {
    console.error("[ai/auto-slug] error:", e);
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 });
  }
}
