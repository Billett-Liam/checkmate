export default function Tick({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.2" role="img" aria-label={on ? "Included:" : "Not included:"}>
      <path d={on ? "M1.5 7.5l3.8 3.8L12.5 2.8" : "M2.5 7h9"} />
    </svg>
  );
}
