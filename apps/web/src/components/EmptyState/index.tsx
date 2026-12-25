import { type ReactNode } from "react";
import { styles } from "./EmptyState.styles";

export function EmptyState({
  emoji,
  title,
  children,
}: {
  emoji: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className={styles.rootCard}>
      <div className={styles.container}>{emoji}</div>
      <h2 className={styles.headingStrong}>{title}</h2>
      {children && <div className={styles.container2}>{children}</div>}
    </div>
  );
}
