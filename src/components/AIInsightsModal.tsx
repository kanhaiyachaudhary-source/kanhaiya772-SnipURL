"use client";
import { useEffect, useState } from "react";
import { X, BarChart3, Loader2, TrendingUp, Lightbulb, Trophy, Target } from "lucide-react";
import { toast } from "sonner";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function AIInsightsModal({ isOpen, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (isOpen) load();
    else setData(null);
  }, [isOpen]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/insights", { method: "POST" });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setData(d);
    } catch (e: any) {
      toast.error(e.message || "Failed");
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-surface border border-border2 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="p-5 border-b border-border flex items-center justify-between sticky top-0 bg-surface z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-base">AI Link Insights</h2>
              <p className="text-[0.7rem] text-muted-2 font-mono">Patterns from your links</p>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-2 hover:text-text">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {loading ? (
            <div className="flex flex-col items-center py-16 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-accent" />
              <p className="text-sm text-muted">Analyzing your links...</p>
              <p className="text-xs text-muted-2">First call takes 15-20s</p>
            </div>
          ) : data ? (
            <>
              {/* Stats overview */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-surface2 border border-border rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold gradient-text">{data.total_links}</div>
                  <div className="text-[0.65rem] uppercase tracking-wider text-muted-2 mt-0.5">Links</div>
                </div>
                <div className="bg-surface2 border border-border rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold gradient-text">{data.total_clicks?.toLocaleString() || 0}</div>
                  <div className="text-[0.65rem] uppercase tracking-wider text-muted-2 mt-0.5">Total Clicks</div>
                </div>
                <div className="bg-surface2 border border-border rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold gradient-text">{data.avg_clicks || 0}</div>
                  <div className="text-[0.65rem] uppercase tracking-wider text-muted-2 mt-0.5">Avg / Link</div>
                </div>
              </div>

              {/* Summary */}
              {data.summary && (
                <div className="bg-gradient-to-br from-accent/5 to-accent-2/5 border border-accent/20 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-accent" />
                    <span className="text-xs font-bold tracking-wider uppercase text-accent">Overview</span>
                  </div>
                  <p className="text-sm leading-relaxed">{data.summary}</p>
                </div>
              )}

              {/* Top performers */}
              {data.top_performers?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold tracking-wider uppercase text-warn mb-2 flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5" /> Top Performers
                  </h3>
                  <div className="space-y-1.5">
                    {data.top_performers.map((l: any, i: number) => (
                      <div key={i} className="bg-surface2 border border-border rounded-lg p-3 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-warn/10 text-warn flex items-center justify-center font-bold text-xs">
                          #{i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-mono text-sm font-semibold text-accent">/{l.slug}</div>
                          <div className="text-xs text-muted-2 truncate">{l.url}</div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="font-mono font-bold">{l.clicks}</div>
                          <div className="text-[0.6rem] text-muted-2 uppercase">clicks</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Categories */}
              {data.categories?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold tracking-wider uppercase text-accent-2 mb-2 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" /> Link Categories
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {data.categories.map((c: any, i: number) => (
                      <div key={i} className="bg-accent-2/5 border border-accent-2/20 rounded-lg p-2.5">
                        <div className="font-bold text-sm text-accent-2">{c.category}</div>
                        <div className="text-xs text-muted-2 mt-0.5">
                          {c.count} link{c.count !== 1 ? "s" : ""} · {c.total_clicks} clicks
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Observations */}
              {data.observations?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold tracking-wider uppercase text-text mb-2">Observations</h3>
                  <div className="space-y-1.5">
                    {data.observations.map((o: string, i: number) => (
                      <div key={i} className="flex gap-2 text-sm">
                        <span className="text-accent flex-shrink-0">•</span>
                        <span className="text-muted-2">{o}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {data.suggestions?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold tracking-wider uppercase text-accent mb-2 flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5" /> Suggestions
                  </h3>
                  <div className="space-y-2">
                    {data.suggestions.map((s: string, i: number) => (
                      <div key={i} className="flex gap-2 text-sm bg-accent/5 border border-accent/20 rounded-lg p-3">
                        <span className="text-accent flex-shrink-0">→</span>
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
