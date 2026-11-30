import Link from "next/link";

export default function Brand({ href = "/home" }: { href?: string }) {
  return (
    <Link className="brand" href={href} aria-label="Checkmate home">
      Check<span>mate</span>
    </Link>
  );
}
