import { redirect, notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";

// Reserved paths that should NOT be treated as slugs
const RESERVED = new Set(["api", "login", "register", "dashboard", "_next", "favicon.ico", "robots.txt"]);

export default async function SlugRedirect({ params }: { params: { slug: string } }) {
  const { slug } = params;
  if (RESERVED.has(slug)) notFound();

  // Look up link
  const { data: link } = await supabase
    .from("links")
    .select("id, original_url, clicks")
    .eq("slug", slug)
    .maybeSingle();

  if (!link) notFound();

  // Increment clicks (fire and forget)
  supabase.from("links").update({ clicks: (link.clicks || 0) + 1 }).eq("id", link.id).then(() => {});

  redirect(link.original_url);
}
