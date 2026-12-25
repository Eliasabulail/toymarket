import { styles } from "./ProductImage.styles";

export function ProductImage({
  imageUrl,
  gradient,
  emoji,
  alt,
  className = styles.defaultClassName,
  emojiClassName = styles.defaultEmojiClassName,
}: {
  imageUrl?: string | null;
  gradient: string;
  emoji: string;
  alt: string;
  className?: string;
  emojiClassName?: string;
}) {
  if (imageUrl) {
    return (
      <div className={`${styles.rootScroll}${className}`}>
        <img src={imageUrl} alt={alt} loading="lazy" className={styles.imageOverlay} />
      </div>
    );
  }
  return (
    <div
      className={`${styles.containerRow}${gradient}${styles.container}${className}`}
      aria-label={alt}
      role="img"
    >
      <span className={`${emojiClassName}${styles.text}`}>{emoji}</span>
    </div>
  );
}
