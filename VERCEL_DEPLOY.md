# Vercel Deployment Setup

This project is configured for Vercel deployment with GitHub Actions auto-deploy on push to `main`.

## Prerequisites

1. **Vercel account** — Sign up at [vercel.com](https://vercel.com) (free tier)
2. **GitHub repo** — This repository pushed to GitHub

## One-Time Setup

### 1. Connect Repo to Vercel (Dashboard)
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **Add New...** → **Project**
3. Import your GitHub repository
4. Vercel auto-detects Next.js — no config changes needed
5. Click **Deploy** — first deploy succeeds

### 2. Get Vercel Credentials for GitHub Actions
After first deploy, in Vercel Dashboard:
- **Project Settings** → **General** → copy **Project ID**
- **Account Settings** → **General** → copy **Team/Org ID** (or "Personal Account" ID)
- **Account Settings** → **Tokens** → **Create Token** → copy **Vercel Token**

### 3. Add GitHub Secrets
In your GitHub repo: **Settings** → **Secrets and variables** → **Actions** → **New repository secret** (add all three):

| Secret Name | Value |
|-------------|-------|
| `VERCEL_TOKEN` | Your Vercel token from step 2 |
| `VERCEL_ORG_ID` | Your Vercel org/team ID |
| `VERCEL_PROJECT_ID` | Your Vercel project ID |

### 4. Push to Main
```bash
git add .github/workflows/vercel-deploy.yml
git commit -m "Add Vercel auto-deploy workflow"
git push origin main
```

GitHub Actions will:
- Build on every push/PR
- Deploy **preview** for PRs
- Deploy **production** on push to `main`

## How It Works

| Trigger | Vercel Deploy | URL |
|---------|---------------|-----|
| Push to `main` | Production (`--prod`) | `https://your-project.vercel.app` |
| Pull Request | Preview | `https://your-project-git-branch.vercel.app` |
| Manual (`workflow_dispatch`) | Preview | Preview URL |

## Current Next.js Config (Already Vercel-Compatible)

`next.config.ts`:
```ts
const nextConfig: NextConfig = {
  output: "export",          // Remove this line for Vercel SSR/ISR
  images: { unoptimized: true },
  basePath: `/f1-databook`,  // Remove for custom domain / root deploy
  assetPrefix: `/f1-databook/`,
  trailingSlash: true,
  // ...
};
```

**For Vercel SSR/ISR (recommended):** Remove or comment out:
```ts
// output: "export",        // ← Remove this
// basePath: `/f1-databook`, // ← Remove unless using subpath
// assetPrefix: `/f1-databook/`,
// trailingSlash: true,
```

Your pages use `export const dynamic = 'force-dynamic'` + `revalidate = 3600` — perfect for Vercel ISR (1-hour cache, fresh data on user navigation).

## Environment Variables

Add in Vercel Dashboard → **Project Settings** → **Environment Variables**:
- Any API keys, database URLs, etc.
- Prefix with `NEXT_PUBLIC_` for client-side access

## Custom Domain (Optional)

Vercel Dashboard → **Project Settings** → **Domains** → Add your domain → follow DNS instructions.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Build fails | Check Actions log; ensure `npm run build` works locally |
| 404 on refresh | Remove `output: "export"` from next.config.ts |
| Env vars missing | Add in Vercel Dashboard, not just GitHub secrets |
| Preview not deploying | Ensure PR targets `main` branch |

## Local Development

```bash
npm run dev
# http://localhost:3000
```

Vercel CLI (optional):
```bash
npm i -g vercel
vercel login
vercel dev  # Local with Vercel environment
```

---

**Summary:** Push to `main` → GitHub Actions builds → deploys to Vercel production. PRs get preview URLs. Zero server maintenance.