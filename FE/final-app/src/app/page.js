// src/app/page.js
"use client";

import Link from "next/link";

export default function WelcomePage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-tr from-purple-600 to-indigo-600">
      <h1 className="text-5xl font-extrabold mb-12 text-white">SplitPay</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 w-full max-w-lg px-4">
        {/* Create Session Card */}
        <Link
          href="/create"
          className="
            block 
            bg-white bg-opacity-80 hover:bg-opacity-90 
            transition 
            p-8 
            rounded-lg 
            text-center 
            shadow-lg
            text-gray-900
          "
        >
          <h2 className="text-2xl font-semibold mb-2">Create a Session</h2>
          <p>Start a new receipt-splitting session with friends.</p>
        </Link>

        {/* Join Session Card */}
        <Link
          href="/join"
          className="
            block 
            bg-white bg-opacity-80 hover:bg-opacity-90 
            transition 
            p-8 
            rounded-lg 
            text-center 
            shadow-lg
            text-gray-900
          "
        >
          <h2 className="text-2xl font-semibold mb-2">Join a Session</h2>
          <p>Enter a code to connect to an existing session.</p>
        </Link>
      </div>
    </main>
  );
}
