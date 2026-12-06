// Two guitars, for genres: lucide only has one, and the Music sidebar shows a
// group of instruments. Drawn on lucide's 24px grid so it matches the others.
export default function GuitarsIcon(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={props.className}
    >
      <rect x="6.5" y="1.5" width="2" height="2.5" rx="0.6" />
      <path d="M7.5 4v7.5" />
      <path d="M7.5 11.5c-2.3 0-2.9 1.8-2.1 3.1-1.8 1-1.8 7.4 2.1 7.4s3.9-6.4 2.1-7.4c.8-1.3.2-3.1-2.1-3.1Z" />
      <circle cx="7.5" cy="17" r="1" />
      <rect x="16" y="1.5" width="2" height="2.5" rx="0.6" />
      <path d="M17 4v10" />
      <path d="M17 13.5 13.6 22 17 19.6 20.4 22Z" />
    </svg>
  );
}
