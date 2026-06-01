import { Link, useRouteError } from "react-router-dom";

export default function ErrorBoundary() {
  const error = useRouteError();
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="panel max-w-lg text-center">
        <h1 className="text-2xl font-black">Something went wrong</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{error?.message || "DAN could not load this view."}</p>
        <Link className="btn-primary mt-6" to="/">Back home</Link>
      </div>
    </main>
  );
}
