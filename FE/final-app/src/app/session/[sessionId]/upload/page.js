"use client";

import { useQuery } from "@apollo/client";
import { useParams, useRouter } from "next/navigation";
import { GET_SESSION } from "@/graphql/queries/getSession";
import SessionClientView from "@/components/SessionClientView";
import UploadReceiptForm from "@/components/UploadReceiptForm";

export default function UploadPage() {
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
  const userId = window.localStorage.getItem("userID");

  // non-creator joiners just see a waiting message
  if (userId !== sess.leaderUserId) {
    return (
      <p className="p-6 text-center text-gray-700">
        Waiting for the session creator to upload the receipt…
      </p>
    );
  }

  // creator, show header + upload form
  return (
    <div className="p-6 max-w-xl mx-auto space-y-6">
      {/* header: session name, code & members */}
      <SessionClientView sessionId={sessionId} />

      {/* upload form */}
      <UploadReceiptForm sessionId={sessionId} />
    </div>
  );
}
