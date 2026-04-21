# ClientHub SaaS

A multi-tenant SaaS starter for freelancers and small agencies. Built with **Node.js, Next.js, TypeScript, Tailwind CSS, PostgreSQL, AWS Cognito, AWS RDS, and AWS EC2**.

## What this project does

ClientHub gives each business its own workspace to:

- sign up and log in securely
- create and manage clients
- assign tasks and track progress
- upload and share files
- invite teammates and clients
- manage subscription plans

---

## Tech stack

**Frontend**
- Next.js
- TypeScript
- Tailwind CSS
- React Query
- Zod

**Backend**
- Node.js
- Express or NestJS
- TypeScript
- Prisma or Drizzle
- Zod

**Database**
- PostgreSQL on AWS RDS

**Authentication**
- AWS Cognito

**Infrastructure**
- AWS EC2 for API hosting
- AWS S3 for file storage
- AWS CloudWatch for logs

---

## Step-by-step implementation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd clienthub-saas
```

### 2. Install dependencies

If this is a monorepo, install from the root:

```bash
npm install
```

If your apps are separated, install in each package:

```bash
cd apps/web && npm install
cd ../api && npm install
```

### 3. Set up environment variables

Create `.env` files for the frontend and backend.

#### API `.env`

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/clienthub
COGNITO_REGION=us-east-1
COGNITO_USER_POOL_ID=your_user_pool_id
COGNITO_CLIENT_ID=your_client_id
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
S3_BUCKET_NAME=your_bucket_name
JWT_ISSUER=https://cognito-idp.us-east-1.amazonaws.com/your_user_pool_id
```

#### Web `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_COGNITO_USER_POOL_ID=your_user_pool_id
NEXT_PUBLIC_COGNITO_CLIENT_ID=your_client_id
NEXT_PUBLIC_AWS_REGION=us-east-1
```

### 4. Create the PostgreSQL database

Use PostgreSQL locally first, then move to AWS RDS.

Example local setup with Docker:

```bash
docker run --name clienthub-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=clienthub \
  -p 5432:5432 \
  -d postgres:16
