import { styles } from "./LoadingScreen.styles";
import { useLoadingScreen } from "./useLoadingScreen";

export function LoadingScreen() {
  const { items } = useLoadingScreen();
  return (
    <div className={styles.root} aria-busy="true" aria-label="Loading">
      <div className={styles.container} />
      <div className={styles.container2} />
      <div className={styles.containerGrid}>
        {items.map((i) => (
          <div key={i} className={styles.containerCard}>
            <div className={styles.container3} />
            <div className={styles.container4}>
              <div className={styles.container5} />
              <div className={styles.container6} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
