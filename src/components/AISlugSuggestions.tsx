"use client";
import { useState } from "react";
import { Sparkles, Loader2, Check } from "lucide-react";
import { toast } from "sonner";

interface Props {
  url: string;
  onSelect: (slug: string) => void;
}

export function AISlugSuggestions({ url, onSelect }: Props) {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageInfo, setPageInfo] = useState<any>(null);
  const [opened, setOpened] = useState(false);

  const fetchSuggestions = async () => {
    if (!url.trim()) {
      toast.error("Enter a URL first");
      return;
    }
    setLoading(true);
    setOpened(true);
    try {
      const res = await fetch("/api/ai/auto-slug", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSuggestions(data.suggestions || []);
      setPageInfo(data.page);
      if (!data.suggestions?.length) toast.info("Couldn't generate suggestions for this URL");
    } catch (e: any) {
      toast.error(e.message || "Failed");
      setOpened(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={fetchSuggestions}
        disabled={loading || !url.trim()}
        className="text-[0.7rem] px-2.5 py-1 bg-gradient-to-r from-accent/10 to-accent-2/10 border border-accent/30 text-accent rounded hover:opacity-80 disabled:opacity-40 flex items-center gap-1 transition"
      >
        {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
        {loading ? "Thinking..." : "✨ AI Auto-Slug"}
      </button>

      {opened && suggestions.length > 0 && (
        <div className="mt-2 bg-surface2 border border-border rounded-lg p-3 animate-fade-in">
          {pageInfo?.title && (
            <p className="text-[0.7rem] text-muted-2 mb-2 truncate">📄 {pageInfo.title}</p>
          )}
          <p className="text-[0.65rem] font-bold tracking-wider uppercase text-muted mb-1.5">Click to use:</p>
          <div className="space-y-1">
            {suggestions.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (!s.available) {
                    toast.error(`"${s.slug}" is taken`);
                    return;
                  }
                  onSelect(s.slug);
                  setOpened(false);
                  toast.success(`Picked: ${s.slug}`);
                }}
                disabled={!s.available}
                className={`w-full flex items-center justify-between p-2 rounded-md text-left transition ${
                  s.available
                    ? "bg-surface3 hover:bg-accent/10 hover:border-accent border border-border"
                    : "bg-surface3/50 opacity-50 cursor-not-allowed"
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-sm font-bold text-accent">{s.slug}</div>
                  <div className="text-[0.65rem] text-muted-2 truncate">{s.reason}</div>
                </div>
                {s.available ? (
                  <Check className="w-3.5 h-3.5 text-success flex-shrink-0" />
                ) : (
                  <span className="text-[0.6rem] text-muted-2 font-mono">TAKEN</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
