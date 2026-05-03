import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { supabase } from "@/lib/supabase";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("links")
    .select("*")
    .eq("user_id", session.userId)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ links: data });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { original_url, custom_slug, title } = await req.json();

  // Validate URL
  if (!original_url) return NextResponse.json({ error: "URL required" }, { status: 400 });

  let normalizedUrl = original_url.trim();
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    normalizedUrl = "https://" + normalizedUrl;
  }
  try {
    new URL(normalizedUrl);
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  // Slug
  let slug = (custom_slug || "").trim();
  if (slug) {
    if (!/^[a-zA-Z0-9_-]+$/.test(slug)) {
      return NextResponse.json({ error: "Slug can only contain letters, numbers, _ and -" }, { status: 400 });
    }
    if (slug.length < 3 || slug.length > 32) {
      return NextResponse.json({ error: "Slug must be 3-32 characters" }, { status: 400 });
    }
    // Check uniqueness
    const { data: existing } = await supabase.from("links").select("id").eq("slug", slug).maybeSingle();
    if (existing) return NextResponse.json({ error: "This slug is already taken" }, { status: 409 });
  } else {
    // Auto-generate unique slug
    for (let attempt = 0; attempt < 5; attempt++) {
      slug = nanoid(7);
      const { data: existing } = await supabase.from("links").select("id").eq("slug", slug).maybeSingle();
      if (!existing) break;
    }
  }

  const { data, error } = await supabase
    .from("links")
    .insert({
      user_id: session.userId,
      slug,
      original_url: normalizedUrl,
      title: title?.trim() || "",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ link: data });
}
