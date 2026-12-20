import { useAuth } from "../../hooks/useAuth.js";
import { Brand } from "../components/Brand.jsx";

export function AccountPage() {
  const { user, signOut, status, error } = useAuth();

  return (
    <main className="min-h-screen bg-canvas">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 sm:px-10">
        <Brand />
        <button
          className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink transition hover:bg-white disabled:opacity-60"
          disabled={status === "loading"}
          onClick={signOut}
          type="button"
        >
          {status === "loading" ? "Signing out..." : "Sign out"}
        </button>
      </header>
      <section className="mx-auto flex min-h-[calc(100vh-88px)] max-w-6xl items-center px-6 pb-20 sm:px-10">
        <div className="w-full rounded-[32px] border border-line bg-white p-8 shadow-card sm:p-14">
          <div className="mb-10 grid h-16 w-16 place-items-center rounded-2xl bg-[#e9ede3] text-xl font-semibold text-accent">
            {user?.name?.slice(0, 1).toUpperCase()}
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Your Downbot account</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em] text-ink">
            Good to see you, {user?.name}.
          </h1>
          <p className="mt-4 text-muted">{user?.email}</p>
          <p className="mt-10 max-w-xl text-[15px] leading-7 text-muted">
            Your account is ready. This Downbot starter is focused on authentication;
            your AI conversations can take shape from here.
          </p>
          {error && <p className="mt-6 text-sm text-red-700" role="alert">{error}</p>}
        </div>
      </section>
    </main>
  );
}