```

### 5. Run database migrations

If you are using Prisma:

```bash
npx prisma migrate dev
npx prisma generate
```

If you are using a different ORM, run its migration command here.

### 6. Configure AWS Cognito

Create a Cognito User Pool with:

- email sign-in enabled
- password policy enabled
- app client for web login
- hosted UI or custom login flow

Then copy these values into your environment variables:

- User Pool ID
- App Client ID
- AWS region

Your backend should validate incoming JWTs against Cognito.

### 7. Configure S3 file storage

Create an S3 bucket for uploads.

Use the backend to generate presigned upload URLs so the frontend can upload files securely without exposing AWS secrets.

### 8. Start the backend API

From the API folder:

```bash
npm run dev
```

The API should expose routes like:

- `GET /api/v1/health`
- `POST /api/v1/auth/login`
- `POST /api/v1/workspaces`
- `GET /api/v1/clients`
- `POST /api/v1/tasks`
- `POST /api/v1/files/upload-url`

### 9. Start the frontend app

From the web folder:

```bash
npm run dev
```

The frontend should connect to the API and handle:

- login
- dashboard
- clients
- tasks
- files
- billing

### 10. Build the core data model

Create these tables first:

- `users`
- `workspaces`
- `workspace_members`
- `clients`
- `tasks`
- `files`
- `invitations`
- `subscriptions`
- `audit_logs`

Each tenant-owned table must include `workspace_id`.

### 11. Implement authentication

Connect Cognito to the app in this order:

1. sign up
2. sign in
3. token verification
4. session persistence
5. protected routes

Your backend middleware should:

- validate the JWT
- extract the user identity
- load the user record from the database
- confirm the user belongs to the requested workspace

### 12. Implement workspace access control

Every API request should check:

- is the user authenticated?
- is the user a member of the workspace?
- does the role allow this action?

Use roles such as:

- owner
- admin
- member
- client

### 13. Build the client management flow

Implement the client module next:

- create client
- edit client
- archive client
- list clients
- filter by active or archived

Suggested pages:

- `/clients`
- `/clients/new`
- `/clients/[id]`

### 14. Build the task management flow

Add task features after clients:

- create task
- assign to team member
- set status
- set due date
- attach to client

Suggested statuses:

- todo
- in_progress
- done

Suggested pages:

- `/tasks`
- `/tasks/new`
- `/tasks/[id]`

### 15. Build file uploads

For files:

1. request a presigned upload URL from the API
2. upload the file directly to S3
3. save file metadata in PostgreSQL
4. show the file in the client or task view

Keep internal files separate from client-visible files.

### 16. Build invitations

Add workspace invitations:

- owner sends invite by email
- invite contains a token
- invited user accepts and joins workspace
- role is assigned during invite

### 17. Add billing

Start with a simple billing model:

- free plan
- pro plan
- team plan

Store the current plan in `subscriptions` and enforce plan limits in the backend.

### 18. Add audit logs

Log important actions such as:

- login
- invite sent
- client created
- task updated
- file uploaded
- plan changed

This helps debugging and security review later.

### 19. Add validation

Use Zod schemas on both frontend and backend.

Validate:

- email formats
- names
- IDs
- file types
- task statuses
- workspace roles

### 20. Add error handling and loading states

Every page should handle:

- loading
- empty state
- validation errors
- server errors
- permission denied

### 21. Add tests

Start with these tests:

- auth middleware
- workspace access control
- client creation
- task creation
- file upload URL generation

Recommended testing layers:

- unit tests for business logic
- integration tests for API routes
- basic end-to-end tests for core flows

### 22. Prepare for deployment

For production deployment:

- host the API on EC2
- host the frontend on Vercel or EC2
- use RDS for PostgreSQL
- store uploads in S3
- manage secrets with AWS Secrets Manager or SSM
- use CloudWatch for logs

### 23. Set up CI/CD

Add a pipeline that runs:

- install
- lint
- typecheck
- tests
- build
- deploy

### 24. Harden security

Before launch, confirm:

- HTTPS is enabled
- secrets are not committed
- CORS is restricted
- rate limiting is enabled on auth routes
- workspace data is isolated
- presigned upload URLs expire quickly

### 25. Launch the MVP

The first release should include:

- login and signup
- workspace creation
- client management
- task management
- file uploads
- invitations
- basic billing

Do not wait for advanced analytics or integrations before launch.

---

## Suggested project structure

```bash
clienthub-saas/
  apps/
    web/
    api/
  packages/
    db/
    shared/
    ui/
  infra/
  docs/
  docker-compose.yml
  package.json
  README.md
```

---

## Local development flow

1. Start PostgreSQL with Docker.
2. Run migrations.
3. Configure Cognito and S3 variables.
4. Start the API.
5. Start the web app.
6. Create a workspace.
7. Add a client.
8. Create a task.
9. Upload a file.
10. Invite another user.

---

## Useful npm scripts

```json
{
  "scripts": {
    "dev": "run dev for all apps",
    "build": "build all apps",
    "lint": "lint all apps",
    "test": "run all tests",
    "db:migrate": "run database migrations",
    "db:generate": "generate ORM client"
  }
}
```

---

## MVP checklist

- [ ] Monorepo created
- [ ] Database schema implemented
- [ ] Cognito auth working
- [ ] Workspace creation working
- [ ] Client CRUD working
- [ ] Task CRUD working
- [ ] File upload working
- [ ] Invitations working
- [ ] Billing skeleton added
- [ ] Tests passing
- [ ] Production deployment ready

---

## Next improvements

After MVP, add:

- email notifications
- comments on tasks
- activity feed
- search and filters
- analytics dashboard
- integration with Slack and Google Drive
- Stripe billing automation

---

## Deployment checklist

- [ ] Use a custom domain
- [ ] Enable TLS certificates
- [ ] Configure backups for RDS
- [ ] Enable CloudWatch logs
- [ ] Store secrets securely
- [ ] Set up environment-specific config
- [ ] Test restore and rollback process

---

## License

Choose a license before publishing the repository publicly.

Common choices:

- MIT
- Apache 2.0
- Proprietary for private SaaS use

