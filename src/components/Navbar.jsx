import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./Navbar.css";

const ICONS = {
  logo: (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="28" height="28" rx="8" fill="url(#navGrad)"/>
      <defs>
        <linearGradient id="navGrad" x1="0" y1="0" x2="28" y2="28">
          <stop offset="0%" stopColor="#6366f1"/>
          <stop offset="100%" stopColor="#8b5cf6"/>
        </linearGradient>
      </defs>
      <text x="14" y="19" fontSize="13" textAnchor="middle" fill="white" fontFamily="Arial" fontWeight="bold">₿</text>
    </svg>
  ),
  new: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
    </svg>
  ),
  history: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>
    </svg>
  ),
  signout: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  menu: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  ),
  close: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
};

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));

    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);

    return () => {
      sub.subscription.unsubscribe();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  return (
    <header className={`navbar${scrolled ? " navbar--scrolled" : ""}`}>
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand">
          {ICONS.logo}
          <span className="navbar__brand-name">
            RePrice <span className="text-gradient">AI</span>
          </span>
        </Link>

        {user && (
          <>
            <nav className={`navbar__nav${menuOpen ? " navbar__nav--open" : ""}`}>
              <NavLink
                to="/"
                end
                className={({ isActive }) => `navbar__link${isActive ? " navbar__link--active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                {ICONS.new}
                <span>New Estimate</span>
              </NavLink>
              <NavLink
                to="/history"
                className={({ isActive }) => `navbar__link${isActive ? " navbar__link--active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                {ICONS.history}
                <span>History</span>
              </NavLink>
              <div className="navbar__divider" />
              <div className="navbar__user">
                <div className="navbar__avatar">{user.email?.[0]?.toUpperCase()}</div>
                <span className="navbar__email">{user.email}</span>
              </div>
              <button className="btn btn-ghost btn-sm navbar__signout" onClick={handleSignOut}>
                {ICONS.signout} Sign out
              </button>
            </nav>

            <button
              className="navbar__menu-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              {menuOpen ? ICONS.close : ICONS.menu}
            </button>
          </>
        )}
      </div>
    </header>
  );
}
