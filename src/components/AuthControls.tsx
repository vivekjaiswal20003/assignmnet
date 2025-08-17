"use client";

import { useSession, signIn, signOut } from "next-auth/react";

export default function AuthControls() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <div className="w-24 h-10 bg-gray-200 rounded animate-pulse"></div>;
  }

  if (session) {
    return (
      <div className="flex items-center space-x-4">
        <p className="text-sm">Signed in as {session.user?.email}</p>
        <button 
          onClick={() => signOut()} 
          className="px-4 py-2 font-semibold text-white bg-red-600 rounded-md hover:bg-red-700"
        >
          Sign Out
        </button>
      </div>
    );
  }

  return (
    <button 
      onClick={() => signIn("google")} 
      className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700"
    >
      Sign in with Google
    </button>
  );
}
