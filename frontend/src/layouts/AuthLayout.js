import { Link, Outlet } from 'react-router-dom';

function AuthLayout() {
  return (
    <main className="min-h-screen bg-background">
      <div className="app-shell flex min-h-screen flex-col justify-center py-10">
        <Link
          to="/"
          className="mb-8 inline-flex w-fit items-center rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold text-text-primary shadow-soft transition hover:-translate-y-0.5"
        >
          Workout App
        </Link>
        <div className="mx-auto w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </main>
  );
}

export default AuthLayout;
