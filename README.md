# Fieldwork pilot

A responsive React + Supabase operations workspace with:

- Supabase email/password authentication
- Protected routes and persistent sessions
- Multi-role user membership (`admin`, `client_manager`, `commercial`, `delivery`, `viewer`)
- A home dashboard for the planned workflow modules
- Client create, read, update and delete flows
- Database-assigned client SSIDs (`CL-001001`, `CL-001002`, …)
- Row Level Security (RLS) for client permissions
- A database-enforced pilot boundary that blocks contact details
- Local preview mode when Supabase environment variables are absent

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:5173`.

Without Supabase credentials, the login page offers **Enter preview**. Preview data is stored only in the browser's local storage and is not a backend substitute.

## Connect Supabase

1. Create a Supabase project.
2. Run `supabase/migrations/202611270001_initial_pilot.sql` in the SQL editor, or use the Supabase CLI:

   ```bash
   supabase link --project-ref YOUR_PROJECT_REF
   supabase db push
   ```

3. Copy `.env.example` to `.env.local` and set:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```

4. In **Authentication → Providers**, enable Email. For a closed pilot, disable public sign-ups and create users in the Supabase dashboard.
5. Create the first user, then promote that user in the SQL editor:

   ```sql
   insert into public.user_roles (user_id, role_id, assigned_by)
   select u.id, r.id, u.id
   from auth.users u
   cross join public.roles r
   where u.email = 'pilot.admin@yourcompany.com'
     and r.name = 'admin'
   on conflict do nothing;
   ```

6. Assign `client_manager` to pilot users who need client CRUD access. Users can hold any number of roles because `user_roles` has a composite `(user_id, role_id)` key.

## Permission model

| Role | Client access | Intended future scope |
|---|---|---|
| `admin` | Read and manage | Users, roles, all modules |
| `client_manager` | Read and manage | Client register |
| `commercial` | Read | Purchasing, quotes, receipts, pricing |
| `delivery` | Read | Work orders, deliverables, technical queries |
| `viewer` | Read | Read-only workspace |

The frontend uses roles to hide actions, but PostgreSQL RLS is the security boundary. UI-only authorization is not relied upon.

## Pilot privacy boundary

The `clients` table includes nullable `contact_name`, `contact_email`, and `contact_phone` columns for forward compatibility. The UI does not expose them, and a database trigger rejects any non-null value during the pilot. Only `client_name` is user-required; `ssid` is assigned by PostgreSQL.

Before enabling contact details later:

1. Complete the privacy/security review.
2. Add purpose and retention rules.
3. Replace the pilot trigger with field-level policies and auditing.
4. Add contact fields to the UI only after the backend controls are deployed.

## Planned module architecture

The dashboard reserves space for:

1. Client data
2. Purchasing, quotes and receipt of goods
3. Purchase/work orders
4. Timesheets
5. Job pricing
6. Deliverables tracking
7. Customer document package assembly
8. Technical queries traceability

Future module tables should reference `clients.id` as the stable relational key while displaying `clients.ssid` to users. Add module-specific RLS policies using `public.has_role(...)` rather than embedding authorization solely in React.

## Validation

```bash
npm run lint
npm run build
```
