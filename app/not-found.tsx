import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-7xl mb-6">🦸</p>
        <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-3">404 — Page not found</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
          Even heroes get lost sometimes. This page doesn&apos;t exist — but the movement does.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 rounded-xl bg-[#3C3489] text-white font-bold hover:bg-indigo-700 transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
