"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { useRouter } from "next/navigation";
import { UPLOAD_RECEIPT } from "@/graphql/mutations/uploadReceipt";

export default function UploadReceiptForm({ sessionId }) {
  const [file, setFile] = useState(null);
  const [totalAmount, setTotalAmount] = useState(null);
  const [uploadReceipt, { loading, error }] = useMutation(UPLOAD_RECEIPT);
  const router = useRouter();

  async function handleUpload() {
    if (!file) {
      alert("Please select an image file");
      return;
    }

    const base64 = await new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onload = () => res(reader.result.split(",")[1]);
      reader.onerror = rej;
      reader.readAsDataURL(file);
    });

    try {
      const result = await uploadReceipt({
        variables: { sessionId, imageBase64: base64, imageUrl: "" },
      });

      const total = result.data?.uploadReceipt?.totalAmount;
      setTotalAmount(total ?? 0);
    } catch (err) {
      console.error("Upload error:", err);
    }
  }

  function handleContinue() {
    router.push(`/session/${sessionId}/split`);
  }

  return (
    <div className="bg-white bg-opacity-90 p-6 rounded-lg shadow-md max-w-xl mx-auto space-y-4">
      <label className="block">
        <span className="sr-only">Choose receipt image</span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files[0])}
          className="
            w-full text-gray-900
            file:mr-4 file:py-2 file:px-4
            file:rounded file:border-0
            file:text-sm file:font-semibold
            file:bg-green-600 file:text-white
            hover:file:bg-green-700
            placeholder-gray-700
          "
        />
      </label>

      <button
        onClick={handleUpload}
        disabled={loading}
        className="
          w-full py-3 bg-green-600 hover:bg-green-700
          text-white font-medium rounded
          focus:outline-none focus:ring-2 focus:ring-green-500
          disabled:opacity-50
        "
      >
        {loading ? "Uploading…" : "Upload Receipt"}
      </button>

      {error && <p className="text-red-700 text-center">{error.message}</p>}

      {totalAmount !== null && (
        <div className="text-center space-y-4">
          <p className="text-lg text-gray-800">
            Total detected: <span className="font-semibold">${totalAmount.toFixed(2)}</span>
          </p>
          <button
            onClick={handleContinue}
            className="w-full py-2 bg-purple-600 text-white rounded"
          >
            Continue to Split
          </button>
        </div>
      )}
    </div>
  );
}
