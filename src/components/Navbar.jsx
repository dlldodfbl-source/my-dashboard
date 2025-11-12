import React, { useState } from "react";
import "./Navbar.css";
import { useTheme } from "../context/ThemeContext";
import { FiBell, FiMenu, FiSearch, FiUser, FiSun, FiMoon } from "react-icons/fi";

export default function Navbar({ onToggleSidebar, isSidebarOpen }) {
  const { theme, toggleTheme } = useTheme();
  const [isSearchActive, setIsSearchActive] = useState(false);

  return (
    <nav className="navbar">
      <div className="nav-left">
        <button
          className="hamburger-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          title="Open sidebar"
        >
          <FiMenu />
        </button>

        <div className="brand-section">
  
          <h1 className="nav-title">Dashboard</h1>
        </div>
      </div>

      <div className="nav-center">
        <div className={`search-container ${isSearchActive ? 'active' : ''}`}>
          <div className="search-box">
            <FiSearch className="search-icon" />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search anything..." 
              onFocus={() => setIsSearchActive(true)}
              onBlur={() => setIsSearchActive(false)}
            />
          </div>
        </div>
      </div>

      
        <button className="icon-btn notif" title="Notifications">
          <FiBell />
          <span className="notif-dot" />
        </button>

      
        
         
          
      
      
    </nav>
  );
}