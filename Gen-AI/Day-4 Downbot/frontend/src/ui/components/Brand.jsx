export function Brand({ compact = false }) {
  return (
    <a className="inline-flex items-center gap-3" href="/" aria-label="Downbot home">
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-ink text-canvas">
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M5 7.5h8.2a5.3 5.3 0 1 1 0 10.6H9.7M5 7.5l4-4M5 7.5l4 4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && <span className="text-[17px] font-semibold tracking-[-0.04em]">downbot</span>}
    </a>
  );
}
