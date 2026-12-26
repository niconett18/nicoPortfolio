# Nicholas Edmund Tanaka · Portfolio

Personal portfolio and engineering archive live at **[niconet.my.id](https://niconet.my.id)**.

## Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4 + OKLCH design tokens (`tokens.css`)
- **Typography:** Mona Sans, wide for headings and normal for text (`next/font`)
- **Assistant:** Streaming `/api/chat` route with multi-provider fallback and deterministic local project/profile engine
- **Deployment:** Vercel (`main` branch)

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Quality Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Architecture Notes

- All profile, experience, education, skills, and project records live in `lib/profile.ts` and `lib/projects.ts`.
- Both the UI and the AI assistant (`lib/chatbot.ts` + `app/api/chat/route.ts`) read from that single source of truth.
- Shareable project deep links work out of the box via `?project=<slug>` on `/` and `/projects`.
