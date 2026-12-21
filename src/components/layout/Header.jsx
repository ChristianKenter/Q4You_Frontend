import { useState } from "react";
import { Link, NavLink } from "react-router";
import styles from "./Header.module.css";

function Header({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  function navClass({ isActive }) {
    return isActive ? styles.active : styles.link;
  }
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/studio" className={styles.logo} aria-label="Q4You home">
          Q4You
        </Link>
        <nav className={styles.nav} aria-label="Main navigation">
            <NavLink to="/studio" end className={navClass}>Discover</NavLink>
            <NavLink to="/studio/library" className={navClass}>Inbox</NavLink>
        </nav>
        <div className={styles.account}>
          {user ? (
            <>
              <button className={styles.avatar} onClick={() => setMenuOpen(!menuOpen)} aria-label="Account" aria-expanded={menuOpen}>
                {user.clientName.slice(0, 2).toUpperCase()}
              </button>
              {menuOpen && <div className={styles.menu}>
                <p>{user.clientName}</p>
                <button onClick={() => {setMenuOpen(false); onLogout();}}>Log out</button>
              </div>}
            </>
          ) : <Link to="/login" className={styles.login}>Log in</Link>}
        </div>
      </div>
    </header>
  );
}
export default Header;
