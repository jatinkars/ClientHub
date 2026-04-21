# ClientHub SaaS

A full-stack SaaS starter for a multi-tenant client portal built with:

- Next.js
- Node.js + Express
- TypeScript
- Tailwind CSS
- AWS Cognito
- PostgreSQL on RDS
- Prisma
- AWS S3 for file storage
- EC2 for deployment

## Structure

```bash
apps/
  api/   # Express API
  web/   # Next.js frontend
packages/
  shared/ # shared schemas and types
```

## Local development

1. Copy env files from `.env.example` into `apps/api/.env` and `apps/web/.env.local`
2. Start PostgreSQL locally or point to RDS
3. Run:

```bash
pnpm install
pnpm db:push
pnpm dev
```

## Included features

- Cognito-ready auth middleware
- Workspace and membership model
- Clients, tasks, files, invitations, and subscriptions
- Presigned S3 upload endpoint
- Dashboard and product pages
- Prisma schema for PostgreSQL

## Notes

This is a production-grade starter. Some flows are intentionally thin so you can tailor billing, email delivery, and S3 bucket policy to your exact product.
