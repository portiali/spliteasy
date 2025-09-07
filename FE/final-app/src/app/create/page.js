"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@apollo/client";
import { CREATE_SESSION } from "@/graphql/mutations/createSession";

export default function CreateSessionPage() {
  const [leaderUserId, setLeaderUserId] = useState("");
  const [sessionName, setSessionName]    = useState("");
  const [createSession, { loading, error }] = useMutation(CREATE_SESSION);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    const { data } = await createSession({
      variables: { leaderUserId, sessionName },
    });
    window.sessionStorage.setItem(`userID-${data.createSession.id}`, leaderUserId);
    router.push(`/session/${data.createSession.id}`);
  }

  return (
    <main className="flex items-center justify-center min-h-screen bg-purple-50">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white bg-opacity-90 p-6 rounded-lg shadow-md space-y-6"
      >
        <h2 className="text-2xl font-semibold text-gray-800 text-center">
          Create a Session
        </h2>

        <input
          type="text"
          placeholder="Your User ID"
          value={leaderUserId}
          onChange={(e) => setLeaderUserId(e.target.value)}
          required
          className="
            w-full px-4 py-2 border border-gray-300 rounded
            text-gray-900 placeholder-gray-500
            focus:outline-none focus:ring-2 focus:ring-purple-500
          "
        />

        <input
          type="text"
          placeholder="Session Name"
          value={sessionName}
          onChange={(e) => setSessionName(e.target.value)}
          required
          className="
            w-full px-4 py-2 border border-gray-300 rounded
            text-gray-900 placeholder-gray-500
            focus:outline-none focus:ring-2 focus:ring-purple-500
          "
        />

        <button
          type="submit"
          disabled={loading}
          className="
            w-full py-2 bg-purple-600 hover:bg-purple-700
            text-white font-medium rounded
            focus:outline-none focus:ring-2 focus:ring-purple-500
            disabled:opacity-50
          "
        >
          {loading ? "Creating…" : "Create Session"}
        </button>

        {error && (
          <p className="text-red-600 text-center">{error.message}</p>
        )}
      </form>
    </main>
  );
}
