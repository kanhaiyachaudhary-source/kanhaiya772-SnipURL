# 🔗 SnipURL — AI-Powered URL Shortener with Agentic Chatbot

> **The only URL shortener with an agentic AI assistant.** Chat with your links, generate memorable slugs from URLs, get AI-extracted titles, analyze patterns. Plus full username/password auth.

![Stack](https://img.shields.io/badge/Next.js-14.2-000000) ![Auth](https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-7c3aed) ![AI](https://img.shields.io/badge/AI-Agentic%20Tool%20Calling-FFD21E) ![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E)

---

## ✨ Features

### 🤖 AI Features (4 — powered by Hugging Face FREE tier)

1. **🏷️ AI Auto-Slug** — Click a button, AI fetches your URL's content and suggests 3-5 memorable slugs
2. **🎯 AI Title Extractor** — One click pulls the page title + AI cleans it up
3. **📊 AI Link Insights** — Modal shows top performers, categories, patterns, suggestions
4. **🤖 Agentic Chatbot** — Floating sparkle button → opens chat panel → manages your links via natural language:
   - *"Show my top 5 links"* → AI lists them with click counts
   - *"Make a short link for github.com/anthropic called claude-gh"* → AI **creates it**
   - *"Delete my hf-blog link"* → AI **deletes it**
   - *"Any documentation links?"* → AI searches and shows
   - *"How am I doing?"* → AI shows stats with insights

The chatbot uses **function calling** — AI decides which tool to use, server executes, AI formats response. This is real agentic behavior.

### 🛠️ Core Features
- **Username/email + password auth** (bcrypt + JWT in HTTP-only cookies)
- **Custom slugs** (3-32 chars) or auto-generated via nanoid
- **Click tracking** — every redirect increments counter
- **Per-user dashboards** — only see your links
- **Search** — by slug, URL, or title
- **One-click copy + open**
- **Mobile responsive**

---

## 🏗️ Architecture

```
Next.js 14 (Vercel)
  ├── Pages
  │   ├── /                     → Landing (existing)
  │   ├── /register, /login     → Auth
  │   ├── /dashboard            → Main app + AI buttons + floating chatbot
  │   └── /[slug]               → Dynamic redirect handler
  │
  ├── API Routes
  │   ├── /api/auth/*           → register, login, logout, me
  │   ├── /api/links/*          → CRUD
  │   └── /api/ai/
  │       ├── auto-slug         → Page fetch + AI slug suggestions
  │       ├── title             → Page fetch + AI title cleanup
  │       ├── insights          → Pattern analysis from all user links
  │       └── chat              → 🤖 Agentic chatbot with tool calling
  │
  └── External
       ├── Supabase Postgres (users, links)
       └── Hugging Face Inference API (gpt-oss-120b)
```

---

## 🚀 Deploy in 5 Minutes (FREE)

### STEP 1 — Create Supabase Project (2 min)

1. [supabase.com](https://supabase.com) → **New project** → name: `snipurl` → Mumbai region
2. Wait ~2 min ⏳

### STEP 2 — Set Up Database (1 min)

1. Supabase → **SQL Editor** → **+ New query**
2. Copy ALL of `supabase-schema.sql` → paste → **Run** ✅

### STEP 3 — Get Keys (30 sec)

**Settings → API** → copy:
- **Project URL** (`https://xxxxx.supabase.co` — bare domain!)
- **Publishable** or **anon public** key

### STEP 4 — Generate JWT Secret (10 sec)

Just type any random 40+ character string, e.g.:
```
my-super-secret-snipurl-jwt-2025-kanhaiya-token-key-here-x9z2
```

Or use [randomkeygen.com](https://randomkeygen.com).

### STEP 5 — Have Your HF Token Ready

Reuse `hf_...` from DocuMind/DevTrack/FormCraft, or create fresh at [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens).

### STEP 6 — Push to GitHub (1 min)

Create new `snipurl` repo → upload all files via web UI.

### STEP 7 — Deploy to Vercel (2 min)

1. [vercel.com](https://vercel.com) → **Add New** → **Project** → import `snipurl`
2. **BEFORE clicking Deploy**, expand **Environment Variables**:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publishable/anon key |
| `JWT_SECRET` | your random string |
| `HF_TOKEN` | `hf_...` |

3. Click **Deploy** → live in ~90 sec 🎉

---

## 🎯 Demo Script (To Wow Recruiters)

1. Sign up with username/email/password
2. **Type a URL** → click **"✨ AI Auto-Slug"** → AI suggests slugs from page content
3. Click **"✨ AI Title"** → AI fetches title from URL
4. Click **Shorten URL** → link appears in dashboard
5. Click the **floating sparkle button** (bottom right) → chatbot opens
6. Type: *"Show my links"* → AI lists them
7. Type: *"Make a short link for huggingface.co/blog called hf"* → **AI creates it** (refresh dashboard, it's there!)
8. Type: *"Delete the hf one"* → **AI deletes it**
9. Click **Insights** in nav → AI analyzes link patterns

This shows: full-stack, auth, agentic AI, function calling, RAG-like patterns, real product UX. Solid GenAI portfolio piece.

---

## 🆘 Troubleshooting

| Error | Fix |
|---|---|
| "supabaseUrl is required" | Env vars missing → add all 4 → Redeploy |
| Failed to register/login | Check JWT_SECRET is set + Supabase keys correct |
| 500 errors on /api/ai/* | HF_TOKEN missing or invalid → check Vercel env vars |
| AI takes 15-20s first time | Normal — model is "warming up". Subsequent calls are fast |
| Chatbot doesn't create links | Check console — usually means `decideTool` chose wrong tool. Try more explicit phrasing |
| "AI returned invalid JSON" | Free model can be flaky — just retry the request |

---

## 📁 Project Structure

```
snipurl/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/...
│   │   │   ├── links/...
│   │   │   └── ai/
│   │   │       ├── auto-slug/route.ts        ← AI slug from URL
│   │   │       ├── title/route.ts            ← AI title extractor
│   │   │       ├── insights/route.ts         ← AI pattern analysis
│   │   │       └── chat/route.ts             ← 🤖 Agentic chatbot
│   │   ├── [slug]/page.tsx                   (redirect handler)
│   │   ├── page.tsx                          (landing)
│   │   ├── register, login                   (auth pages)
│   │   └── dashboard/page.tsx                (main app + AI integrated)
│   ├── components/
│   │   ├── AISlugSuggestions.tsx             ← Inline slug suggestions
│   │   ├── AIInsightsModal.tsx               ← Modal for link insights
│   │   └── AIChatbot.tsx                     ← Slide-out chat panel
│   └── lib/
│       ├── auth.ts                            ← JWT + bcrypt
│       ├── supabase.ts
│       └── hf.ts                              ← HF integration + page fetcher
├── supabase-schema.sql
└── ...
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14.2 (App Router) |
| Language | TypeScript |
| Database | Supabase (PostgreSQL) |
| Auth | Custom JWT (jose) + bcrypt |
| AI | Hugging Face Inference (gpt-oss-120b) |
| Slug Gen | nanoid |
| Markdown | react-markdown |
| Styling | Tailwind CSS |
| Deployment | Vercel |

---

## 🙋 Built By

**Kanhaiya Chaudhary** — GenAI Developer @ PwC  
[LinkedIn](https://linkedin.com/in/kanhaiya772) · [GitHub](https://github.com/kanhaiya772)

## 📄 License
MIT
