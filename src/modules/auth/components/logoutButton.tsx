"use client";
import { useState } from "react";
import { authClient } from "../client/authClient";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      const result = await authClient.signOut();

      if (result.error) {
        throw new Error("Logout Failed");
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
