/** Site logo. The same drawing is the browser icon, in src/app/icon.svg. */
export default function Logo() {
  return (
    <svg className="logo" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M0 17H64V49A15 15 0 0 1 49 64H15A15 15 0 0 1 0 49Z" fill="#E8FF47" />
      <path d="M0 18V15A15 15 0 0 1 15 0H49A15 15 0 0 1 64 15V18Z" fill="#3A47C9" />
      <circle cx="14" cy="9.5" r="3" fill="#E8FF47" />
      <circle cx="24" cy="9.5" r="3" fill="#fff" />
      <path d="M31 27V44A7.5 7.5 0 0 1 16 44" fill="none" stroke="#0A0A26" strokeWidth="7.5" strokeLinecap="round" />
      <path className="logo-cursor" d="M41 51.5H51" fill="none" stroke="#0A0A26" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}
