'use client';

import { EntryForm } from '@/components/entry-form';

export default function Page() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top green bar */}
      <div className="h-1.5 bg-gradient-to-r from-green-700 via-white to-red-600" />

      {/* Main Content */}
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-6px)] px-4 py-10">
        {/* Logo */}
        <div className="mb-8">
          <img
            src="/visa.png"
            alt="VISA Centre"
            className="h-24 w-auto object-contain"
          />
        </div>

        {/* Entry Form */}
        <EntryForm />

        {/* Footer */}
        <p className="mt-10 text-xs text-gray-400">
          © 2026 VISA Centre. All rights reserved.
        </p>
      </div>
    </div>
  );
}
