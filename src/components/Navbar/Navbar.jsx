import { useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import { Link, NavLink } from "react-router-dom";
import logo from "../../assets/images/Green-logo.webp";
import { useAuth } from "../../context/useAuth";
import "./Navbar.css";

function Navbar() {
  const { currentUser, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <nav className={menuOpen ? "site-navbar open" : "site-navbar"}>
      <Link to="/" className="site-navbar-logo" onClick={closeMenu}>
        <img src={logo} alt="RescueMeal Logo" className="navbar-logo-image" />
        <span>RescueMeal</span>
      </Link>
      <button
        type="button"
        className="menu-toggle"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <FiX /> : <FiMenu />}
      </button>

      <div className="site-navbar-links">
        <NavLink onClick={closeMenu} to="/" end>Home</NavLink>
        <NavLink onClick={closeMenu} to="/about">About</NavLink>
        <NavLink onClick={closeMenu} to="/contact">Contact</NavLink>
        <NavLink onClick={closeMenu} to="/campaigns">Campaigns</NavLink>
        <NavLink onClick={closeMenu} to="/donors">Donors</NavLink>
        <NavLink onClick={closeMenu} to="/volunteers">Volunteers</NavLink>
        <NavLink onClick={closeMenu} to="/ngos">NGOs</NavLink>
      </div>
      <div className="profile">
        {currentUser && <span className="welcome-user">Hi, {currentUser.name || "User"}</span>}
        {!currentUser && <Link to="/login" onClick={closeMenu}>Login</Link>}
        <Link to="/profile" onClick={closeMenu}>
          <img src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png" alt="profile" />
        </Link>
        {currentUser && (
          <button type="button" className="logout-button" onClick={() => {
            logout();
            closeMenu();
          }}>
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
