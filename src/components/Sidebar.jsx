import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

import {
  FaHome,
  FaBoxOpen,
  FaShoppingCart,
  FaUsers,
  FaChartBar,
  FaTimes,
  FaUserAlt,
  FaChevronRight
} from "react-icons/fa";

import "./Sidebar.css";

export default function Sidebar({ isOpen, onToggle }) {
  const [active, setActive] = useState("");
  const [isMobile, setIsMobile] = useState(false);

  const navigate = useNavigate();
  const { logout } = useAuth();

  // ✅ القائمة الرئيسية
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <FaHome /> },
    { id: "orders", label: "Orders", icon: <FaShoppingCart /> },
    { id: "products", label: "Products", icon: <FaBoxOpen /> },
    { id: "customers", label: "Customers", icon: <FaUsers /> },
    { id: "reports", label: "Reports", icon: <FaChartBar /> },
  ];

  // ✅ تحديد الصفحة عند إعادة التحميل
  useEffect(() => {
    const path = window.location.pathname.replace("/", "");
    if (menuItems.some((m) => m.id === path)) {
      setActive(path);
    } else {
      setActive("dashboard");
    }
  }, []);

  // ✅ الكشف عن حجم الشاشة
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth <= 1000);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // ✅ تعطيل الاسكرول لما السايد بار مفتوحة
  useEffect(() => {
    document.body.style.overflow =
      isOpen && window.innerWidth <= 1000 ? "hidden" : "auto";
  }, [isOpen]);

  // ✅ تغيير الصفحات
  const handleItemClick = (id) => {
    setActive(id);
    navigate(`/${id}`);
    
    // ✅ إغلاق السايدبار تلقائياً على الهاتف
    if (isMobile && isOpen) {
      onToggle();
    }
  };

  return (
    <>
      <aside className={`sidebar ${isOpen ? "open" : "closed"}`} aria-hidden={!isOpen}>
        <div className="sidebar-header">
          <div className="logo-container">
            <div className="logo-icon">AP</div>
            <h2 className="logo">
              Admin<span>Panel</span>
            </h2>
          </div>
        </div>


          <ul className="sidebar-menu">
            {menuItems.map((item) => (
              <li
                key={item.id}
                className={`sidebar-item ${active === item.id ? "active" : ""}`}
                onClick={() => handleItemClick(item.id)}
                data-tooltip={item.label}
              >
                <span className="icon">{item.icon}</span>
                <span className="label">{item.label}</span>
                <span className="arrow">
                  <FaChevronRight />
                </span>
              </li>
            ))}
          </ul>
        
<button className="close-sidebar-btn" onClick={onToggle} aria-label="Close sidebar">
            <FaTimes />
          </button>
        
        <div className="sidebar-footer">
          <div className="footer-content">
            <button
              className="logout-btn"
              onClick={() => {
                if (window.confirm("Are you sure you want to logout?")) {
                  logout();
                  localStorage.clear();
                  navigate("/auth/login");
                }
              }}
            >
              <FaUserAlt />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div
        className={`sidebar-backdrop ${isOpen ? "visible" : ""}`}
        onClick={onToggle}
        role="presentation"
      />
    </>
  );
}