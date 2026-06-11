import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { userInfo, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/");
        setMenuOpen(false);
    };

    return (
        <>
            <nav style={styles.nav}>
                {/* Left */}
                <div style={styles.left}>
                    <Link to="/" style={styles.logo} onClick={() => setMenuOpen(false)}>
                        🏠 HouseHunt
                    </Link>
                    {!isMobile && (
                        <Link to="/properties" style={styles.navLink}>
                            Properties
                        </Link>
                    )}
                </div>

                {/* Right - Desktop */}
                {!isMobile && (
                    <div style={styles.right}>
                        {!userInfo ? (
                            <>
                                <Link to="/login" style={styles.navLink}>Login</Link>
                                <Link to="/register" style={styles.btnOutline}>Register</Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    to={userInfo.role === "admin" ? "/admin" : "/dashboard"}
                                    style={styles.navLink}
                                >
                                    👤 {userInfo.name}
                                </Link>
                                {userInfo.role === "admin" && (
                                    <Link to="/admin" style={styles.navLink}>Admin</Link>
                                )}
                                <button onClick={handleLogout} style={styles.btnLogout}>
                                    Logout
                                </button>
                            </>
                        )}
                    </div>
                )}

                {/* Hamburger - Mobile only */}
                {isMobile && (
                    <button
                        style={styles.hamburger}
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Menu"
                    >
                        {menuOpen ? "✕" : "☰"}
                    </button>
                )}
            </nav>

            {/* Mobile Menu */}
            {isMobile && menuOpen && (
                <div style={styles.mobileMenu}>
                    <Link to="/properties" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                        🏠 Properties
                    </Link>
                    {!userInfo ? (
                        <>
                            <Link to="/login" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                                🔑 Login
                            </Link>
                            <Link to="/register" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                                📝 Register
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link
                                to={userInfo.role === "admin" ? "/admin" : "/dashboard"}
                                style={styles.mobileLink}
                                onClick={() => setMenuOpen(false)}
                            >
                                👤 {userInfo.name}
                            </Link>
                            {userInfo.role === "admin" && (
                                <Link to="/admin" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                                    🛠️ Admin Dashboard
                                </Link>
                            )}
                            <Link to="/my-bookings" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                                📅 My Bookings
                            </Link>
                            <Link to="/my-properties" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                                🏡 My Properties
                            </Link>
                            <Link to="/wishlist" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                                ❤️ Wishlist
                            </Link>
                            <Link to="/profile" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                                ⚙️ Profile
                            </Link>
                            <button onClick={handleLogout} style={styles.mobileLogout}>
                                🚪 Logout
                            </button>
                        </>
                    )}
                </div>
            )}
        </>
    );
};

const styles = {
    nav: {
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "14px 24px", background: "#fff",
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        position: "sticky", top: 0, zIndex: 1000,
    },
    left: { display: "flex", alignItems: "center", gap: "28px" },
    right: { display: "flex", alignItems: "center", gap: "20px" },
    logo: { fontSize: "20px", fontWeight: 700, color: "#1a73e8", textDecoration: "none" },
    navLink: { color: "#333", textDecoration: "none", fontWeight: 500, fontSize: "15px" },
    btnOutline: {
        padding: "8px 18px", border: "2px solid #1a73e8", borderRadius: "8px",
        color: "#1a73e8", textDecoration: "none", fontWeight: 600, fontSize: "14px",
    },
    btnLogout: {
        padding: "8px 18px", background: "#ff4d4f", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
    hamburger: {
        background: "none", border: "none", fontSize: "26px",
        cursor: "pointer", color: "#333", padding: "4px 8px",
    },
    mobileMenu: {
        position: "fixed", top: "57px", left: 0, right: 0,
        background: "#fff", zIndex: 999,
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        display: "flex", flexDirection: "column",
        maxHeight: "80vh", overflowY: "auto",
    },
    mobileLink: {
        padding: "14px 24px", color: "#333", textDecoration: "none",
        fontWeight: 500, fontSize: "15px", borderBottom: "1px solid #f5f5f5",
        display: "block",
    },
    mobileLogout: {
        margin: "8px 24px 16px", padding: "12px",
        background: "#ffebee", color: "#c62828",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "15px", cursor: "pointer", textAlign: "left",
    },
};

export default Navbar;