import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { userInfo, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <nav style={styles.nav}>
            <div style={styles.left}>
                <Link to="/" style={styles.logo}>🏠 HouseHunt</Link>
                <Link to="/properties" style={styles.navLink}>Properties</Link>
            </div>
            <div style={styles.right}>
                {!userInfo ? (
                    <>
                        <Link to="/login" style={styles.navLink}>Login</Link>
                        <Link to="/register" style={styles.btnOutline}>Register</Link>
                    </>
                ) : (
                    <>
                        <Link to="/dashboard" style={styles.navLink}>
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
        </nav>
    );
};

const styles = {
    nav: {
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "14px 40px", background: "#fff",
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)", position: "sticky", top: 0, zIndex: 100,
    },
    left: { display: "flex", alignItems: "center", gap: "28px" },
    right: { display: "flex", alignItems: "center", gap: "20px" },
    logo: { fontSize: "22px", fontWeight: 700, color: "#1a73e8", textDecoration: "none" },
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
};

export default Navbar;