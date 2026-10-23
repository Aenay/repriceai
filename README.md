# RePrice AI

AI-powered resale price estimator for used smartphones, laptops, and cameras. Built for the Thai market (prices in THB).

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Auth + DB | Supabase (Postgres + Row Level Security) |
| AI | Google Gemini API |
| Serverless | Supabase Edge Functions (Deno) |

## Quick Start

### 1. Clone & install
```bash
git clone <your-repo>
cd reprice
npm install
```

### 2. Set up Supabase
1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL Editor
3. In **Authentication → Providers**, enable Email
4. Optionally disable email confirmation for local dev

### 3. Configure environment
```bash
cp .env.example .env
# Edit .env with your Supabase URL and anon key
```

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT-ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-PUBLIC-ANON-KEY
```

### 4. Deploy the Edge Function
```bash
npm install -g supabase  # or follow the CLI docs
supabase login
supabase link --project-ref YOUR-PROJECT-ID
supabase secrets set GEMINI_API_KEY=YOUR_GEMINI_KEY
supabase secrets set GEMINI_MODEL=gemini-2.5-flash
supabase functions deploy estimate-price
```

Get a Gemini API key free at [aistudio.google.com/apikey](https://aistudio.google.com/apikey).

### 5. Run locally
```bash
npm run dev
```

## Pages

| Route | Description |
|---|---|
| `/login` | Sign up / Log in |
| `/` | New estimate form |
| `/estimate/:id` | Result detail with AI analysis |
| `/history` | All past estimates |

## Security

- Gemini API key stored only as a Supabase secret — never in the browser
- `.env` is in `.gitignore`
- Row Level Security on all tables
- Edge Function validates all user input and AI output before saving

## Deployment

1. Push to GitHub (without `.env`)
2. Import on [Vercel](https://vercel.com) or [Netlify](https://netlify.com)
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the host settings
4. Build: `npm run build` → output: `dist`
5. Add SPA rewrite rule (Vercel does this automatically)
6. Update Supabase Auth → URL Configuration with your deployed URL

## License

MIT
"# repriceai" 
