import styles from './Avatar.module.css';

type AvatarProps = {
  name: string;
  size?: number; // px
};

/** 'Aigerim Saparova' → 'AS'. Works for any alphabet (Latin, Cyrillic, …). */
function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

/** Initials in a circle tinted with the accent (no image files needed). */
export function Avatar({ name, size = 40 }: AvatarProps) {
  return (
    <span
      className={styles.avatar}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}
