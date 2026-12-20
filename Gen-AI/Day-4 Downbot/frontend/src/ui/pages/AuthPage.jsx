import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { AuthForm } from "../components/AuthForm.jsx";
import { Brand } from "../components/Brand.jsx";

const providers = ["OpenAI", "Gemini", "Claude"];

function SparkleMark() {
  return (
    <div className="relative mx-auto mb-10 grid h-20 w-20 place-items-center rounded-[28px] bg-[#e9ede3]">
      <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-[#d5a77c]" />
      <svg viewBox="0 0 40 40" fill="none" className="h-10 w-10" aria-hidden="true">
        <path d="M20 3.5 23.8 16l12.7 4-12.7 4L20 36.5 16.2 24 3.5 20l12.7-4L20 3.5Z" fill="#6d795b" />
        <circle cx="31.5" cy="8.5" r="2.5" fill="#d5a77c" />
      </svg>
    </div>
  );
}

export function AuthPage() {
  const [mode, setMode] = useState("login");
  const { signIn, signUp, status, error } = useAuth();

  async function handleSubmit(credentials) {
    if (mode === "register") await signUp(credentials);
    else await signIn(credentials);
  }

  return (
    <main className="min-h-screen bg-canvas">
      <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 py-6 sm:px-10 lg:px-14">
        <Brand />
        <span className="hidden text-sm text-muted sm:block">A calmer space for big ideas.</span>
      </header>

      <div className="mx-auto grid min-h-[calc(100vh-88px)] max-w-[1440px] items-center gap-16 px-6 pb-12 pt-6 sm:px-10 lg:grid-cols-[1fr_0.9fr] lg:gap-20 lg:px-14 lg:pb-20">
        <section className="order-1 flex justify-center lg:order-1 lg:justify-start lg:pl-[8%]">
          <AuthForm
            error={error}
            loading={status === "loading"}
            mode={mode}
            onModeChange={setMode}
            onSubmit={handleSubmit}
          />
        </section>

        <aside className="order-2 flex min-h-[340px] flex-col items-center justify-center rounded-[32px] bg-[#f0f1eb] px-8 py-12 text-center sm:min-h-[400px] lg:order-2 lg:min-h-[590px] lg:px-12">
          <SparkleMark />
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            One thoughtful space
          </p>
          <h2 className="max-w-[440px] text-[30px] font-medium leading-[1.16] tracking-[-0.05em] text-ink sm:text-[38px]">
            Good ideas begin with a better conversation.
          </h2>
          <p className="mt-5 max-w-[370px] text-[15px] leading-7 text-muted">
            Bring your favorite AI models together and make room for what comes next.
          </p>
          <div className="mt-10 flex items-center gap-2.5">
            {providers.map((provider) => (
              <span
                className="rounded-full border border-white/80 bg-white/70 px-3.5 py-2 text-xs font-medium text-[#555a51]"
                key={provider}
              >
                {provider}
              </span>
            ))}
          </div>
          <p className="mt-12 text-xs text-[#8c9088]">Private by design. Yours to explore.</p>
        </aside>
      </div>
    </main>
  );
}
