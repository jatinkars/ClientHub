# ClientHub SaaS

A multi-tenant client portal SaaS built with Node.js, Next.js, AWS Cognito, RDS PostgreSQL, EC2, TypeScript, and Tailwind CSS.

## What this project does

ClientHub gives freelancers and small agencies a single place to manage clients, tasks, files, and team collaboration.

### Core features
- Authentication with AWS Cognito
- Workspace-based multi-tenancy
- Client management
- Task tracking
- File sharing
- Role-based access control
- Basic billing structure

## Tech stack

- **Frontend:** Next.js, TypeScript, Tailwind CSS
- **Backend:** Node.js, TypeScript
- **Database:** PostgreSQL on AWS RDS
- **Auth:** AWS Cognito
- **Hosting:** AWS EC2
- **Storage:** Amazon S3

## Suggested repo structure

```bash
clienthub/
├── apps/
│   ├── web/
│   └── api/
├── packages/
│   ├── db/
│   ├── shared/
│   └── ui/
├── docs/
└── README.md
```

## Implementation steps

### 1. Set up the monorepo
- Initialise a single repository for frontend and backend.
- Add shared packages for database schema, types, and reusable UI components.
- Configure TypeScript paths so imports stay clean.

### 2. Configure AWS Cognito
- Create a Cognito user pool.
- Enable email sign-up and password reset.
- Add app client configuration for the Next.js frontend.
- Verify Cognito JWTs on the backend.

### 3. Build the database layer
- Provision PostgreSQL on AWS RDS.
- Create schema migrations.
- Add multi-tenant tables with `workspace_id` on all tenant-owned records.
- Use an ORM such as Prisma or Drizzle.

### 4. Create the backend API
- Build REST endpoints for workspaces, clients, tasks, files, and billing.
- Add request validation with Zod.
- Add middleware for authentication and workspace access.
- Log important actions to an audit table.

### 5. Build the frontend
- Create public pages for landing, login, register, and pricing.
- Create authenticated app pages for dashboard, clients, tasks, files, billing, and settings.
- Build a clean sidebar layout and workspace switcher.
- Use React Query for server state.

### 6. Add file uploads
- Store files in S3.
- Generate signed URLs for secure access.
- Allow files to be marked as internal or client-visible.

### 7. Add billing
- Store plan and subscription status per workspace.
- Add usage limits for clients, teammates, or storage.
- Connect billing flows later if you use Stripe.

### 8. Prepare deployment
- Run the API on EC2.
- Run the web app on EC2 or a managed frontend host.
- Use RDS for PostgreSQL.
- Store secrets in AWS Secrets Manager or SSM Parameter Store.
- Add CloudWatch logging and alerts.

## Database tables

### users
- id
- cognito_sub
- email
- name
- created_at

### workspaces
- id
- name
- slug
- plan
- created_at

### workspace_members
- id
- workspace_id
- user_id
- role
- status
- created_at

### clients
- id
- workspace_id
- name
- email
- company
- status
- created_at

### tasks
- id
- workspace_id
- client_id
- title
- description
- status
- assigned_to
- due_date
- created_at

### files
- id
- workspace_id
- client_id
- uploaded_by
- filename
- file_url
- is_client_visible
- created_at

### invitations
- id
- workspace_id
- email
- role
- token
- expires_at
- created_at

### subscriptions
- id
- workspace_id
- plan
- status
- renewal_date
- created_at

### audit_logs
- id
- workspace_id
- user_id
- action
- entity_type
- entity_id
- metadata
- created_at

## API routes

### Auth
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/reset-password`

### Workspaces
- `GET /api/v1/workspaces`
- `POST /api/v1/workspaces`
- `POST /api/v1/workspaces/:id/invite`

### Clients
- `GET /api/v1/clients`
- `POST /api/v1/clients`
- `PATCH /api/v1/clients/:id`
- `DELETE /api/v1/clients/:id`

### Tasks
- `GET /api/v1/tasks`
- `POST /api/v1/tasks`
- `PATCH /api/v1/tasks/:id`

### Files
- `GET /api/v1/files`
- `POST /api/v1/files/upload`

### Billing
- `GET /api/v1/billing`
- `POST /api/v1/billing/subscribe`

## Environment variables

```bash
DATABASE_URL=
COGNITO_USER_POOL_ID=
COGNITO_CLIENT_ID=
COGNITO_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=
NEXT_PUBLIC_API_URL=
```

## MVP build order

1. Set up auth and workspace creation.
2. Build client management.
3. Add tasks and file uploads.
4. Add invitations and role checks.
5. Add billing and plan enforcement.
6. Deploy to AWS.

## Definition of done

The MVP is ready when a user can:
- sign up and log in
- create a workspace
- add clients
- create tasks
- upload files
- invite teammates
- view billing status

## Demo image

The demo interface mockup is included as `demo-interface.png`.
