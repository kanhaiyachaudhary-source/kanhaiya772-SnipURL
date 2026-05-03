import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { getSession } from "@/lib/auth";
import { generateJSON } from "@/lib/hf";

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Fetch user's links
    const { data: links } = await supabase
      .from("links")
      .select("*")
      .eq("user_id", session.userId)
      .order("clicks", { ascending: false });

    if (!links || links.length === 0) {
      return NextResponse.json({
        total_links: 0,
        total_clicks: 0,
        summary: "You haven't created any links yet. Start shortening URLs to get insights!",
        top_performers: [],
        observations: [],
        suggestions: ["Create your first short link", "Try AI Auto-Slug for memorable URLs"],
      });
    }

    // Compute stats
    const totalClicks = links.reduce((s, l) => s + (l.clicks || 0), 0);
    const avgClicks = links.length ? Math.round(totalClicks / links.length) : 0;
    const top5 = links.slice(0, 5);
    const zeroClicks = links.filter((l) => l.clicks === 0).length;
    const oldestLink = links.reduce((oldest, l) =>
      new Date(l.created_at) < new Date(oldest.created_at) ? l : oldest, links[0]
    );

    // Build link summary for AI
    const linksList = links
      .slice(0, 50)
      .map((l) => `- ${l.slug} → ${l.original_url} (${l.clicks} clicks${l.title ? `, "${l.title}"` : ""})`)
      .join("\n");

    const result = await generateJSON(
      `You are a link analytics AI. Analyze a user's URL shortener portfolio and identify patterns.`,
      `User's links (${links.length} total, ${totalClicks} total clicks):
${linksList}

Stats:
- Total links: ${links.length}
- Total clicks: ${totalClicks}
- Average clicks per link: ${avgClicks}
- Links with 0 clicks: ${zeroClicks}
- Top 5 performers: ${top5.map((l) => `${l.slug} (${l.clicks})`).join(", ")}

Return JSON:
{
  "summary": "2-3 sentence high-level summary of the user's link portfolio",
  "observations": [
    "specific observation about pattern in the data (e.g. 'Most clicks come from GitHub links')",
    "another observation"
  ],
  "categories": [
    {"category": "category name (e.g. GitHub, Documentation, Social)", "count": 5, "total_clicks": 120}
  ],
  "suggestions": [
    "actionable suggestion 1",
    "actionable suggestion 2"
  ]
}

Be specific. Reference actual slugs/URLs. Look at domains, patterns, click distributions.`
    );

    return NextResponse.json({
      total_links: links.length,
      total_clicks: totalClicks,
      avg_clicks: avgClicks,
      zero_click_links: zeroClicks,
      top_performers: top5.map((l) => ({
        slug: l.slug,
        url: l.original_url,
        clicks: l.clicks,
        title: l.title,
      })),
      summary: result.summary || "",
      observations: result.observations || [],
      categories: result.categories || [],
      suggestions: result.suggestions || [],
    });
  } catch (e: any) {
    console.error("[ai/insights] error:", e);
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 });
  }
}
