import { Outlet } from "react-router";
import Header from "./Header";
import styles from "./Layout.module.css";

function Layout({ user, onLogout }) {
  return (
    <div className={styles.layout}>
      <Header user={user} onLogout={onLogout} />
      <main className={styles.main}><Outlet /></main>
    </div>
  );
}
export default Layout;
