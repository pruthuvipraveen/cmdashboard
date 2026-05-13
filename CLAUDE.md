# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Warning: Non-standard Next.js version

This project uses **Next.js 16.2.4** with **React 19** — versions that may have breaking changes from training data. Before writing any Next.js code, read the relevant guide in `node_modules/next/dist/docs/`. Heed deprecation notices. APIs, conventions, and file structure may differ from what you expect.

## Commands

```bash
npm run dev      # Start development server (port 4321)
npm run build    # Production build
npm run start    # Start production server (port 4321)
npm run lint     # Run ESLint
npm run seed     # Seed DB with default admin user and sample content
npm run db:push  # Push schema changes to Postgres (drizzle-kit)
npm run db:generate  # Generate migrations
npm run db:migrate   # Run migrations
```

No test runner is configured.

## Architecture

- **Framework**: Next.js App Router (`app/` directory) — not Pages Router
- **Styling**: Tailwind CSS v4 via `@tailwindcss/postcss` (not v3 — config format differs)
- **Language**: TypeScript with strict mode, path alias `@/*` → repo root
- **Linting**: ESLint 9 flat config in `eslint.config.mjs`
- **Database**: Postgres + Drizzle ORM (`drizzle-orm/postgres-js`, dialect `postgresql`). `DATABASE_URL` in `.env.local`. Schema managed via `npm run db:push`.
- **Auth**: NextAuth v5 (beta) with JWT strategy + credentials provider. `NEXTAUTH_SECRET` in `.env.local`. Edge-compatible middleware in `proxy.ts` (Next.js 16 renamed `middleware.ts` → `proxy.ts`).
- **AI SDKs**: OpenAI SDK (`openai` package) + Ollama REST API. All API keys stored per-user in `user_settings` table.
- **Animations**: Framer Motion. Icons: Lucide React.

### Key conventions

- All routes live under `app/`. Layouts and pages use React Server Components by default; use `'use client'` only for interactive components.
- Global styles and Tailwind imports are in `app/globals.css`. Theme customization lives in `globals.css` — there is no `tailwind.config.*`.
- Font loading uses `next/font/google` (Geist) in the root layout.
- PostCSS config (`postcss.config.mjs`) drives Tailwind.
- Streaming AI generation uses `ReadableStream` across all `/api/studio/*` and `/api/generate/*` routes.

---

## Project: Content Studio Dashboard

An AI-powered content creation dashboard for generating multilingual marketing content (image prompts, video prompts, and editorial stories). Hosted locally, exposed via Cloudflared tunnel at `dashboard.pruthuvipraveen.com` on **port 4321**.

### Routes

| Route | Purpose |
|-------|---------|
| `/login` | Credentials login page |
| `/dashboard` | 3-workflow hub (Image / Video / Image + Content cards) |
| `/dashboard/overview` | Stats and recent activity |
| `/dashboard/studio/image` | Image generation workflow (stepper) |
| `/dashboard/studio/video` | Video generation workflow (stepper) |
| `/dashboard/studio/content` | Image + Content combined workflow (stepper) |
| `/dashboard/stories` | Legacy story generator (may be deprecated) |
| `/dashboard/prompts/image` | Legacy image prompt generator (may be deprecated) |
| `/dashboard/prompts/video` | Legacy video prompt generator (may be deprecated) |
| `/dashboard/samples` | Sample content browser + JSON import |
| `/dashboard/settings` | API key config + Ollama local-model toggle |
| `/dashboard/users` | User management |

### Studio Workflow Design

The `/dashboard` hub shows 3 workflow cards. Each leads to a guided stepper flow at `/dashboard/studio/{image,video,content}`:

- **Image workflow**: language → style → brief → image prompt output (always English)
- **Video workflow**: language → style → duration → brief → style bible → per-clip prompts + first-frame image prompts
- **Image + Content workflow**: pulls stories from `content_samples` table → generates paired image prompts + editorial copy

### Language / Locale Rules

Content is always generated in one of **5 locales**:
- English
- French
- Italian
- Mexican Spanish (`es-MX`)
- European Spanish (`es-ES`)

**Image prompts are always generated in English** regardless of the content language — image models perform best with English prompts.

### AI Routing

