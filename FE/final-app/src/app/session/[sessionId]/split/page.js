"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { SPLIT_EVENLY } from "@/graphql/mutations/splitEvenly";
import { SET_TIP } from "@/graphql/mutations/setTip";
import { useParams, useRouter } from "next/navigation";

export default function SplitPage() {
  const { sessionId } = useParams();
  const router = useRouter();
  const [tipAmount, setTipAmount] = useState(0);
  const [tipSet] = useMutation(SET_TIP);
  const [splitEvenly, { loading }] = useMutation(SPLIT_EVENLY);

  const handleSetTip = async () => {
    try {
      await tipSet({ variables: { sessionId, amount: tipAmount } });
    } catch (err) {
      console.error("Failed to set tip:", err);
    }
  };

  const doEven = async () => {
    await handleSetTip(); // ensure tip is applied before splitting
    await splitEvenly({ variables: { sessionId } });
    router.push(`/session/${sessionId}/summary`);
  };

  return (
    <div className="p-6 max-w-md mx-auto bg-white bg-opacity-90 rounded-lg shadow space-y-6">
      <h2 className="text-2xl font-semibold text-gray-900">How to split?</h2>

      <div>
        <label
          htmlFor="tip-input"
          className="block mb-1 font-medium text-gray-700"
        >
          Tip Amount ($)
        </label>
        <input
          id="tip-input"
          type="number"
          min="0"
          step="0.01"
          value={tipAmount}
          onChange={(e) => setTipAmount(parseFloat(e.target.value) || 0)}
          className="w-full px-3 py-2 border border-gray-300 rounded mb-2"
        />
      </div>

      <button
        onClick={doEven}
        disabled={loading}
        className="w-full py-2 bg-purple-600 text-white rounded"
      >
        {loading ? "Splitting…" : "Split Evenly"}
      </button>

      <button
        onClick={async () => {
          await handleSetTip();
          router.push(`/session/${sessionId}/assign`);
        }}
        className="w-full py-2 bg-gray-200 text-gray-900 rounded"
      >
        Split by Item
      </button>
    </div>
  );
}
