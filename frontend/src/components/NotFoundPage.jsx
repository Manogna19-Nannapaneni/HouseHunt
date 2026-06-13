import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NotFoundPage = () => {
    const navigate = useNavigate();
    const { userInfo } = useAuth();

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.iconWrap}>🏛️</div>
                <div style={styles.errorCode}>404</div>
                <div style={styles.goldBar} />
                <h2 style={styles.title}>Page Not Found</h2>
                <p style={styles.desc}>
                    The page you're looking for doesn't exist or has been moved.
                </p>
                <div style={styles.btnRow}>
                    <button style={styles.btnHome} onClick={() => navigate("/")}>Go to Home</button>
                    {userInfo && (
                        <button style={styles.btnDash} onClick={() => navigate(userInfo.role === "admin" ? "/admin" : "/dashboard")}>
                            Dashboard
                        </button>
                    )}
                    <button style={styles.btnBack} onClick={() => navigate(-1)}>← Go Back</button>
                </div>
            </div>
        </div>
    );
};

const styles = {
    page: {
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)",
        fontFamily: "'Inter', sans-serif",
    },
    card: {
        background: "#fff", borderRadius: "20px", padding: "60px 48px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)", textAlign: "center",
        maxWidth: "480px", width: "90%",
    },
    iconWrap: { fontSize: "48px", marginBottom: "16px" },
    errorCode: {
        fontSize: "96px", fontWeight: 900, lineHeight: 1,
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        marginBottom: "16px", fontFamily: "'Playfair Display', serif",
    },
    goldBar: { width: "60px", height: "3px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", borderRadius: "2px", margin: "0 auto 20px" },
    title: { fontSize: "26px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    desc: { color: "#6B6B6B", fontSize: "15px", lineHeight: 1.6, marginBottom: "36px" },
    btnRow: { display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" },
    btnHome: { padding: "12px 24px", background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)", color: "#fff", border: "none", borderRadius: "10px", fontWeight: 700, fontSize: "14px", cursor: "pointer" },
    btnDash: { padding: "12px 24px", background: "linear-gradient(135deg, #C9A84C, #E8C96A)", color: "#1B3A6B", border: "none", borderRadius: "10px", fontWeight: 700, fontSize: "14px", cursor: "pointer" },
    btnBack: { padding: "12px 24px", background: "#F8F6F2", color: "#1B3A6B", border: "none", borderRadius: "10px", fontWeight: 600, fontSize: "14px", cursor: "pointer" },
};

export default NotFoundPage;