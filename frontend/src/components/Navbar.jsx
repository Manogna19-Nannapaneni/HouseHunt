import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { userInfo, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("resize", handleResize);
        window.addEventListener("scroll", handleScroll);
        return () => {
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/");
        setMenuOpen(false);
    };

    return (
        <>
            <nav style={{
                ...styles.nav,
                boxShadow: scrolled ? "0 4px 20px rgba(27,58,107,0.15)" : "0 2px 8px rgba(27,58,107,0.08)",
                padding: scrolled ? "10px 40px" : "16px 40px",
            }}>
                {/* Logo */}
                <Link to="/" style={styles.logo} onClick={() => setMenuOpen(false)}>
                    <div style={styles.logoIcon}>🏛️</div>
                    <div>
                        <div style={styles.logoText}>HouseHunt</div>
                        <div style={styles.logoTagline}>Premium Properties</div>
                    </div>
                </Link>

                {/* Desktop Nav */}
                {!isMobile && (
                    <div style={styles.desktopNav}>
                        <Link to="/" style={styles.navLink}>Home</Link>
                        <Link to="/properties" style={styles.navLink}>Properties</Link>
                        {userInfo && (
                            <Link to="/dashboard" style={styles.navLink}>Dashboard</Link>
                        )}
                    </div>
                )}

                {/* Desktop Right */}
                {!isMobile && (
                    <div style={styles.right}>
                        {!userInfo ? (
                            <>
                                <Link to="/login" style={styles.navLink}>Sign In</Link>
                                <Link to="/register" style={styles.btnGold}>
                                    Get Started
                                </Link>
                            </>
                        ) : (
                            <>
                                <div style={styles.userInfo}>
                                    <div style={styles.userAvatar}>
                                        {userInfo.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <Link
                                        to={userInfo.role === "admin" ? "/admin" : "/dashboard"}
                                        style={styles.userName}
                                    >
                                        {userInfo.name}
                                    </Link>
                                </div>
                                {userInfo.role === "admin" && (
                                    <Link to="/admin" style={styles.navLink}>Admin</Link>
                                )}
                                <button onClick={handleLogout} style={styles.btnOutline}>
                                    Sign Out
                                </button>
                            </>
                        )}
                    </div>
                )}

                {/* Mobile Hamburger */}
                {isMobile && (
                    <button style={styles.hamburger} onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? "✕" : "☰"}
                    </button>
                )}
            </nav>

            {/* Mobile Menu */}
            {isMobile && menuOpen && (
                <div style={styles.mobileMenu}>
                    <div style={styles.mobileMenuHeader}>
                        <div style={styles.logoText}>HouseHunt</div>
                        <div style={styles.goldLine} />
                    </div>
                    {[
                        { to: "/", label: "🏠 Home" },
                        { to: "/properties", label: "🏘️ Properties" },
                    ].map(item => (
                        <Link key={item.to} to={item.to} style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                            {item.label}
                        </Link>
                    ))}
                    {!userInfo ? (
                        <>
                            <Link to="/login" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>🔑 Sign In</Link>
                            <Link to="/register" style={styles.mobileLinkGold} onClick={() => setMenuOpen(false)}>✨ Get Started</Link>
                        </>
                    ) : (
                        <>
                            <Link to={userInfo.role === "admin" ? "/admin" : "/dashboard"} style={styles.mobileLink} onClick={() => setMenuOpen(false)}>👤 {userInfo.name}</Link>
                            <Link to="/my-bookings" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>📅 My Bookings</Link>
                            <Link to="/my-properties" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>🏡 My Properties</Link>
                            <Link to="/wishlist" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>❤️ Wishlist</Link>
                            <Link to="/profile" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>⚙️ Profile</Link>
                            {userInfo.role === "admin" && (
                                <Link to="/admin" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>🛠️ Admin</Link>
                            )}
                            <button onClick={handleLogout} style={styles.mobileLogout}>🚪 Sign Out</button>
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
        padding: "16px 40px", background: "#FFFFFF",
        position: "sticky", top: 0, zIndex: 1000,
        transition: "all 0.3s ease",
    },
    logo: {
        display: "flex", alignItems: "center", gap: "12px",
        textDecoration: "none",
    },
    logoIcon: { fontSize: "28px" },
    logoText: {
        fontSize: "20px", fontWeight: 700, color: "#1B3A6B",
        fontFamily: "'Playfair Display', serif", letterSpacing: "0.5px",
    },
    logoTagline: { fontSize: "10px", color: "#C9A84C", fontWeight: 600, letterSpacing: "2px", textTransform: "uppercase" },
    desktopNav: { display: "flex", alignItems: "center", gap: "32px" },
    right: { display: "flex", alignItems: "center", gap: "20px" },
    navLink: {
        color: "#2C2C2C", textDecoration: "none", fontWeight: 500,
        fontSize: "15px", transition: "color 0.2s",
        letterSpacing: "0.3px",
    },
    btnGold: {
        padding: "10px 24px",
        background: "linear-gradient(135deg, #C9A84C, #E8C96A)",
        color: "#1B3A6B", textDecoration: "none", fontWeight: 700,
        fontSize: "14px", borderRadius: "8px", letterSpacing: "0.5px",
        boxShadow: "0 4px 12px rgba(201,168,76,0.3)",
    },
    btnOutline: {
        padding: "10px 20px", background: "transparent",
        color: "#1B3A6B", border: "2px solid #1B3A6B",
        borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
    userInfo: { display: "flex", alignItems: "center", gap: "10px" },
    userAvatar: {
        width: "36px", height: "36px", borderRadius: "50%",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        color: "#C9A84C", fontWeight: 700, fontSize: "15px",
        display: "flex", alignItems: "center", justifyContent: "center",
        border: "2px solid #C9A84C",
    },
    userName: {
        color: "#1B3A6B", textDecoration: "none",
        fontWeight: 600, fontSize: "15px",
    },
    hamburger: {
        background: "none", border: "none", fontSize: "26px",
        cursor: "pointer", color: "#1B3A6B", padding: "4px 8px",
    },
    mobileMenu: {
        position: "fixed", top: "65px", left: 0, right: 0,
        background: "#FFFFFF", zIndex: 999,
        boxShadow: "0 8px 32px rgba(27,58,107,0.15)",
        display: "flex", flexDirection: "column",
        maxHeight: "80vh", overflowY: "auto",
        borderTop: "3px solid #C9A84C",
    },
    mobileMenuHeader: { padding: "20px 24px 12px" },
    goldLine: {
        width: "40px", height: "2px",
        background: "linear-gradient(90deg, #C9A84C, #E8C96A)",
        marginTop: "6px",
    },
    mobileLink: {
        padding: "14px 24px", color: "#2C2C2C", textDecoration: "none",
        fontWeight: 500, fontSize: "15px", borderBottom: "1px solid #F0EDE8",
        display: "block", transition: "background 0.2s",
    },
    mobileLinkGold: {
        padding: "14px 24px", color: "#C9A84C", textDecoration: "none",
        fontWeight: 700, fontSize: "15px", borderBottom: "1px solid #F0EDE8",
        display: "block",
    },
    mobileLogout: {
        margin: "12px 24px 20px", padding: "12px 20px",
        background: "#FFF5F5", color: "#C62828",
        border: "1px solid #FFCDD2", borderRadius: "8px",
        fontWeight: 600, fontSize: "15px", cursor: "pointer", textAlign: "left",
    },
};

export default Navbar;