import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import API from "../../utils/api";

const RegisterPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({ name: "", email: "", password: "" });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }
        setLoading(true);
        try {
            const { data } = await API.post("/auth/register", formData);
            login(data);
            toast.success("Welcome to HouseHunt!");
            navigate("/dashboard");
        } catch (err) {
            toast.error(err.response?.data?.message || "Registration failed");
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
                        <h2 style={styles.leftTitle}>Start Your Property Journey</h2>
                        <div style={styles.goldBar} />
                        <p style={styles.leftDesc}>
                            Create a free account and get access to thousands of premium properties across India.
                        </p>
                        <div style={styles.steps}>
                            {[
                                { step: "01", title: "Create Account", desc: "Quick and free registration" },
                                { step: "02", title: "Browse Properties", desc: "Explore thousands of listings" },
                                { step: "03", title: "Book a Visit", desc: "Schedule property appointments" },
                            ].map(s => (
                                <div key={s.step} style={styles.stepItem}>
                                    <div style={styles.stepNum}>{s.step}</div>
                                    <div>
                                        <div style={styles.stepTitle}>{s.title}</div>
                                        <div style={styles.stepDesc}>{s.desc}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div style={styles.right}>
                <div style={styles.formCard}>
                    <div style={styles.formHeader}>
                        <h2 style={styles.formTitle}>Create Account</h2>
                        <p style={styles.formSubtitle}>Join HouseHunt for free today</p>
                        <div style={styles.goldBarCenter} />
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div style={styles.field}>
                            <label style={styles.label}>Full Name</label>
                            <input
                                style={styles.input}
                                type="text"
                                name="name"
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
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
                                placeholder="Minimum 6 characters"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <button style={styles.btnSubmit} type="submit" disabled={loading}>
                            {loading ? "Creating account..." : "Create Account →"}
                        </button>
                    </form>

                    <p style={styles.footer}>
                        Already have an account?{" "}
                        <Link to="/login" style={styles.link}>Sign in here</Link>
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
        padding: "60px 48px",
    },
    leftContent: { maxWidth: "420px", width: "100%" },
    logoWrap: {
        display: "flex", alignItems: "center", gap: "12px",
        textDecoration: "none", marginBottom: "60px",
    },
    logoIcon: { fontSize: "32px" },
    logoText: { fontSize: "22px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif" },
    logoTagline: { fontSize: "10px", color: "#C9A84C", fontWeight: 600, letterSpacing: "2px" },
    leftMain: {},
    leftTitle: {
        fontSize: "36px", fontWeight: 700, color: "#fff",
        fontFamily: "'Playfair Display', serif", lineHeight: 1.3, marginBottom: "16px",
    },
    goldBar: { width: "50px", height: "3px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", borderRadius: "2px", marginBottom: "20px" },
    goldBarCenter: { width: "50px", height: "3px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", borderRadius: "2px", margin: "16px auto 0" },
    leftDesc: { color: "rgba(255,255,255,0.7)", fontSize: "15px", lineHeight: 1.7, marginBottom: "36px" },
    steps: { display: "flex", flexDirection: "column", gap: "20px" },
    stepItem: { display: "flex", alignItems: "flex-start", gap: "16px" },
    stepNum: {
        width: "36px", height: "36px", borderRadius: "50%",
        background: "rgba(201,168,76,0.2)", border: "1px solid #C9A84C",
        color: "#C9A84C", fontWeight: 700, fontSize: "13px",
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    },
    stepTitle: { color: "#fff", fontWeight: 600, fontSize: "15px", marginBottom: "2px" },
    stepDesc: { color: "rgba(255,255,255,0.6)", fontSize: "13px" },
    right: {
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
        background: "#F8F6F2", padding: "60px 48px",
    },
    formCard: {
        background: "#fff", borderRadius: "20px", padding: "48px 44px",
        boxShadow: "0 8px 40px rgba(27,58,107,0.12)", width: "100%", maxWidth: "440px",
    },
    formHeader: { textAlign: "center", marginBottom: "36px" },
    formTitle: { fontSize: "28px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif", marginBottom: "8px" },
    formSubtitle: { color: "#6B6B6B", fontSize: "14px" },
    field: { marginBottom: "20px" },
    label: { display: "block", marginBottom: "8px", fontWeight: 600, color: "#1B3A6B", fontSize: "13px", letterSpacing: "0.5px" },
    input: {
        width: "100%", padding: "14px 16px", borderRadius: "10px",
        border: "2px solid #E8E4DD", fontSize: "15px",
        boxSizing: "border-box", outline: "none", color: "#2C2C2C", background: "#FAFAF8",
    },
    btnSubmit: {
        width: "100%", padding: "15px",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        color: "#fff", border: "none", borderRadius: "10px",
        fontSize: "16px", fontWeight: 700, cursor: "pointer",
        marginTop: "8px", boxShadow: "0 4px 16px rgba(27,58,107,0.3)",
    },
    footer: { textAlign: "center", marginTop: "24px", color: "#6B6B6B", fontSize: "14px" },
    link: { color: "#C9A84C", textDecoration: "none", fontWeight: 600 },
    backLink: { display: "block", textAlign: "center", marginTop: "16px", color: "#8A8A8A", fontSize: "13px", textDecoration: "none" },
};

export default RegisterPage;