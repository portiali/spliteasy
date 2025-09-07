"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { GET_SESSION } from "@/graphql/queries/getSession";
import { ACCEPT_SHARE } from "@/graphql/mutations/acceptShare";
import { useParams, useRouter } from "next/navigation";

export default function SummaryPage() {
  const { sessionId } = useParams();
  const router = useRouter();

  const { data, loading, error } = useQuery(GET_SESSION, {
    variables: { sessionId },
    fetchPolicy: "network-only",
    pollInterval: 2000,
  });

  const [acceptShare] = useMutation(ACCEPT_SHARE);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    setUserId(window.sessionStorage.getItem(`userID-${sessionId}`));
  }, [sessionId]);

  if (loading) return <p>Loading…</p>;
  if (error) return <p className="text-red-600">Error: {error.message}</p>;

  const members = data.getSession.members;
  const allAccepted = members.every((m) => m.acceptanceStatus === "accepted");

  const handleAccept = async () => {
    await acceptShare({
      variables: { sessionId, userId },
    });
  };

  return (
    <div className="p-6 max-w-xl mx-auto bg-white bg-opacity-90 rounded-lg shadow space-y-6">
      <h2 className="text-2xl font-semibold text-gray-900">Review Splits</h2>
      <ul className="space-y-2">
        {members.map((m) => (
          <li
            key={m.userId}
            className="flex justify-between items-center text-gray-800"
          >
            <span>{m.userId}</span>
            <span>${m.allocatedAmount.toFixed(2)}</span>

            {m.userId === userId && m.acceptanceStatus !== "accepted" && (
              <button
                onClick={handleAccept}
                className="ml-4 py-1 px-3 bg-blue-600 text-white rounded"
              >
                Accept
              </button>
            )}

            <span
              className={`ml-4 ${
                m.acceptanceStatus === "accepted"
                  ? "text-green-600"
                  : "text-orange-600"
              }`}
            >
              {m.acceptanceStatus}
            </span>
          </li>
        ))}
      </ul>

      {allAccepted && (
        <button
          onClick={() => router.push(`/session/${sessionId}/finalize`)}
          className="w-full py-2 bg-green-600 text-white rounded"
        >
          Finalize Payments
        </button>
      )}
    </div>
  );
}
