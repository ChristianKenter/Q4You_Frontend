import { Outlet } from "react-router";
import styles from "./StudioLayout.module.css";

function StudioLayout() {
  return <section className={styles.studio}>
    <div className={styles.circles} aria-hidden="true"><i /><i /><i /></div>
    <div className={styles.content}><Outlet /></div>
  </section>;
}
export default StudioLayout;
