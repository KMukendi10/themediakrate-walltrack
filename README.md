# WallTrack

WallTrack is a portfolio prototype for mapping and tracking The Media Krate's advertising walls. It brings the wall register and location map into one workspace.

> **Prototype notice:** WallTrack is not production-ready. Use a separate Supabase project with synthetic data for public demonstrations. Do not enter real employee, client, or operational information.

## Live demo

- **App:** [WallTrack on Vercel](https://themediakrate-walltrack.vercel.app/login)
- **Source:** [KMukendi10/themediakrate-walltrack on GitHub](https://github.com/KMukendi10/themediakrate-walltrack)

The sign-in page is public, but the workspace requires an authorized account. No demo credentials are published. A recruiter will need a demo account to explore the protected workflows.

## What it does

- **Wall inventory and map:** Register and update advertising walls, track their location and status, and explore clustered wall markers on a street or satellite map that expands to fill the available workspace.
- **Location imagery:** View a Google Street View thumbnail in a map popup when coverage and an API key are available; open the interactive view in Google Maps. Street View is captured imagery, not live video.
- **Current wall photos:** Employees can upload wall photos from a wall's details page. The newest photo appears on the map pin popup, and the details page keeps the recent photo history.
- **Employee administration:** Invite employees, manage account details and roles, and restrict administrative actions.
- **Workspace settings:** Manage account, company, security, and display preferences.

### Example workflows

1. Register a wall with its address and coordinates, then find it in the wall directory or on the map.
2. Switch between street and satellite basemaps, select a wall marker to inspect its latest photo, or open Street View imagery when available.
3. Upload a wall photo from its details page to record its appearance as of that date.
4. Update a wall's location and status as your inventory changes.
5. As an administrator, invite an employee and manage team access.

## Screenshots

The dashboard is protected by authentication, and screenshots of the current workspace may contain real operational information. Screenshots are intentionally not included until a demo-only Supabase workspace with synthetic data is available. Add sanitized screenshots from that workspace here before using this repository as a public portfolio demo.

## Tech stack

- Next.js App Router, React, and TypeScript
- Supabase Auth, Postgres, and Storage
- `@supabase/ssr` for browser and server session clients
- Leaflet with OpenStreetMap tiles
- Tailwind CSS

## Architecture notes

- Authenticated pages use server-side Supabase clients; interactive forms and the map use client components where needed.
- Route handlers validate incoming wall and employee operations and enforce application-level roles.
- The Supabase admin client is server-only and requires `SUPABASE_SECRET_KEY` only when an admin operation creates it.
- The repository does not include database migrations or the deployed Row Level Security and Storage policies. Those must be verified in Supabase; application role checks do not replace RLS.
- Deletions that span Postgres and Storage are not a single atomic transaction. The application reports incomplete cleanup for an administrator to investigate.

## Run locally

### Requirements

- Node.js 22.6 or newer
- npm
- A Supabase project configured with this application's schema, Auth, and Storage

### Setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Copy `.env.example` to `.env.local` (in PowerShell: `Copy-Item .env.example .env.local`) and fill in the values:

   ```text
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
   SUPABASE_SECRET_KEY=
   NEXT_PUBLIC_GOOGLE_STREET_VIEW_API_KEY=
   ```

   Get the URL and publishable key from your Supabase project's API settings. The secret key is only for server-side Auth Admin and cleanup operations. Never add a `NEXT_PUBLIC_` prefix to it, and never commit `.env.local`. The optional Google key is used by the browser for Street View Static images; restrict it by website referrer and API in Google Cloud, and set quotas and billing alerts.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) and sign in with an account in your Supabase project.

## Useful commands

```bash
npm run dev
npm test
npm run lint
npm run build
npm start
```

The unit tests cover date formatting and inventory import validation. They do not connect to Supabase or exercise browser workflows.

## Application routes

| Route | Purpose |
|---|---|
| `/login` | Employee sign-in. |
| `/dashboard` | Redirects to the primary wall map. |
| `/dashboard/walls` | Wall directory; `/new`, `/[id]`, and `/[id]/edit` register, view, and update walls. Administrators can permanently delete a wall and its related records and photos. |
| `/dashboard/map` | Street and satellite map of registered wall locations; clusters zoom into dense areas, and markers link to Street View imagery when available. |
| `/dashboard/employees` | Administrator-only employee directory, invitation, editing, and account management. |
| `/dashboard/settings` | Account, company, role, security, and preference pages. |

## Supabase setup and public-demo safety

The application uses `profiles`, `user_preferences`, `company_settings`, `walls`, and `wall_photos` for the current wall-tracking experience. Existing `clients`, `projects`, `wall_projects`, `inspections`, and their historical photo records remain in Supabase and are no longer exposed as user-facing workflows. WallTrack stores new wall photos in the existing `wall-photos` bucket and metadata table. Verify that database and Storage RLS policies permit authorized users to upload and view photos; migrations and generated database types are not included.

Administrators can import the 92 locations in The Media Krate's December 2026 site inventory from **Wall Management → Import TMK inventory**. The importer keeps every spreadsheet entry, including co-located entries, and can be run again safely; imported rows retain their source index in the description. Imported locations appear in the wall directory and on the map.

Before deploying a public demo:

1. Use a separate Supabase project populated only with synthetic walls and employees.
2. Verify Row Level Security on every table and access policies on the Storage bucket. Do not rely on the UI or application role checks as the only protection.
3. Configure Supabase Auth redirect URLs and invitation email settings for the deployment domain.
4. Add the Supabase variables above to the hosting provider. Keep `SUPABASE_SECRET_KEY` server-only. Configure the optional Google Street View key with HTTP-referrer and API restrictions, usage quotas, and budget alerts.
5. Test sign-in, employee permissions, wall photo uploads and signed URLs, and destructive operations using non-production data.
6. Only share demo credentials if the demo account is isolated, read-only where practical, and routinely reset.

Never commit `.env.local`, Supabase secrets, database exports, or real user and company data. The repository ignores `.env*`; `.env.example` is the blank template safe to share.

## Known limitations

- No schema migrations, generated database types, or automated Supabase policy setup are included.
- Automated checks do not include live database or end-to-end browser tests.
- Verify employee invitation and profile-trigger behavior in the target Supabase project before relying on its cleanup path.
