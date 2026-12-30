import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-4xl p-10">
      <h1 className="text-4xl font-bold">ClientFlow</h1>

      <p className="mt-4 text-lg">
        Manage clients, projects, and teams in one workspace.
      </p>

      <div className="mt-8 flex gap-4">
        <Link
          href="/register"
          className="rounded bg-black px-5 py-3 text-white"
        >
          Get Started
        </Link>

        <Link href="/login" className="rounded border px-5 py-3">
          Login
        </Link>
      </div>
    </main>
  );
}
