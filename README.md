# Antigravity Gravity 🚀

Production-ready URL Shortener with a **mandatory 10-second security countdown waiting page**, atomic click analytics, QR code generation, and zero-crash redirect architecture.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + Lucide Icons + next-themes
- **Database**: Supabase (PostgreSQL with atomic increment RPC)
- **Validation**: Zod & URL Safety Sanitizer
- **QR Codes**: qrcode.react

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Supabase
1. Create a project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor** and execute the queries in `supabase/schema.sql`.
3. Copy your project URL and keys into `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features
- **Mandatory 10-Second Waiting Page**: `/{slug}` renders a 10s countdown with CSS progress bar, followed by `window.location.replace()`.
- **HTML Fallback**: `<noscript><meta http-equiv="refresh" content="10;url=..." /></noscript>` guarantees redirection even if JavaScript is disabled.
- **Atomic Click Incrementing**: Calls PostgreSQL RPC `increment_link_clicks` to handle high concurrent traffic without race conditions.
- **Custom Aliases & Rate Limiting**: Built-in protection against link spamming and collision management.
- **User Dashboard**: View all created links, click counters, copy links, test redirects, and deactivate links.

