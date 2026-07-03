// TagBadge — badge cliccabile per un tag.
import Link from 'next/link';

export default function TagBadge({ tag }) {
  return (
    <Link
      href={`/tag/${tag.slug}`}
      className="inline-block font-sans text-xs uppercase tracking-wide px-2.5 py-1 border border-neutral-300 rounded-full text-neutral-600 hover:border-accent hover:text-accent transition-colors"
    >
      #{tag.name}
    </Link>
  );
}
