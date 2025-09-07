"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@apollo/client";
import { useParams, useRouter } from "next/navigation";
import SessionClientView from "@/components/SessionClientView";
import UploadReceiptForm from "@/components/UploadReceiptForm";
import { GET_SESSION } from "@/graphql/queries/getSession";

export default function SessionPage() {
  const { sessionId } = useParams();
  const router = useRouter();

  const { data, loading, error } = useQuery(GET_SESSION, {
    variables: { sessionId },
    pollInterval: 2000,
  });

  const [userId, setUserId] = useState(undefined);

  useEffect(() => {
    setUserId(window.sessionStorage.getItem(`userID-${sessionId}`));
  }, [sessionId]);

  // Redirect to summary page when receipt exists and split is completed
  useEffect(() => {
    if (data?.getSession?.splitCompleted) {
      router.push(`/session/${sessionId}/summary`);
    }
  }, [data, router, sessionId]);

  if (loading || userId === undefined) {
    return <p className="p-6 text-center">Loading…</p>;
  }

  if (error) {
    return (
      <p className="p-6 text-center text-red-600">
        Error: {error.message}
      </p>
    );
  }

  const sess = data.getSession;
  const isLeader = userId === sess.leaderUserId;
  const hasReceipt = Boolean(sess.receiptId);

  return (
    <div className="p-6 max-w-xl mx-auto space-y-6">
      {/* always show the code + members */}
      <SessionClientView sessionId={sessionId} />

      {/* if no receipt yet… */}
      {!hasReceipt && (
        isLeader ? (
          /* leader sees upload form inline */
          <UploadReceiptForm sessionId={sessionId} />
        ) : (
          /* joiners see waiting message */
          <p className="text-center text-gray-700">
            Waiting for the session creator to upload the receipt…
          </p>
        )
      )}

      {/* You can optionally render other things here if needed */}
    </div>
  );
}
