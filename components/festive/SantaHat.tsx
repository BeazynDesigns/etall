/**
 * A Santa hat that sits on the stem of the logo's "b". Rendered always, shown only while
 * <html data-festive> is set (see Festive.tsx), so it costs nothing out of season.
 */
export function SantaHat() {
  return (
    <svg
      viewBox="0 0 48 40"
      aria-hidden="true"
      className="bz-hat pointer-events-none absolute -top-[42%] -left-[9%] h-[62%] w-auto origin-bottom-left -rotate-[14deg]"
    >
      <path d="M5 30C7 16 15 5 29 6C37 7 42 13 42 20C38 16 33 15 29 18C24 22 23 27 23 30Z" fill="#D42A3C" />
      <path d="M29 6C37 7 42 13 42 20C38 16 33 15 29 18C30 13 30 9 29 6Z" fill="#A81B2D" />
      <circle cx="42.5" cy="21.5" r="4.6" fill="#FBF7F0" />
      <rect x="1.5" y="27" width="27" height="9.5" rx="4.75" fill="#FBF7F0" />
      <path d="M4 33.5h22" stroke="#E2DACB" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
