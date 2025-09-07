"use client";

import { useQuery } from "@apollo/client";
import { useParams, useRouter } from "next/navigation";
import { GET_SESSION } from "@/graphql/queries/getSession";
import SessionClientView from "@/components/SessionClientView";

export default function ConfirmPage() {
  const { sessionId } = useParams();
  const router = useRouter();
  const { data, loading, error } = useQuery(GET_SESSION, {
    variables: { sessionId },
  });

  if (loading) return <p className="p-6 text-center">Loading…</p>;
  if (error)
    return (
      <p className="p-6 text-center text-red-600">Error: {error.message}</p>
    );

  const sess = data.getSession;
  const items = sess.items || [];
  const total = items.reduce((sum, it) => sum + it.itemPrice, 0).toFixed(2);

  return (
    <div className="p-6 max-w-xl mx-auto space-y-6">
      {/* header */}
      <SessionClientView sessionId={sessionId} />

      {/* list of parsed items */}
      <div className="bg-white bg-opacity-90 p-6 rounded-lg shadow space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900">
          Confirm Receipt Items
        </h2>
        <ul className="list-disc list-inside text-gray-800 space-y-1">
          {items.map((it) => (
            <li key={it.itemId}>
              {it.itemName} — ${it.itemPrice.toFixed(2)}
            </li>
          ))}
        </ul>
        <p className="text-lg font-bold text-gray-900">Total: ${total}</p>
        <button
          onClick={() => router.push(`/session/${sessionId}/split`)}
          className="w-full py-2 bg-purple-600 text-white rounded"
        >
          Looks Good – Split Bill
        </button>
      </div>
    </div>
  );
}
