// src/components/Navbar.jsx
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FiHome, FiFileText, FiSettings, FiBarChart2, FiLogOut } from "react-icons/fi";
import "../styles/navbar.css";

const Navbar = ({ onOpenMemo }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [open, setOpen] = useState(false);

    const items = [
        { key: "home", label: "Home", path: "/home", icon: <FiHome /> },
        { key: "form", label: "Form", path: "/memorandum", icon: <FiFileText /> }, // open modal
        { key: "masters", label: "Masters", path: "/masters", icon: <FiSettings /> },
        { key: "dashboard", label: "Dashboard", path: "/dashboard", icon: <FiBarChart2 /> },
        { key: "logout", label: "Logout", path: "/login", icon: <FiLogOut /> },
    ];

    const isActive = (item) => {
        if (item.key === "logout" || item.key === "form") return false;
        if (!item.path) return false;
        return location.pathname.startsWith(item.path);
    };

    const handleClick = (item) => {
        if (item.key === "logout") {
            // yahan baad mein token clear / session clear add karenge
            navigate(item.path);
        } else if (item.key === "form") {
            // 🔴 yahi se modal khulega
            if (onOpenMemo) onOpenMemo();
        } else if (item.path) {
            navigate(item.path);
        }
        setOpen(false);
    };

    return (
        <div className="cm-fab-nav-root">
            <div
                className={
                    "cm-fab-actions" + (open ? " cm-fab-actions--open" : "")
                }
            >
                {items.map((item, index) => {
                    const count = items.length;
                    const radius = 150;
                    const t = count === 1 ? 0 : index / (count - 1);
                    const angle = (Math.PI / 2) * t;

                    // bottom-left quadrant
                    const x = -radius * Math.cos(angle);
                    const y = radius * Math.sin(angle);

                    return (
                        <button
                            key={item.key}
                            type="button"
                            className={
                                "cm-fab-action-btn" +
                                (isActive(item) ? " cm-fab-action-btn--active" : "")
                            }
                            style={{
                                "--fab-x": `${x}px`,
                                "--fab-y": `${y}px`,
                            }}
                            onClick={() => handleClick(item)}
                        >
                            <span className="cm-fab-action-icon">
                                {item.icon}
                            </span>
                            <span className="cm-fab-action-label">
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </div>

            <button
                type="button"
                className={
                    "cm-fab-main-btn" + (open ? " cm-fab-main-btn--open" : "")
                }
                onClick={() => setOpen((p) => !p)}
            >
                <span className="cm-fab-main-burger" />
            </button>
        </div>
    );
};

export default Navbar;