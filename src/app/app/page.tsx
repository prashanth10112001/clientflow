import { getCurrentSession } from "@/modules/auth/server/session";
import { redirect } from "next/navigation";

export default async function App() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }
  redirect("/dashboard");
}
