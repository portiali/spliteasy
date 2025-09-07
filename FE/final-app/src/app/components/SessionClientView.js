'use client';
import { useEffect, useState } from 'react';
import { useQuery, useSubscription } from '@apollo/client';
import { GET_SESSION } from '@/graphql/queries/getSession';
import { ON_MEMBER_ADDED } from '@/graphql/subscriptions/onMemberAdded';
let renderCount = 0;
export default function SessionClientView({ sessionId }) {
  renderCount++;
  console.log(`SessionClientView rendered: ${renderCount} times`);
  const { data } = useQuery(GET_SESSION, { variables: { sessionId } });
  const [members, setMembers] = useState([]);
  useEffect(() => {
      let qrcodeInstance = null;
      const qrcodeDiv = document.getElementById("qrcode");

      if (typeof window !== 'undefined' && window.QRCode && qrcodeDiv && data?.getSession?.sessionCode) {
        console.log('Creating QR Code');
        const joinLink = `${window.location.protocol}//${window.location.host}/join?sessionCode=${data.getSession.sessionCode}`;
        qrcodeInstance = new window.QRCode(qrcodeDiv, {
          text: joinLink,
          width: 128,
          height: 128,
          colorDark: "#000000",
          colorLight: "#ffffff",
          correctLevel: window.QRCode.CorrectLevel.H
        });
      }
      return () => {
        const qrcodeDiv = document.getElementById("qrcode");
        if (qrcodeDiv) {
          qrcodeDiv.innerHTML = '';
        }
        qrcodeInstance = null;
      };
    }, [sessionId, data?.getSession?.sessionCode]);

  // initialize from query
  useEffect(() => {
    if (data?.getSession?.members) {
      setMembers(data.getSession.members);
    }
  }, [data]);

  // subscribe to new members
  useSubscription(ON_MEMBER_ADDED, {
    variables: { sessionId },
    onSubscriptionData({ subscriptionData }) {
      setMembers((prev) => [...prev, subscriptionData.data.onMemberAdded]);
    },
  });

  if (!data) return null;

  return (
    <div className="bg-white bg-opacity-90 p-6 rounded-lg shadow mb-6">
      {/* Session title */}
      <h2 className="text-2xl font-bold text-gray-900">
        {data.getSession.sessionName}
      </h2>

      {/* Scan QR code */}
      <div className="code">
        <h1>Scan Me!</h1>
        <div id="qrcode"></div>
      </div>

      {/* Session code */}
      <p className="mt-1 text-md text-gray-800">
        Code: <span className="font-mono">{data.getSession.sessionCode}</span>
      </p>

      {/* Members header */}
      <h3 className="mt-4 text-lg font-semibold text-gray-900">Members</h3>

      {/* Member list */}
      <ul className="list-disc list-inside mt-2 text-gray-800 space-y-1">
        {members.map((m) => (
          <li key={m.userId}>
            <span className="font-medium">{m.userId}</span> — {m.acceptanceStatus}
          </li>
        ))}
      </ul>
    </div>
  );
}
