import { useEffect, useState } from "react";

export function AuthForm({ mode, onModeChange, onSubmit, loading, error }) {
  const isRegister = mode === "register";
  const [values, setValues] = useState({ name: "", email: "", password: "" });

  useEffect(() => {
    setValues({ name: "", email: "", password: "" });
  }, [mode]);

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(isRegister
      ? { name: values.name.trim(), email: values.email.trim(), password: values.password }
      : { email: values.email.trim(), password: values.password });
  }

  return (
    <div className="w-full max-w-[420px]">
      <div className="mb-9">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          {isRegister ? "A better way to think" : "Your space is waiting"}
        </p>
        <h1 className="text-[34px] font-semibold leading-tight tracking-[-0.055em] text-ink">
          {isRegister ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-3 text-[15px] leading-6 text-muted">
          {isRegister
            ? "One account for all the conversations you want to have."
            : "Sign in to pick up right where your ideas left off."}
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        {isRegister && (
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-ink">Your name</span>
            <input
              autoComplete="name"
              className="form-input"
              maxLength={50}
              minLength={2}
              name="name"
              onChange={updateField}
              placeholder="Ada Lovelace"
              required
              value={values.name}
            />
          </label>
        )}
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">Email address</span>
          <input
            autoComplete="email"
            className="form-input"
            name="email"
            onChange={updateField}
            placeholder="you@example.com"
            required
            type="email"
            value={values.email}
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">Password</span>
          <input
            autoComplete={isRegister ? "new-password" : "current-password"}
            className="form-input"
            minLength={isRegister ? 8 : undefined}
            name="password"
            onChange={updateField}
            placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
            required
            type="password"
            value={values.password}
          />
          {isRegister && (
            <span className="mt-2 block text-xs text-muted">
              Use 8 or more characters, including a letter and a number.
            </span>
          )}
        </label>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}

        <button className="primary-button" disabled={loading} type="submit">
          {loading ? "One moment..." : isRegister ? "Create account" : "Sign in"}
          {!loading && (
            <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
              <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-muted">
        {isRegister ? "Already have an account?" : "New to Downbot?"}{" "}
        <button
          className="font-semibold text-ink underline decoration-line underline-offset-4 transition hover:decoration-accent"
          onClick={() => onModeChange(isRegister ? "login" : "register")}
          type="button"
        >
          {isRegister ? "Sign in" : "Create an account"}
        </button>
      </p>
    </div>
  );
}
