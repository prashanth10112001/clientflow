"use client";

import { useState } from "react";
import { registerSchema } from "../validations/auth";
import { authClient } from "../client/authClient";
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
        setError(response.error.message ?? "Registration Failed!!!");
        return;
      }

      router.replace("/app");
      router.refresh();
    } catch (error) {
      setError("Unable to register. Please try again...");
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
