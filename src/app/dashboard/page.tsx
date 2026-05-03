"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Link2, Plus, Copy, ExternalLink, Trash2, Loader2, LogOut, Search,
  TrendingUp, Globe, Sparkles, Check, BarChart3, Wand2, MessageSquare
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/lib/supabase";
import { AISlugSuggestions } from "@/components/AISlugSuggestions";
import { AIInsightsModal } from "@/components/AIInsightsModal";
import { AIChatbot } from "@/components/AIChatbot";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Create form
  const [newUrl, setNewUrl] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [extractingTitle, setExtractingTitle] = useState(false);

  // AI modals
  const [insightsOpen, setInsightsOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    const meRes = await fetch("/api/auth/me").then((r) => r.json());
    if (!meRes.user) { router.push("/login"); return; }
    setUser(meRes.user);
    await loadLinks();
    setLoading(false);
  };

  const loadLinks = async () => {
    const res = await fetch("/api/links").then((r) => r.json());
    setLinks(res.links || []);
  };

  const fillTitle = async () => {
    if (!newUrl.trim()) {
      toast.error("Enter a URL first");
      return;
    }
    setExtractingTitle(true);
    try {
      const res = await fetch("/api/ai/title", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: newUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.title) {
        setTitle(data.title);
        toast.success(`Title fetched: ${data.title}`);
      } else {
        toast.error("Couldn't fetch title");
      }
    } catch (e: any) {
      toast.error(e.message || "Failed");
    } finally {
      setExtractingTitle(false);
    }
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          original_url: newUrl,
          custom_slug: customSlug || undefined,
          title: title || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setLinks([data.link, ...links]);
      setNewUrl(""); setCustomSlug(""); setTitle("");
      navigator.clipboard.writeText(`${baseUrl}/${data.link.slug}`);
      toast.success("Link created & copied!");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setCreating(false);
    }
  };

  const copy = (slug: string, id: string) => {
    navigator.clipboard.writeText(`${baseUrl}/${slug}`);
    setCopiedId(id);
    toast.success("Copied!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const del = async (id: string) => {
    if (!confirm("Delete this link?")) return;
    setLinks(links.filter((l) => l.id !== id));
    await fetch(`/api/links/${id}`, { method: "DELETE" });
    toast.success("Link deleted");
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  const filtered = links.filter((l) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return l.slug.toLowerCase().includes(q) || l.original_url.toLowerCase().includes(q) || l.title.toLowerCase().includes(q);
  });

  const totalClicks = links.reduce((sum, l) => sum + l.clicks, 0);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;
  }

  return (
    <div className="min-h-screen">
      {/* NAV */}
      <nav className="bg-surface border-b border-border h-14 px-4 md:px-6 flex items-center justify-between sticky top-0 z-30">
        <a href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
            <Link2 className="w-4 h-4 text-white" strokeWidth={3} />
          </div>
          <span className="font-display font-extrabold">Snip<span className="gradient-text">URL</span></span>
        </a>
        <div className="flex gap-1.5 items-center">
          <span className="text-xs text-muted-2 hidden sm:inline">Hi, <span className="font-bold text-text">{user?.username}</span></span>
          <button
            onClick={() => setInsightsOpen(true)}
            className="px-3 py-1.5 text-xs font-bold border border-accent/30 bg-accent/5 text-accent rounded-lg hover:bg-accent/10 flex items-center gap-1.5 transition"
            title="AI Insights"
          >
            <BarChart3 className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Insights</span>
          </button>
          <button
            onClick={logout}
            className="px-3 py-1.5 text-xs font-bold text-muted-2 hover:text-danger border border-border rounded-lg hover:border-danger flex items-center gap-1.5"
          >
            <LogOut className="w-3 h-3" /> <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 md:px-6 py-6 md:py-10">
        {/* STATS */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="bg-surface border border-border rounded-2xl p-4 md:p-5">
            <div className="flex items-center gap-2 mb-1">
              <Globe className="w-3.5 h-3.5 text-accent" />
              <span className="text-[0.65rem] font-bold tracking-wider text-muted-2 uppercase">Total Links</span>
            </div>
            <div className="font-display text-2xl md:text-3xl font-extrabold">{links.length}</div>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-4 md:p-5">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-3.5 h-3.5 text-success" />
              <span className="text-[0.65rem] font-bold tracking-wider text-muted-2 uppercase">Total Clicks</span>
            </div>
            <div className="font-display text-2xl md:text-3xl font-extrabold">{totalClicks.toLocaleString()}</div>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-4 md:p-5">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-warn" />
              <span className="text-[0.65rem] font-bold tracking-wider text-muted-2 uppercase">Avg/Link</span>
            </div>
            <div className="font-display text-2xl md:text-3xl font-extrabold">
              {links.length ? Math.round(totalClicks / links.length).toLocaleString() : 0}
            </div>
          </div>
        </div>

        {/* CREATE FORM */}
        <div className="bg-surface border border-border rounded-2xl p-5 md:p-7 mb-8 shadow-lg">
          <h2 className="font-display text-xl font-extrabold mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-accent" /> Shorten a New URL
          </h2>
          <form onSubmit={create} className="space-y-3">
            <div>
              <label className="block text-[0.7rem] font-bold tracking-wider text-muted-2 uppercase mb-1.5">
                Long URL <span className="text-danger">*</span>
              </label>
              <input
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://very-long-url.com/path/to/something"
                className="w-full bg-surface2 border border-border2 rounded-lg px-3.5 py-3 text-sm outline-none focus:border-accent transition"
                required
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[0.7rem] font-bold tracking-wider text-muted-2 uppercase">
                    Custom Slug <span className="text-muted">(optional)</span>
                  </label>
                  <AISlugSuggestions url={newUrl} onSelect={(slug) => setCustomSlug(slug)} />
                </div>
                <div className="flex">
                  <span className="px-3 py-2.5 bg-surface3 border border-border2 border-r-0 rounded-l-lg text-xs font-mono text-muted-2 flex items-center">
                    {baseUrl ? new URL(baseUrl).host : ""}/
                  </span>
                  <input
                    value={customSlug}
                    onChange={(e) => setCustomSlug(e.target.value.replace(/\s+/g, "-"))}
                    placeholder="my-link"
                    pattern="[a-zA-Z0-9_-]+"
                    minLength={3}
                    maxLength={32}
                    className="flex-1 min-w-0 bg-surface2 border border-border2 rounded-r-lg px-3 py-2.5 text-sm font-mono outline-none focus:border-accent transition"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[0.7rem] font-bold tracking-wider text-muted-2 uppercase">
                    Title <span className="text-muted">(optional)</span>
                  </label>
                  <button
                    type="button"
                    onClick={fillTitle}
                    disabled={extractingTitle || !newUrl.trim()}
                    className="text-[0.7rem] px-2.5 py-1 bg-gradient-to-r from-accent/10 to-accent-2/10 border border-accent/30 text-accent rounded hover:opacity-80 disabled:opacity-40 flex items-center gap-1 transition"
                  >
                    {extractingTitle ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    {extractingTitle ? "Fetching..." : "✨ AI Title"}
                  </button>
                </div>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="My awesome link"
                  className="w-full bg-surface2 border border-border2 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={creating || !newUrl.trim()}
              className="w-full py-3 bg-accent text-white rounded-lg font-bold text-sm hover:bg-accent/90 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {creating ? "Creating..." : "Shorten URL"}
            </button>
          </form>
        </div>

        {/* SEARCH */}
        {links.length > 0 && (
          <div className="mb-4 flex gap-2">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your links..."
                className="w-full bg-surface border border-border rounded-lg pl-10 pr-3.5 py-2 text-sm outline-none focus:border-accent transition"
              />
            </div>
          </div>
        )}

        {/* LINKS LIST */}
        {filtered.length === 0 ? (
          <div className="bg-surface border border-border rounded-2xl p-12 text-center">
            <Link2 className="w-12 h-12 text-muted-2 mx-auto mb-3 opacity-30" />
            <p className="font-bold text-muted">{links.length === 0 ? "No links yet" : "No matches"}</p>
            <p className="text-sm text-muted-2 mt-1">
              {links.length === 0
                ? "Shorten your first URL above, or ask the AI assistant!"
                : "Try a different search."}
            </p>
            {links.length === 0 && (
              <button
                onClick={() => setChatOpen(true)}
                className="mt-4 px-4 py-2 bg-gradient-to-r from-accent to-accent-2 text-white rounded-lg text-xs font-bold hover:opacity-90 inline-flex items-center gap-2"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Try AI Assistant
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((link) => {
              const shortUrl = `${baseUrl}/${link.slug}`;
              return (
                <div key={link.id} className="bg-surface border border-border rounded-xl p-4 hover:border-border2 transition group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                      <Link2 className="w-4 h-4 text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      {link.title && <div className="text-sm font-bold mb-0.5 truncate">{link.title}</div>}
                      <a
                        href={shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-sm text-accent font-semibold hover:underline truncate block"
                      >
                        {shortUrl.replace(/^https?:\/\//, "")}
                      </a>
                      <div className="text-xs text-muted-2 truncate mt-0.5">{link.original_url}</div>
                    </div>
                    <div className="text-right flex-shrink-0 hidden sm:block">
                      <div className="font-mono font-bold text-base">{link.clicks.toLocaleString()}</div>
                      <div className="text-[0.6rem] text-muted-2 uppercase tracking-wider">clicks</div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        onClick={() => copy(link.slug, link.id)}
                        className="p-2 hover:bg-surface2 rounded-lg text-muted-2 hover:text-accent transition"
                        title="Copy"
                      >
                        {copiedId === link.id ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                      </button>
                      <a
                        href={shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 hover:bg-surface2 rounded-lg text-muted-2 hover:text-accent transition"
                        title="Open"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => del(link.id)}
                        className="p-2 hover:bg-danger/10 rounded-lg text-muted-2 hover:text-danger transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-[0.65rem] text-muted-2 font-mono mt-2 sm:hidden">
                    {link.clicks.toLocaleString()} clicks · {new Date(link.created_at).toLocaleDateString()}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating AI Chatbot Button */}
      <button
        onClick={() => setChatOpen(true)}
        className="fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full bg-gradient-to-br from-accent to-accent-2 shadow-2xl shadow-accent/40 hover:scale-110 transition flex items-center justify-center group"
        title="AI Assistant"
      >
        <Sparkles className="w-6 h-6 text-white group-hover:rotate-12 transition" />
        <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-success animate-pulse border-2 border-bg" />
      </button>

      <AIInsightsModal isOpen={insightsOpen} onClose={() => setInsightsOpen(false)} />
      <AIChatbot isOpen={chatOpen} onClose={() => setChatOpen(false)} onLinksMutated={loadLinks} />
    </div>
  );
}
