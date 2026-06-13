import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import API from "../../utils/api";

const LoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await API.post("/auth/login", formData);
            login(data);
            toast.success("Welcome back!");
            if (data.role === "admin") navigate("/admin");
            else navigate("/dashboard");
        } catch (err) {
            toast.error(err.response?.data?.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.left}>
                <div style={styles.leftContent}>
                    <Link to="/" style={styles.logoWrap}>
                        <span style={styles.logoIcon}>🏛️</span>
                        <div>
                            <div style={styles.logoText}>HouseHunt</div>
                            <div style={styles.logoTagline}>PREMIUM PROPERTIES</div>
                        </div>
                    </Link>
                    <div style={styles.leftMain}>
                        <h2 style={styles.leftTitle}>Find Your Perfect Home</h2>
                        <div style={styles.goldBar} />
                        <p style={styles.leftDesc}>
                            Join thousands of homeowners who found their dream property through HouseHunt.
                        </p>
                        <div style={styles.features}>
                            {["Verified Listings", "Expert Guidance", "Seamless Booking", "Secure Platform"].map(f => (
                                <div key={f} style={styles.featureItem}>
                                    <span style={styles.featureDot}>✦</span>
                                    <span>{f}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div style={styles.right}>
                <div style={styles.formCard}>
                    <div style={styles.formHeader}>
                        <h2 style={styles.formTitle}>Welcome Back</h2>
                        <p style={styles.formSubtitle}>Sign in to your account to continue</p>
                        <div style={styles.goldBarCenter} />
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div style={styles.field}>
                            <label style={styles.label}>Email Address</label>
                            <input
                                style={styles.input}
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div style={styles.field}>
                            <label style={styles.label}>Password</label>
                            <input
                                style={styles.input}
                                type="password"
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <button style={styles.btnSubmit} type="submit" disabled={loading}>
                            {loading ? "Signing in..." : "Sign In →"}
                        </button>
                    </form>

                    <p style={styles.footer}>
                        Don't have an account?{" "}
                        <Link to="/register" style={styles.link}>Create one here</Link>
                    </p>
                    <Link to="/" style={styles.backLink}>← Back to Home</Link>
                </div>
            </div>
        </div>
    );
};

const styles = {
    page: { display: "flex", minHeight: "100vh", fontFamily: "'Inter', sans-serif" },
    left: {
        flex: 1, background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 60%, #2D5AA0 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "60px 48px", position: "relative",
    },
    leftContent: { maxWidth: "420px", width: "100%" },
    logoWrap: {
        display: "flex", alignItems: "center", gap: "12px",
        textDecoration: "none", marginBottom: "60px",
    },
    logoIcon: { fontSize: "32px" },
    logoText: {
        fontSize: "22px", fontWeight: 700, color: "#fff",
        fontFamily: "'Playfair Display', serif",
    },
    logoTagline: { fontSize: "10px", color: "#C9A84C", fontWeight: 600, letterSpacing: "2px" },
    leftMain: {},
    leftTitle: {
        fontSize: "38px", fontWeight: 700, color: "#fff",
        fontFamily: "'Playfair Display', serif", lineHeight: 1.3, marginBottom: "16px",
    },
    goldBar: { width: "50px", height: "3px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", borderRadius: "2px", marginBottom: "20px" },
    goldBarCenter: { width: "50px", height: "3px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", borderRadius: "2px", margin: "16px auto 0" },
    leftDesc: { color: "rgba(255,255,255,0.7)", fontSize: "15px", lineHeight: 1.7, marginBottom: "36px" },
    features: { display: "flex", flexDirection: "column", gap: "14px" },
    featureItem: { display: "flex", alignItems: "center", gap: "12px", color: "rgba(255,255,255,0.85)", fontSize: "14px" },
    featureDot: { color: "#C9A84C", fontSize: "12px" },
    right: {
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
        background: "#F8F6F2", padding: "60px 48px",
    },
    formCard: {
        background: "#fff", borderRadius: "20px", padding: "48px 44px",
        boxShadow: "0 8px 40px rgba(27,58,107,0.12)", width: "100%", maxWidth: "440px",
    },
    formHeader: { textAlign: "center", marginBottom: "36px" },
    formTitle: {
        fontSize: "28px", fontWeight: 700, color: "#1B3A6B",
        fontFamily: "'Playfair Display', serif", marginBottom: "8px",
    },
    formSubtitle: { color: "#6B6B6B", fontSize: "14px" },
    field: { marginBottom: "20px" },
    label: { display: "block", marginBottom: "8px", fontWeight: 600, color: "#1B3A6B", fontSize: "13px", letterSpacing: "0.5px" },
    input: {
        width: "100%", padding: "14px 16px", borderRadius: "10px",
        border: "2px solid #E8E4DD", fontSize: "15px",
        boxSizing: "border-box", outline: "none", color: "#2C2C2C",
        background: "#FAFAF8", transition: "border-color 0.2s",
    },
    btnSubmit: {
        width: "100%", padding: "15px",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        color: "#fff", border: "none", borderRadius: "10px",
        fontSize: "16px", fontWeight: 700, cursor: "pointer",
        marginTop: "8px", letterSpacing: "0.5px",
        boxShadow: "0 4px 16px rgba(27,58,107,0.3)",
    },
    footer: { textAlign: "center", marginTop: "24px", color: "#6B6B6B", fontSize: "14px" },
    link: { color: "#C9A84C", textDecoration: "none", fontWeight: 600 },
    backLink: { display: "block", textAlign: "center", marginTop: "16px", color: "#8A8A8A", fontSize: "13px", textDecoration: "none" },
};

export default LoginPage;