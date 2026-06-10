import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NotFoundPage = () => {
    const navigate = useNavigate();
    const { userInfo } = useAuth();

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.errorCode}>404</div>
                <div style={styles.emoji}>🏠</div>
                <h2 style={styles.title}>Page Not Found</h2>
                <p style={styles.desc}>
                    Oops! The page you're looking for doesn't exist or has been moved.
                </p>
                <div style={styles.btnRow}>
                    <button style={styles.btnHome} onClick={() => navigate("/")}>
                        Go to Home
                    </button>
                    {userInfo && (
                        <button
                            style={styles.btnDash}
                            onClick={() => navigate(userInfo.role === "admin" ? "/admin" : "/dashboard")}
                        >
                            Go to Dashboard
                        </button>
                    )}
                    <button style={styles.btnBack} onClick={() => navigate(-1)}>
                        ← Go Back
                    </button>
                </div>
            </div>
        </div>
    );
};

const styles = {
    page: {
        minHeight: "100vh", display: "flex", alignItems: "center",
        justifyContent: "center", background: "#f0f4f8",
        fontFamily: "Inter, sans-serif",
    },
    card: {
        background: "#fff", borderRadius: "16px", padding: "60px 40px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.1)", textAlign: "center",
        maxWidth: "480px", width: "100%",
    },
    errorCode: {
        fontSize: "96px", fontWeight: 900, color: "#e8f0fe",
        lineHeight: 1, marginBottom: "8px",
        background: "linear-gradient(135deg, #1a73e8, #0d47a1)",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
    },
    emoji: { fontSize: "56px", marginBottom: "16px" },
    title: { fontSize: "28px", fontWeight: 700, color: "#1a1a1a", marginBottom: "12px" },
    desc: { color: "#666", fontSize: "16px", lineHeight: 1.6, marginBottom: "32px" },
    btnRow: { display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" },
    btnHome: {
        padding: "12px 24px", background: "#1a73e8", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "15px", cursor: "pointer",
    },
    btnDash: {
        padding: "12px 24px", background: "#e8f0fe", color: "#1a73e8",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "15px", cursor: "pointer",
    },
    btnBack: {
        padding: "12px 24px", background: "#f5f5f5", color: "#555",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "15px", cursor: "pointer",
    },
};

export default NotFoundPage;