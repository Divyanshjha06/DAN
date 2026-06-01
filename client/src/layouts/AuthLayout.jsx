import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="mx-auto flex min-h-[80vh] max-w-5xl items-center justify-center">
        <Outlet />
      </div>
    </main>
  );
}
