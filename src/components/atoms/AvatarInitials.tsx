export interface AvatarInitialsProps {
  name: string;
  size?: 'sm' | 'md';
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0 && part !== '&');

  if (parts.length === 0) {
    return 'C';
  }

  const first = parts[0]?.[0] ?? 'C';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}

export function AvatarInitials({ name, size = 'md' }: AvatarInitialsProps) {
  const sizeClass = size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm';

  return (
    <div
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-emerald-100 font-semibold text-emerald-800 ${sizeClass}`}
    >
      {getInitials(name)}
    </div>
  );
}
