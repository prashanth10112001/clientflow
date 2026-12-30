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

`src/modules/auth/client/authClient.ts`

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


## Step 5: Basic Authentication (Sign Up, Sign In, and Sign Out)

### Directory Structure

```text
clientflow/
└── src/
    ├── app/
    │   ├── (auth)/
    │   │   ├── login/
    │   │   │   └── page.tsx
    │   │   └── register/
    │   │       └── page.tsx
    │   ├── (protected)/
    │   │   └── dashboard/
    │   │       └── page.tsx
    │   └── app/
    │       └── page.tsx
    └── modules/
        └── auth/
            ├── components/
            │   ├── loginForm.tsx
            │   ├── logoutButton.tsx
            │   └── registerForm.tsx
            └── server/
                └── session.ts
```

### Get the Current Session

`src/modules/auth/server/session.ts`

```typescript
import { headers } from "next/headers";
import { auth } from "./auth";

export async function getCurrentSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}
```

### Create the Register Form

`src/modules/auth/components/registerForm.tsx`

```tsx
"use client";

import { useState } from "react";
import { registerSchema } from "../validations/auth";
import { authClient } from "../client/auth-client";
import { useRouter } from "next/navigation";

export function RegisterForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const result = registerSchema.safeParse({
      name,
      email,
      password,
    });

    if (!result.success) {
      setError("Please enter valid registration details.");
      return;
    }

    setLoading(true);
    try {
      const response = await authClient.signUp.email(result.data);
      if (response.error) {
        setError(response.error.message ?? "Registration failed!");
        return;
      }

      router.replace("/app");
      router.refresh();
    } catch (error) {
      setError("Unable to register. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <h1 className="text-2xl font-bold">Create Account</h1>
        <input
          className="w-full rounded border p-3"
          type="text"
          name="name"
          placeholder="Full Name"
          aria-label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={2}
          maxLength={20}
          required
        />
        <input
          className="w-full rounded border p-3"
          type="email"
          name="email"
          placeholder="Email Address"
          aria-label="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="w-full rounded border p-3"
          type="password"
          name="password"
          placeholder="Enter password"
          aria-label="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          maxLength={128}
          required
        />
        {error && (
          <p role="alert" className="text-red-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="w-full rounded bg-black p-3 text-white disabled:opacity-50"
          disabled={loading}
        >
          Submit
        </button>
      </form>
    </>
  );
}
```

### Create the Login Form

`src/modules/auth/components/loginForm.tsx`

```tsx
"use client";

import { useState } from "react";
import { loginSchema } from "../validations/auth";
import { authClient } from "../client/auth-client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const result = loginSchema.safeParse({
      email,
      password,
    });

    if (!result.success) {
      setError("Please enter valid login details.");
      return;
    }

    setLoading(true);
    try {
      const response = await authClient.signIn.email(result.data);
      if (response.error) {
        setError(
          response.error.message ?? "Invalid email or password. Sign in failed!",
        );
        return;
      }

      router.replace("/app");
      router.refresh();
    } catch (error) {
      setError("Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <input
          className="w-full rounded border p-3"
          type="email"
          name="email"
          placeholder="Email Address"
          aria-label="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="w-full rounded border p-3"
          type="password"
          name="password"
          placeholder="Enter password"
          aria-label="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && (
          <p role="alert" className="text-red-600">
            {error}
          </p>
        )}
        <Link href="/register" className="block text-sm underline">
          Create an account
        </Link>
        <button
          type="submit"
          className="w-full rounded bg-black p-3 text-white disabled:opacity-50"
          disabled={loading}
        >
          Submit
        </button>
      </form>
    </>
  );
}
```

### Create the Logout Button

`src/modules/auth/components/logoutButton.tsx`

```tsx
"use client";

import { useState } from "react";
import { authClient } from "../client/auth-client";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      const result = await authClient.signOut();

      if (result.error) {
        throw new Error("Logout failed");
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      alert("Unable to log out. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={handleLogout}
        disabled={loading}
        type="button"
        className="rounded bg-red-600 px-5 py-3 text-white disabled:opacity-50"
      >
        {loading ? "Signing out..." : "Logout"}
      </button>
    </>
  );
}
```

### Create the Register Page

`src/app/(auth)/register/page.tsx`

```tsx
import { RegisterForm } from "@/modules/auth/components/registerForm";

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-md p-8">
      <RegisterForm />
    </main>
  );
}
```

### Create the Login Page

`src/app/(auth)/login/page.tsx`

```tsx
import { LoginForm } from "@/modules/auth/components/loginForm";

export default function LoginPage() {
  return (
    <>
      <main className="mx-auto max-w-md p-8">
        <LoginForm />
      </main>
    </>
  );
}
```

### Create the Protected Dashboard

`src/app/(protected)/dashboard/page.tsx`

```tsx
import { LogoutButton } from "@/modules/auth/components/logoutButton";
import { getCurrentSession } from "@/modules/auth/server/session";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-3xl font-bold">ClientFlow Dashboard</h1>
      <p className="mt-4">Welcome, {session.user.name}</p>
      <p className="mt-2">Email: {session.user.email}</p>
      <p className="mt-2">User ID: {session.user.id}</p>

      <div className="mt-8">
        <LogoutButton />
      </div>
    </main>
  );
}
```

### Redirect Based on Session

`src/app/app/page.tsx`

```tsx
import { getCurrentSession } from "@/modules/auth/server/session";
import { redirect } from "next/navigation";

export default async function App() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  redirect("/dashboard");
}
```