# ClientFlow

## Step 0: Project Setup

### Create the Project Folder

Create the folder `Desktop/Pluqora/clientflow`.

### Create the Next.js Project

```bash
pnpm create next-app@latest clientflow
```

Select **Customize settings** and choose:

| Option           | Choice |
| ---------------- | ------ |
| TypeScript       | Yes    |
| ESLint           | Yes    |
| Tailwind CSS     | Yes    |
| `src/` directory | Yes    |
| App Router       | Yes    |
| Import alias     | Yes    |
| React Compiler   | No     |

### Install Dependencies

Run the following commands inside `clientflow/`.

Database, environment variables, and validation:

```bash
pnpm add drizzle-orm postgres dotenv zod
```

Development tools:

```bash
pnpm add -D drizzle-kit tsx
```

Authentication:

```bash
pnpm add better-auth @better-auth/drizzle-adapter
```

### Verify Peer Dependencies

```bash
pnpm peers check
```

Output:

```text
No peer dependency issues found
```

## Step 1: Database Connection

Create a database connection using Drizzle ORM.

### Directory Structure

```text
clientflow/
└── src/
    └── db/
        └── index.ts
```

### `src/db/index.ts`

```typescript
import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';

const db_url = process.env.DATABASE_URL;

if (!db_url) {
    throw new Error("DATABASE_URL is missing!");
}

export const db = drizzle(db_url);
```

## Step 2: Authentication Setup

### Directory Structure

```text
clientflow/
├── drizzle.config.ts
└── src/
    ├── db/
    │   └── index.ts
    └── modules/
        └── auth/
            ├── schemas/
            │   └── auth.ts
            └── server/
                └── auth.ts
```

### Configure Better Auth

Configure Better Auth with the Drizzle adapter and enable email and password authentication.

`src/modules/auth/server/auth.ts`

```typescript
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
});
```

### Generate the Auth Schema

Generate the authentication schema using the Better Auth CLI:

```bash
pnpm dlx auth@latest generate --config ./src/modules/auth/server/auth.ts --output ./src/modules/auth/schemas/auth.ts
```

### Configure Drizzle

Define the schema paths using a glob pattern.

`drizzle.config.ts`

```typescript
import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './drizzle',
  schema: './src/modules/**/schemas/*.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

### Generate the Migration Files

```bash
pnpm exec drizzle-kit generate
```

### Apply the Migrations

```bash
pnpm exec drizzle-kit migrate
```

## Step 3: Connect the Auth Schema

Pass the generated schema to the Drizzle adapter so Better Auth can access the database tables.

`src/modules/auth/server/auth.ts`

```typescript
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import * as authSchema from "@/modules/auth/schemas/auth";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: authSchema,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
});
```