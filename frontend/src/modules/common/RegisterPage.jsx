import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import API from "../../utils/api";

const RegisterPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [passwordStrength, setPasswordStrength] = useState({
        length: false, upper: false, lower: false, number: false, special: false,
    });
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1);
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        phone: "",
        gender: "",
        dob: "",
        city: "",
        state: "",
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
        if (e.target.name === "password") {
            const val = e.target.value;
            setPasswordStrength({
                length: val.length >= 8,
                upper: /[A-Z]/.test(val),
                lower: /[a-z]/.test(val),
                number: /[0-9]/.test(val),
                special: /[!@#$%^&*(),.?":{}|<>]/.test(val),
            });
        }
    };

    const validateStep1 = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = "Full name is required";
        if (!formData.email.trim()) newErrors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Enter a valid email";
        if (!formData.password) {
            newErrors.password = "Password is required";
        } else {
            const hasMinLength = formData.password.length >= 8;
            const hasUpper = /[A-Z]/.test(formData.password);
            const hasLower = /[a-z]/.test(formData.password);
            const hasNumber = /[0-9]/.test(formData.password);
            const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);
            if (!hasMinLength) newErrors.password = "Password must be at least 8 characters";
            else if (!hasUpper) newErrors.password = "Password must contain at least 1 uppercase letter";
            else if (!hasLower) newErrors.password = "Password must contain at least 1 lowercase letter";
            else if (!hasNumber) newErrors.password = "Password must contain at least 1 number";
            else if (!hasSpecial) newErrors.password = "Password must contain at least 1 special character (!@#$%^&*)";
        }
        if (!formData.confirmPassword) newErrors.confirmPassword = "Please confirm your password";
        else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateStep2 = () => {
        const newErrors = {};
        if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
        else if (!/^\d{10}$/.test(formData.phone)) newErrors.phone = "Enter a valid 10-digit phone number";
        if (!formData.gender) newErrors.gender = "Please select your gender";
        if (!formData.dob) newErrors.dob = "Date of birth is required";
        else {
            const age = new Date().getFullYear() - new Date(formData.dob).getFullYear();
            if (age < 18) newErrors.dob = "You must be at least 18 years old";
        }
        if (!formData.city.trim()) newErrors.city = "City is required";
        if (!formData.state.trim()) newErrors.state = "State is required";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep1()) setStep(2);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateStep2()) return;
        setLoading(true);
        try {
            const { data } = await API.post("/auth/register", {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                phone: formData.phone,
                gender: formData.gender,
                dob: formData.dob,
                city: formData.city,
                state: formData.state,
            });
            login(data);
            toast.success("Welcome to HouseHunt!");
            navigate("/dashboard");
        } catch (err) {
            toast.error(err.response?.data?.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    const indianStates = [
        "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
        "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
        "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
        "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
        "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
        "Delhi", "Jammu & Kashmir", "Ladakh", "Puducherry", "Chandigarh",
    ];

    return (
        <div style={styles.page}>
            {/* Left Panel */}
            <div style={styles.left}>
                <div style={styles.leftContent}>
                    <Link to="/" style={styles.logoWrap}>
                        <span style={styles.logoIcon}>🏛️</span>
                        <div style={styles.logoText}>HouseHunt</div>
                    </Link>
                    <div style={styles.leftMain}>
                        <h2 style={styles.leftTitle}>Start Your Property Journey</h2>
                        <div style={styles.goldBar} />
                        <p style={styles.leftDesc}>
                            Create a free account and get access to thousands of properties across India.
                        </p>
                        <div style={styles.steps}>
                            {[
                                { step: "01", title: "Account Details", desc: "Name, email and password" },
                                { step: "02", title: "Personal Details", desc: "Phone, DOB and location" },
                                { step: "03", title: "Start Exploring", desc: "Browse thousands of properties" },
                            ].map((s, i) => (
                                <div key={s.step} style={styles.stepItem}>
                                    <div style={{
                                        ...styles.stepNum,
                                        background: i < step ? "rgba(201,168,76,0.3)" : "rgba(201,168,76,0.1)",
                                        border: i < step ? "2px solid #C9A84C" : "1px solid #C9A84C",
                                    }}>
                                        {i + 1 < step ? "✓" : s.step}
                                    </div>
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

            {/* Right Panel */}
            <div style={styles.right}>
                <div style={styles.formCard}>
                    {/* Step Indicator */}
                    <div style={styles.stepIndicator}>
                        <div style={{ ...styles.stepDot, background: "#1B3A6B" }} />
                        <div style={styles.stepLine} />
                        <div style={{ ...styles.stepDot, background: step === 2 ? "#1B3A6B" : "#E8E4DD" }} />
                    </div>
                    <p style={styles.stepText}>Step {step} of 2</p>

                    <div style={styles.formHeader}>
                        <h2 style={styles.formTitle}>
                            {step === 1 ? "Create Account" : "Personal Details"}
                        </h2>
                        <p style={styles.formSubtitle}>
                            {step === 1 ? "Enter your account credentials" : "Tell us a bit about yourself"}
                        </p>
                        <div style={styles.goldBarCenter} />
                    </div>

                    <form onSubmit={step === 1 ? (e) => { e.preventDefault(); handleNext(); } : handleSubmit}>

                        {step === 1 && (
                            <>
                                <div style={styles.field}>
                                    <label style={styles.label}>FULL NAME <span style={styles.req}>*</span></label>
                                    <input
                                        style={{ ...styles.input, borderColor: errors.name ? "#C62828" : "#E8E4DD" }}
                                        type="text" name="name" placeholder="John Doe"
                                        value={formData.name} onChange={handleChange}
                                    />
                                    {errors.name && <p style={styles.errorMsg}>⚠ {errors.name}</p>}
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>EMAIL ADDRESS <span style={styles.req}>*</span></label>
                                    <input
                                        style={{ ...styles.input, borderColor: errors.email ? "#C62828" : "#E8E4DD" }}
                                        type="email" name="email" placeholder="you@example.com"
                                        value={formData.email} onChange={handleChange}
                                    />
                                    {errors.email && <p style={styles.errorMsg}>⚠ {errors.email}</p>}
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>PASSWORD <span style={styles.req}>*</span></label>
                                    <input
                                        style={{ ...styles.input, borderColor: errors.password ? "#C62828" : "#E8E4DD" }}
                                        type="password" name="password" placeholder="Minimum 6 characters"
                                        value={formData.password} onChange={handleChange}
                                    />
                                    {errors.password && <p style={styles.errorMsg}>⚠ {errors.password}</p>}
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>CONFIRM PASSWORD <span style={styles.req}>*</span></label>
                                    <input
                                        style={{ ...styles.input, borderColor: errors.confirmPassword ? "#C62828" : "#E8E4DD" }}
                                        type="password" name="confirmPassword" placeholder="Re-enter your password"
                                        value={formData.confirmPassword} onChange={handleChange}
                                    />
                                    {errors.confirmPassword && <p style={styles.errorMsg}>⚠ {errors.confirmPassword}</p>}
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>PASSWORD <span style={styles.req}>*</span></label>
                                    <input
                                        style={{ ...styles.input, borderColor: errors.password ? "#C62828" : "#E8E4DD" }}
                                        type="password" name="password" placeholder="Min 8 chars with uppercase, number, special"
                                        value={formData.password} onChange={handleChange}
                                    />
                                    {/* Password Strength Indicator */}
                                    {formData.password && (
                                        <div style={styles.strengthBox}>
                                            {[
                                                { key: "length", label: "8+ characters" },
                                                { key: "upper", label: "Uppercase letter" },
                                                { key: "lower", label: "Lowercase letter" },
                                                { key: "number", label: "Number" },
                                                { key: "special", label: "Special character" },
                                            ].map((item) => (
                                                <div key={item.key} style={styles.strengthItem}>
                                                    <span style={{
                                                        ...styles.strengthDot,
                                                        background: passwordStrength[item.key] ? "#2E7D32" : "#C62828",
                                                    }}>
                                                        {passwordStrength[item.key] ? "✓" : "✕"}
                                                    </span>
                                                    <span style={{
                                                        ...styles.strengthLabel,
                                                        color: passwordStrength[item.key] ? "#2E7D32" : "#C62828",
                                                    }}>
                                                        {item.label}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {errors.password && <p style={styles.errorMsg}>⚠ {errors.password}</p>}
                                </div>
                                <button style={styles.btnSubmit} type="submit">
                                    Continue →
                                </button>
                            </>
                        )}

                        {step === 2 && (
                            <>
                                <div style={styles.field}>
                                    <label style={styles.label}>PHONE NUMBER <span style={styles.req}>*</span></label>
                                    <input
                                        style={{ ...styles.input, borderColor: errors.phone ? "#C62828" : "#E8E4DD" }}
                                        type="tel" name="phone" placeholder="10-digit mobile number"
                                        value={formData.phone} onChange={handleChange}
                                        maxLength={10}
                                    />
                                    {errors.phone && <p style={styles.errorMsg}>⚠ {errors.phone}</p>}
                                </div>

                                <div style={styles.grid2}>
                                    <div style={styles.field}>
                                        <label style={styles.label}>GENDER <span style={styles.req}>*</span></label>
                                        <select
                                            style={{ ...styles.input, borderColor: errors.gender ? "#C62828" : "#E8E4DD" }}
                                            name="gender" value={formData.gender} onChange={handleChange}
                                        >
                                            <option value="">Select Gender</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                            <option value="Prefer not to say">Prefer not to say</option>
                                        </select>
                                        {errors.gender && <p style={styles.errorMsg}>⚠ {errors.gender}</p>}
                                    </div>
                                    <div style={styles.field}>
                                        <label style={styles.label}>DATE OF BIRTH <span style={styles.req}>*</span></label>
                                        <input
                                            style={{ ...styles.input, borderColor: errors.dob ? "#C62828" : "#E8E4DD" }}
                                            type="date" name="dob"
                                            max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split("T")[0]}
                                            value={formData.dob} onChange={handleChange}
                                        />
                                        {errors.dob && <p style={styles.errorMsg}>⚠ {errors.dob}</p>}
                                    </div>
                                </div>

                                <div style={styles.grid2}>
                                    <div style={styles.field}>
                                        <label style={styles.label}>CITY <span style={styles.req}>*</span></label>
                                        <input
                                            style={{ ...styles.input, borderColor: errors.city ? "#C62828" : "#E8E4DD" }}
                                            type="text" name="city" placeholder="e.g. Hyderabad"
                                            value={formData.city} onChange={handleChange}
                                        />
                                        {errors.city && <p style={styles.errorMsg}>⚠ {errors.city}</p>}
                                    </div>
                                    <div style={styles.field}>
                                        <label style={styles.label}>STATE <span style={styles.req}>*</span></label>
                                        <select
                                            style={{ ...styles.input, borderColor: errors.state ? "#C62828" : "#E8E4DD" }}
                                            name="state" value={formData.state} onChange={handleChange}
                                        >
                                            <option value="">Select State</option>
                                            {indianStates.map((s) => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                        {errors.state && <p style={styles.errorMsg}>⚠ {errors.state}</p>}
                                    </div>
                                </div>

                                <div style={styles.btnRow}>
                                    <button
                                        type="button"
                                        style={styles.btnBack}
                                        onClick={() => setStep(1)}
                                    >
                                        ← Back
                                    </button>
                                    <button style={styles.btnSubmit} type="submit" disabled={loading}>
                                        {loading ? "Creating account..." : "Create Account →"}
                                    </button>
                                </div>
                            </>
                        )}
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
        display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 48px",
    },
    leftContent: { maxWidth: "420px", width: "100%" },
    logoWrap: { display: "flex", alignItems: "center", gap: "12px", textDecoration: "none", marginBottom: "60px" },
    logoIcon: { fontSize: "32px" },
    logoText: { fontSize: "22px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif" },
    leftMain: {},
    leftTitle: { fontSize: "34px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", lineHeight: 1.3, marginBottom: "16px" },
    goldBar: { width: "50px", height: "3px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", borderRadius: "2px", marginBottom: "20px" },
    goldBarCenter: { width: "50px", height: "3px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", borderRadius: "2px", margin: "16px auto 0" },
    leftDesc: { color: "rgba(255,255,255,0.7)", fontSize: "15px", lineHeight: 1.7, marginBottom: "36px" },
    steps: { display: "flex", flexDirection: "column", gap: "20px" },
    stepItem: { display: "flex", alignItems: "flex-start", gap: "16px" },
    stepNum: {
        width: "36px", height: "36px", borderRadius: "50%",
        color: "#C9A84C", fontWeight: 700, fontSize: "13px",
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    },
    stepTitle: { color: "#fff", fontWeight: 600, fontSize: "15px", marginBottom: "2px" },
    stepDesc: { color: "rgba(255,255,255,0.6)", fontSize: "13px" },
    right: {
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
        background: "#F8F6F2", padding: "40px 48px",
    },
    formCard: {
        background: "#fff", borderRadius: "20px", padding: "40px 44px",
        boxShadow: "0 8px 40px rgba(27,58,107,0.12)", width: "100%", maxWidth: "460px",
    },
    stepIndicator: { display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "6px" },
    stepDot: { width: "12px", height: "12px", borderRadius: "50%", transition: "background 0.3s" },
    stepLine: { width: "60px", height: "2px", background: "#E8E4DD" },
    stepText: { textAlign: "center", color: "#8A8A8A", fontSize: "12px", fontWeight: 600, marginBottom: "20px", letterSpacing: "1px" },
    formHeader: { textAlign: "center", marginBottom: "28px" },
    formTitle: { fontSize: "26px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif", marginBottom: "8px" },
    formSubtitle: { color: "#6B6B6B", fontSize: "14px" },
    field: { marginBottom: "16px" },
    grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" },
    label: { display: "block", marginBottom: "7px", fontWeight: 600, color: "#1B3A6B", fontSize: "11px", letterSpacing: "0.5px" },
    req: { color: "#C62828" },
    input: {
        width: "100%", padding: "12px 14px", borderRadius: "10px",
        border: "2px solid #E8E4DD", fontSize: "14px",
        boxSizing: "border-box", outline: "none", color: "#2C2C2C", background: "#FAFAF8",
    },
    errorMsg: { color: "#C62828", fontSize: "11px", fontWeight: 600, marginTop: "4px" },
    btnRow: { display: "flex", gap: "12px", marginTop: "8px" },
    btnSubmit: {
        flex: 1, padding: "14px",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        color: "#fff", border: "none", borderRadius: "10px",
        fontSize: "15px", fontWeight: 700, cursor: "pointer",
        boxShadow: "0 4px 16px rgba(27,58,107,0.3)",
    },
    btnBack: {
        padding: "14px 20px", background: "#F8F6F2", color: "#6B6B6B",
        border: "none", borderRadius: "10px", fontWeight: 600,
        fontSize: "15px", cursor: "pointer",
    },
    footer: { textAlign: "center", marginTop: "20px", color: "#6B6B6B", fontSize: "14px" },
    link: { color: "#C9A84C", textDecoration: "none", fontWeight: 600 },
    backLink: { display: "block", textAlign: "center", marginTop: "12px", color: "#8A8A8A", fontSize: "13px", textDecoration: "none" },
    strengthBox: {
        display: "flex", flexWrap: "wrap", gap: "8px",
        marginTop: "10px", padding: "12px 14px",
        background: "#F8F6F2", borderRadius: "8px",
        border: "1px solid #F0EDE8",
    },
    strengthItem: { display: "flex", alignItems: "center", gap: "6px", width: "45%" },
    strengthDot: {
        width: "18px", height: "18px", borderRadius: "50%",
        color: "#fff", fontSize: "10px", fontWeight: 700,
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
    },
    strengthLabel: { fontSize: "11px", fontWeight: 600 },
};

export default RegisterPage;