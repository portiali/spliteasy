"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function FinalizePage() {
  const { sessionId } = useParams();
  const router = useRouter();

  const [showPopup, setShowPopup] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);

  const handlePay = () => {
    setShowPopup(true);

    // Simulate biometric verification delay
    setTimeout(() => {
      setPaymentDone(true);
    }, 2000);
  };

  const handleClose = () => {
    setShowPopup(false);
    setPaymentDone(false);
    router.push("/"); 
  };

  return (
    <div className="p-6 max-w-md mx-auto bg-white bg-opacity-90 rounded-lg shadow space-y-4 text-center">
      <h2 className="text-2xl font-semibold text-gray-900">Complete Payment</h2>

      <button
        onClick={handlePay}
        disabled={showPopup}
        className="w-full py-2 bg-green-600 text-white rounded text-lg"
      >
        Pay Now
      </button>

      {showPopup && !paymentDone && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center space-y-4">
            <img
              src="/biometric.png"
              alt="Biometric Verification"
              className="w-24 h-24"
            />
            <p className="text-gray-700 font-medium">Verifying your identity…</p>
          </div>
        </div>
      )}

      {showPopup && paymentDone && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center space-y-4">
            <p className="text-green-600 font-bold text-xl">Payment Completed!</p>
            <button
              onClick={handleClose}
              className="mt-2 py-2 px-6 bg-blue-600 text-white rounded"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
