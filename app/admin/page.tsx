import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminDashboard from "./AdminDashboard";

export default async function AdminPage() {
  const session = await auth();

  if (!session) {
    redirect("/api/auth/signin");
  }

  if (session.user?.email !== process.env.ADMIN_EMAIL) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-5xl mb-4">⛔</p>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Access Denied</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">This area is for administrators only.</p>
        </div>
      </div>
    );
  }

  return <AdminDashboard />;
}

