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
