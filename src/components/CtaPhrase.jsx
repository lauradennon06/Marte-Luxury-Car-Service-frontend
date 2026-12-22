export default function CtaPhrase({ children }) {
  return (
    <span className="cta-phrase">
      {children}
      <svg viewBox="0 0 300 14" aria-hidden="true">
        <path d="M1 12Q128 -8 298 8Q303 11 294 10Q147 1 5 14Z" />
      </svg>
    </span>
  );
}
