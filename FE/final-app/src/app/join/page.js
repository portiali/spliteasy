"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLazyQuery, useMutation } from "@apollo/client";
import { GET_SESSION_ID_BY_CODE } from "@/graphql/queries/getSessionIdByCode";
import { ADD_MEMBER } from "@/graphql/mutations/addMember";

export default function JoinPage() {
  const [sessionCode, setSessionCode] = useState("");
  const [memberId, setMemberId] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();

  const [getIdByCode] = useLazyQuery(GET_SESSION_ID_BY_CODE);
  const [addMember, { loading }] = useMutation(ADD_MEMBER);

  useEffect(() => {
    const codeFromUrl = searchParams.get("sessionCode");
    if (codeFromUrl) {
      setSessionCode(codeFromUrl);
    }
  }, [searchParams]);

  async function handleJoin() {
    setError("");
    if (!sessionCode || !memberId) {
      return setError("Both fields are required");
    }

    const { data } = await getIdByCode({
      variables: { sessionCode },
    });
    const sessionId = data?.getSessionIdByCode;
    if (!sessionId) {
      return setError("Invalid code");
    }

    await addMember({ variables: { sessionId, memberId } });
    window.sessionStorage.setItem(`userID-${sessionId}`, memberId);
    router.push(`/session/${sessionId}`);
  }

  return (
    <main className="flex items-center justify-center min-h-screen bg-purple-50">
      <div className="w-full max-w-md bg-white bg-opacity-90 p-6 rounded-lg shadow-md space-y-6">
        <h2 className="text-2xl font-semibold text-gray-800 text-center">
          Join a Session
        </h2>

        <input
          value={sessionCode}
          onChange={(e) => setSessionCode(e.target.value)}
          placeholder="Session Code"
          className="
            w-full px-4 py-2 border border-gray-300 rounded
            text-gray-900 placeholder-gray-500
            focus:outline-none focus:ring-2 focus:ring-purple-500
          "
        />

        <input
          value={memberId}
          onChange={(e) => setMemberId(e.target.value)}
          placeholder="Your User ID"
          className="
            w-full px-4 py-2 border border-gray-300 rounded
            text-gray-900 placeholder-gray-500
            focus:outline-none focus:ring-2 focus:ring-purple-500
          "
        />

        <button
          onClick={handleJoin}
          disabled={loading}
          className="
            w-full py-2 bg-purple-600 hover:bg-purple-700
            text-white font-medium rounded
            focus:outline-none focus:ring-2 focus:ring-purple-500
            disabled:opacity-50
          "
        >
          {loading ? "Joining…" : "Join Session"}
        </button>

        {error && <p className="text-red-600 text-center">{error}</p>}
      </div>
    </main>
  );
}
