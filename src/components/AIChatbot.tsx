"use client";
import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, X, Loader2, Plus, Trash2, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  tool_used?: string;
  action_taken?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onLinksMutated?: () => void;  // callback when links are created/deleted
}

const SUGGESTIONS = [
  "Show my top 5 links",
  "Any GitHub links?",
  "Stats on my links",
  "What can you do?",
];

export function AIChatbot({ isOpen, onClose, onLinksMutated }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Hey! 👋 I'm your link assistant. I can list, search, create, or delete short links — just ask in plain English.\n\nTry: *\"Show my top links\"* or *\"Make a short link for github.com/kanhaiya772\"*",
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 200);
  }, [isOpen]);

  const send = async (msg?: string) => {
    const text = (msg || input).trim();
    if (!text || thinking) return;
    setInput("");

    const newHistory = [...messages, { role: "user" as const, content: text }];
    setMessages(newHistory);
    setThinking(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: newHistory.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.message,
          tool_used: data.tool_used,
          action_taken: data.action_taken,
        },
      ]);

      // Notify parent if a link was created or deleted
      if (data.action_taken === "create" || data.action_taken === "delete") {
        onLinksMutated?.();
      }
    } catch (e: any) {
      setMessages((prev) => [...prev, { role: "assistant", content: `❌ ${e.message || "Error"}. Try again?` }]);
    } finally {
      setThinking(false);
    }
  };

  const toolBadge = (tool?: string, action?: string) => {
    if (action === "create") return { icon: Plus, label: "Created link", color: "text-emerald-500 bg-emerald-500/10" };
    if (action === "delete") return { icon: Trash2, label: "Deleted link", color: "text-red-500 bg-red-500/10" };
    if (tool === "list_links") return { icon: BarChart3, label: "Listed links", color: "text-accent bg-accent/10" };
    if (tool === "search_links") return { icon: BarChart3, label: "Searched", color: "text-accent bg-accent/10" };
    if (tool === "get_stats") return { icon: BarChart3, label: "Got stats", color: "text-accent-2 bg-accent-2/10" };
    return null;
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-fade-in"
        onClick={onClose}
      />

      {/* Slide-out panel */}
      <div className="fixed right-0 top-0 bottom-0 w-full sm:w-[440px] bg-surface border-l border-border2 z-50 flex flex-col shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-gradient-to-br from-accent/10 to-accent-2/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-base">AI Link Assistant</h2>
              <p className="text-[0.7rem] text-muted-2 font-mono">Agentic · Read & Write</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-surface2 rounded-lg text-muted-2 hover:text-text">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, i) => {
            const badge = toolBadge(m.tool_used, m.action_taken);
            return (
              <div key={i} className={`flex gap-2.5 animate-fade-in ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    m.role === "user"
                      ? "bg-accent-2/15 text-accent-2"
                      : "bg-gradient-to-br from-accent to-accent-2 text-white"
                  }`}
                >
                  {m.role === "user" ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                </div>
                <div className={`max-w-[85%] ${m.role === "user" ? "text-right" : ""}`}>
                  {badge && m.role === "assistant" && (
                    <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[0.6rem] font-mono mb-1 ${badge.color}`}>
                      <badge.icon className="w-2.5 h-2.5" /> {badge.label}
                    </div>
                  )}
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed prose prose-invert prose-sm max-w-none prose-p:my-0.5 prose-strong:text-accent-2 prose-code:text-accent prose-code:bg-surface3 prose-code:px-1 prose-code:rounded prose-code:before:hidden prose-code:after:hidden prose-ul:my-1 prose-li:my-0 ${
                      m.role === "user"
                        ? "bg-accent-2/10 border border-accent-2/20 rounded-br-md"
                        : "bg-surface2 border border-border rounded-bl-md"
                    }`}
                  >
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            );
          })}

          {thinking && (
            <div className="flex gap-2.5 animate-fade-in">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent to-accent-2 text-white flex items-center justify-center flex-shrink-0">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <div className="bg-surface2 border border-border rounded-2xl rounded-bl-md px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggestions (only shown when chat is fresh) */}
        {messages.length <= 1 && (
          <div className="px-4 pb-2 flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                disabled={thinking}
                className="text-[0.7rem] px-2.5 py-1.5 bg-surface2 border border-border rounded-full hover:border-accent hover:text-accent transition disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-border bg-surface">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), send())}
              placeholder={thinking ? "Thinking..." : "Ask me anything about your links..."}
              disabled={thinking}
              className="flex-1 bg-surface2 border border-border2 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent transition disabled:opacity-50"
            />
            <button
              onClick={() => send()}
              disabled={thinking || !input.trim()}
              className="px-4 bg-gradient-to-r from-accent to-accent-2 text-white rounded-lg font-bold text-sm hover:opacity-90 disabled:opacity-40 flex items-center gap-1.5"
            >
              {thinking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            </button>
          </div>
          <p className="text-center text-[0.65rem] text-muted-2 mt-2 font-mono">
            ✨ Powered by Hugging Face · Agentic AI
          </p>
        </div>
      </div>
    </>
  );
}
