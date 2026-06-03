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
            toast.success("Account created!");
            navigate("/dashboard");
        } catch (err) {
            toast.error(err.response?.data?.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <h2 style={styles.title}>🏠 HouseHunt</h2>
                <h4 style={styles.subtitle}>Create your account</h4>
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
                        <label style={styles.label}>Email</label>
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
                            placeholder="Min. 6 characters"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <button style={styles.btn} type="submit" disabled={loading}>
                        {loading ? "Creating account..." : "Create Account"}
                    </button>
                </form>
                <p style={styles.footer}>
                    Already have an account?{" "}
                    <Link to="/login" style={styles.link}>Sign In</Link>
                </p>
            </div>
        </div>
    );
};

const styles = {
    page: {
        minHeight: "100vh", display: "flex", alignItems: "center",
        justifyContent: "center", background: "#f0f4f8",
    },
    card: {
        background: "#fff", padding: "40px", borderRadius: "12px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.1)", width: "100%", maxWidth: "420px",
    },
    title: { textAlign: "center", color: "#1a73e8", marginBottom: "4px" },
    subtitle: { textAlign: "center", color: "#555", fontWeight: 400, marginBottom: "24px" },
    field: { marginBottom: "16px" },
    label: { display: "block", marginBottom: "6px", fontWeight: 500, color: "#333" },
    input: {
        width: "100%", padding: "10px 14px", borderRadius: "8px",
        border: "1px solid #ddd", fontSize: "15px", boxSizing: "border-box",
    },
    btn: {
        width: "100%", padding: "12px", background: "#1a73e8", color: "#fff",
        border: "none", borderRadius: "8px", fontSize: "16px",
        fontWeight: 600, cursor: "pointer", marginTop: "8px",
    },
    footer: { textAlign: "center", marginTop: "20px", color: "#555" },
    link: { color: "#1a73e8", textDecoration: "none", fontWeight: 500 },
};

export default RegisterPage;