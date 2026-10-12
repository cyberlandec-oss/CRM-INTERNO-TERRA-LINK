/** Wordmark provisional de AG TECH EC. */
export function AgTechWordmark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className={`wordmark ${inverse ? "wordmark--inverse" : ""}`} data-placeholder="logo-agtech">
      AG TECH EC
    </span>
  );
}
