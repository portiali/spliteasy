'use client';
import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useMutation } from '@apollo/client';
import { FINALIZE_PAYMENT } from '@/graphql/mutations/finalizePayment';

export default function PaymentPage() {
  const { sessionId } = useParams();
  const [finalize, { loading, error }] = useMutation(FINALIZE_PAYMENT);
  const [cardAmount, setCardAmount] = useState('');
  const router = useRouter();

  async function onPay() {
    await finalize({ variables: { sessionId, amount: parseFloat(cardAmount) } });
    router.push('/'); // back to home or success page
  }

  return (
    <div className="p-6 max-w-md mx-auto bg-white rounded shadow space-y-4">
      <h2 className="text-xl font-semibold">Complete Payment</h2>
      <input
        type="number"
        placeholder="Card Amount"
        value={cardAmount}
        onChange={e => setCardAmount(e.target.value)}
        className="w-full px-3 py-2 border rounded"
      />
      <button
        onClick={onPay}
        disabled={loading}
        className="w-full py-2 bg-green-600 text-white rounded"
      >
        {loading ? 'Processing…' : 'Pay'}
      </button>
      {error && <p className="text-red-500">{error.message}</p>}
    </div>
  );
}