| Task | Model |
|------|-------|
| Translation / multilingual rewrite | **DeepSeek** (via `deepseek_api_key` in `user_settings`) |
| Image prompt engineering | **OpenAI GPT-4o** (via `openai_api_key`) |
| Video prompt engineering | **OpenAI GPT-4o** (fallback: Anthropic Claude if quality insufficient) |
| Video storyboard | **Anthropic Claude** (`anthropic_api_key`) |
| Local model override | **Ollama** (when `use_local_model = true` in `user_settings`) |

When `use_local_model` is ON: `/api/studio/fictionalize`, `/api/studio/image`, and the image-prompt half of `/api/studio/content` use Ollama. Story rewrite, video, and fact-check always use paid APIs.

### Target Generation Tools (CRITICAL — do not change)

- **Image generation**: target **Nano Banana 2** or **Nano Banana Pro** (Google's Gemini 2.5 Flash Image). Never DALL-E, Stable Diffusion, or Midjourney.
- **Video generation**: target **Kling AI**, **Seedance**, and **Google Veo**. Never Sora, Runway, Pika, or Luma.

When writing system prompts, UI copy, model selectors, or prompt-engineering instructions, reference only these tools.

### Auth & Access

- Default credentials: `admin@dashboard.local` / `changeme123` (created by `npm run seed`)
- `proxy.ts` uses `getToken` from `next-auth/jwt` (edge-compatible, no DB import)
- API keys configurable per-user in Settings page; stored in `user_settings` table

### Infrastructure

- **Cloudflared tunnel** (named tunnel ID: `1869eb89-974e-415f-b473-edb8cba75b36`)
- Config: `~/.cloudflared/config.yml` — dashboard entry → `http://127.0.0.1:4321`
- Run with: `cloudflared tunnel run` (not the quick-tunnel `--hostname --url` flags)
- Other tunneled services: n8n (5678), seus (17099)

---

## Ruflo / Claude-Flow Agent Orchestration

This project has **Ruflo v3 (claude-flow)** installed for multi-agent AI development assistance.

### What ruflo adds

- **98 specialized agents** in `.claude/agents/` — coder, tester, reviewer, security, architect, etc.
- **30 skills** in `.claude/skills/` — including sparc methodology, swarm orchestration, memory, GitHub automation
- **10 slash commands** in `.claude/commands/`
- **MCP server** via `.mcp.json` — runs `@claude-flow/cli` as an MCP server
- **Hooks** in `.claude/settings.json` — pre/post edit and bash hooks, session memory, smart routing

### MCP Server

The `.mcp.json` at repo root configures the `claude-flow` MCP server. It starts automatically via `npx @claude-flow/cli@latest mcp start`. Topology: `hierarchical-mesh`, max 15 agents, hybrid memory backend.

### Starting the daemon (optional, for background workers)

```bash
npx claude-flow daemon start   # Start background workers
npx claude-flow memory init    # Initialize vector memory database
npx claude-flow swarm init     # Initialize swarm
```

### Key environment variables for claude-flow

```
ANTHROPIC_API_KEY   # Required — Claude models for orchestration
OPENAI_API_KEY      # Optional — GPT-4o routing
CLAUDE_FLOW_LOG_LEVEL=info
CLAUDE_FLOW_MODE=v3
```

These should be added to `.env.local` alongside the existing dashboard keys.

### SPARC methodology

Ruflo includes the SPARC framework for structured development. Use `/sparc` commands in Claude Code for:
- `sparc:architect` — design new features
- `sparc:coder` — implement features
- `sparc:tdd` — test-driven development
- `sparc:reviewer` — code review
- `sparc:security-review` — security audit
- `sparc:orchestrator` — coordinate multi-step tasks

### Relevant agents for this project

| Agent | Use for |
|-------|---------|
| `coder` | Implementing new studio workflow steps or API routes |
| `architect` | Planning new workflow features or DB schema changes |
| `reviewer` | Reviewing changes to AI routing logic |
| `security` | Reviewing auth middleware (`proxy.ts`) or API key handling |
| `researcher` | Investigating AI API capabilities (DeepSeek, GPT-4o, Veo, Kling) |

### Hooks behavior

`.claude/settings.json` enables 7 hook types:
- `PreToolUse` on Bash — route guard
- `PreToolUse` on Write/Edit — pre-edit validation
- `PostToolUse` on Write/Edit — post-edit actions
- `PostToolUse` on Bash — post-bash actions
- `UserPromptSubmit` — smart task routing
- `SessionStart` / `SessionEnd` — memory persistence

These run automatically via `.claude/helpers/hook-handler.cjs`.
