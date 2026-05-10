export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-[#3C3489] border-t-transparent animate-spin" />
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Loading…</p>
      </div>
    </div>
  );
}
