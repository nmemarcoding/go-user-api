import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="app-shell flex min-h-screen items-center justify-center py-12">
        <section className="surface-card w-full max-w-lg p-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">
            404
          </p>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-text-primary">
            Page not found
          </h1>
          <p className="mt-3 text-sm leading-6 text-text-secondary">
            The requested page does not exist. Return to the app home to keep going.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Go home
          </Link>
        </section>
      </div>
    </main>
  );
}

export default NotFoundPage;
