import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AdminDashboard from "./AdminDashboard";
import AdminNavbar from "@/components/AdminNavbar";
// Protect Admin Dashboard
async function AdminPageContent() {

  // Get currently logged-in user
  const user = await getCurrentUser();

  // If user is not logged in
  if (!user) {
    redirect("/login");
  }

  // If user is not ADMIN
  if (user.role !== "ADMIN") {
    redirect("/");
  }

  // Allow only ADMIN to access dashboard
  return (
  <>
    <AdminNavbar adminName={user.name} />
    <AdminDashboard />
  </>
);
}

// Wrap Admin page inside Suspense
export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 p-10 text-center text-white">
          Verifying access...
        </div>
      }
    >
      <AdminPageContent />
    </Suspense>
  );
}