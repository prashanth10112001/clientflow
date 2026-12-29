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

## Step 4: API Route, Auth Client, and Validations

### Directory Structure

```text
clientflow/
└── src/
    ├── app/
    │   └── api/
    │       └── auth/
    │           └── [...all]/
    │               └── route.ts
    └── modules/
        └── auth/
            ├── client/
            │   └── auth-client.ts
            └── validations/
                └── auth.ts
```

### Create the Auth API Route

Create a catch-all route to handle Better Auth requests.

`src/app/api/auth/[...all]/route.ts`

```typescript
import { auth } from "@/modules/auth/server/auth"; // Path to the auth file
import { toNextJsHandler } from "better-auth/next-js";

export const { POST, GET } = toNextJsHandler(auth);
```

### Create the Auth Client

Create a Better Auth client to call authentication methods directly from the client side.

`src/modules/auth/client/auth-client.ts`

```typescript
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();
```

### Add Validations

Define Zod schemas to validate the registration and login inputs.

`src/modules/auth/validations/auth.ts`

```typescript
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(20),
  email: z.email().trim(),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.email().trim(),
  password: z.string().min(8).max(128),
});

type RegisterInput = z.infer<typeof registerSchema>;
type LoginInput = z.infer<typeof loginSchema>;
```