import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";
import { useAuth } from "../../context/AuthContext";

const UserProfile = () => {
    const { userInfo, updateUser } = useAuth();
    const navigate = useNavigate();
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        name: userInfo?.name || "",
        phone: userInfo?.phone || "",
        gender: userInfo?.gender || "",
        dob: userInfo?.dob || "",
        city: userInfo?.city || "",
        state: userInfo?.state || "",
        bio: userInfo?.bio || "",
    });

    const indianStates = [
        "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
        "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
        "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
        "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
        "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
        "Delhi", "Jammu & Kashmir", "Ladakh", "Puducherry", "Chandigarh",
    ];

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = "Name is required";
        if (formData.phone && !/^\d{10}$/.test(formData.phone)) newErrors.phone = "Enter valid 10-digit number";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validate()) return;
        setLoading(true);
        try {
            const { data } = await API.put("/users/profile", formData);
            updateUser(data);
            toast.success("Profile updated!");
            setEditing(false);
        } catch (err) {
            toast.error("Update failed");
        } finally {
            setLoading(false);
        }
    };

    const getAge = (dob) => {
        if (!dob) return null;
        const age = new Date().getFullYear() - new Date(dob).getFullYear();
        return age;
    };

    const profileFields = [
        {
            section: "PERSONAL INFORMATION",
            fields: [
                { label: "Full Name", key: "name", type: "text", placeholder: "Your full name", required: true },
                { label: "Phone Number", key: "phone", type: "tel", placeholder: "10-digit number" },
                { label: "Gender", key: "gender", type: "select", options: ["", "Male", "Female", "Other", "Prefer not to say"] },
                { label: "Date of Birth", key: "dob", type: "date" },
            ],
        },
        {
            section: "LOCATION",
            fields: [
                { label: "City", key: "city", type: "text", placeholder: "Your city" },
                { label: "State", key: "state", type: "stateSelect" },
            ],
        },
        {
            section: "ABOUT",
            fields: [
                { label: "Bio", key: "bio", type: "textarea", placeholder: "Tell us a bit about yourself..." },
            ],
        },
    ];

    return (
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />

            {/* Banner */}
            <div style={styles.banner}>
                <div style={styles.bannerContent}>
                    <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>← Dashboard</button>
                    <div style={styles.profileHeader}>
                        <div style={styles.avatarXL}>
                            {userInfo?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p style={styles.bannerTag}>MY ACCOUNT</p>
                            <h2 style={styles.bannerTitle}>{userInfo?.name}</h2>
                            <div style={styles.goldBar} />
                            <div style={styles.bannerMeta}>
                                <span style={styles.metaItem}>📧 {userInfo?.email}</span>
                                {userInfo?.phone && <span style={styles.metaItem}>📞 {userInfo?.phone}</span>}
                                {userInfo?.city && <span style={styles.metaItem}>📍 {userInfo?.city}{userInfo?.state ? `, ${userInfo?.state}` : ""}</span>}
                                {userInfo?.dob && <span style={styles.metaItem}>🎂 {getAge(userInfo?.dob)} years old</span>}
                                {userInfo?.gender && <span style={styles.metaItem}>👤 {userInfo?.gender}</span>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div style={styles.container}>

                {/* Account Info Card - non editable */}
                <div style={styles.card}>
                    <div style={styles.cardHeader}>
                        <h3 style={styles.cardTitle}>Account Information</h3>
                    </div>
                    <div style={styles.divider} />
                    <div style={styles.infoRow}>
                        <span style={styles.infoLabel}>Email Address</span>
                        <span style={styles.infoValue}>{userInfo?.email}</span>
                    </div>
                    <div style={styles.infoRow}>
                        <span style={styles.infoLabel}>Account Role</span>
                        <span style={{
                            ...styles.roleBadge,
                            background: userInfo?.role === "admin" ? "rgba(201,168,76,0.1)" : "#EEF2FF",
                            color: userInfo?.role === "admin" ? "#C9A84C" : "#1B3A6B",
                        }}>
                            {userInfo?.role === "admin" ? "Administrator" : "Member"}
                        </span>
                    </div>
                    <div style={styles.infoRow}>
                        <span style={styles.infoLabel}>Member Since</span>
                        <span style={styles.infoValue}>
                            {new Date(userInfo?.createdAt || Date.now()).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
                        </span>
                    </div>
                </div>

                {/* Editable Profile Card */}
                <div style={styles.card}>
                    <div style={styles.cardHeader}>
                        <h3 style={styles.cardTitle}>Profile Details</h3>
                        {!editing ? (
                            <button style={styles.btnEdit} onClick={() => setEditing(true)}>
                                ✏️ Edit Profile
                            </button>
                        ) : (
                            <div style={{ display: "flex", gap: "10px" }}>
                                <button style={styles.btnSave} onClick={handleSave} disabled={loading}>
                                    {loading ? "Saving..." : "Save Changes"}
                                </button>
                                <button style={styles.btnCancel} onClick={() => {
                                    setEditing(false);
                                    setFormData({
                                        name: userInfo?.name || "",
                                        phone: userInfo?.phone || "",
                                        gender: userInfo?.gender || "",
                                        dob: userInfo?.dob || "",
                                        city: userInfo?.city || "",
                                        state: userInfo?.state || "",
                                        bio: userInfo?.bio || "",
                                    });
                                    setErrors({});
                                }}>
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>
                    <div style={styles.divider} />

                    {profileFields.map((section) => (
                        <div key={section.section} style={styles.section}>
                            <p style={styles.sectionLabel}>{section.section}</p>
                            <div style={styles.sectionDivider} />
                            {section.fields.map((field) => (
                                <div key={field.key} style={styles.infoRow}>
                                    <span style={styles.infoLabel}>{field.label}</span>
                                    {editing ? (
                                        <div style={{ flex: 1, maxWidth: "300px" }}>
                                            {field.type === "select" ? (
                                                <select
                                                    style={{ ...styles.editInput, borderColor: errors[field.key] ? "#C62828" : "#E8E4DD" }}
                                                    name={field.key}
                                                    value={formData[field.key]}
                                                    onChange={handleChange}
                                                >
                                                    {field.options.map((opt) => (
                                                        <option key={opt} value={opt}>{opt || "Select"}</option>
                                                    ))}
                                                </select>
                                            ) : field.type === "stateSelect" ? (
                                                <select
                                                    style={{ ...styles.editInput, borderColor: errors[field.key] ? "#C62828" : "#E8E4DD" }}
                                                    name={field.key}
                                                    value={formData[field.key]}
                                                    onChange={handleChange}
                                                >
                                                    <option value="">Select State</option>
                                                    {indianStates.map((s) => (
                                                        <option key={s} value={s}>{s}</option>
                                                    ))}
                                                </select>
                                            ) : field.type === "textarea" ? (
                                                <textarea
                                                    style={{ ...styles.editInput, height: "80px", resize: "vertical" }}
                                                    name={field.key}
                                                    placeholder={field.placeholder}
                                                    value={formData[field.key]}
                                                    onChange={handleChange}
                                                />
                                            ) : (
                                                <input
                                                    style={{ ...styles.editInput, borderColor: errors[field.key] ? "#C62828" : "#E8E4DD" }}
                                                    type={field.type}
                                                    name={field.key}
                                                    placeholder={field.placeholder}
                                                    value={formData[field.key]}
                                                    onChange={handleChange}
                                                    max={field.key === "dob" ? new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split("T")[0] : undefined}
                                                />
                                            )}
                                            {errors[field.key] && <p style={styles.errorMsg}>⚠ {errors[field.key]}</p>}
                                        </div>
                                    ) : (
                                        <span style={{
                                            ...styles.infoValue,
                                            color: !formData[field.key] ? "#aaa" : "#1B3A6B",
                                            fontStyle: !formData[field.key] ? "italic" : "normal",
                                        }}>
                                            {field.key === "dob" && formData[field.key]
                                                ? `${new Date(formData[field.key]).toLocaleDateString("en-IN")} (${getAge(formData[field.key])} years)`
                                                : formData[field.key] || "Not added yet"}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const styles = {
    banner: { background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)", padding: "40px 60px" },
    bannerContent: { maxWidth: "900px", margin: "0 auto" },
    backBtn: { background: "none", border: "none", color: "rgba(255,255,255,0.6)", fontSize: "14px", cursor: "pointer", padding: 0, marginBottom: "20px", display: "block" },
    profileHeader: { display: "flex", alignItems: "center", gap: "28px" },
    avatarXL: {
        width: "88px", height: "88px", borderRadius: "50%",
        background: "rgba(201,168,76,0.2)", border: "3px solid #C9A84C",
        color: "#C9A84C", fontSize: "36px", fontWeight: 700,
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    },
    bannerTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "6px" },
    bannerTitle: { fontSize: "28px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: "10px" },
    goldBar: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", marginBottom: "12px" },
    bannerMeta: { display: "flex", flexWrap: "wrap", gap: "12px" },
    metaItem: { color: "rgba(255,255,255,0.75)", fontSize: "13px", fontWeight: 500 },
    container: { maxWidth: "900px", margin: "0 auto", padding: "40px 20px", display: "flex", flexDirection: "column", gap: "24px" },
    card: { background: "#fff", borderRadius: "16px", padding: "32px", boxShadow: "0 4px 24px rgba(27,58,107,0.1)", border: "1px solid #F0EDE8" },
    cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
    cardTitle: { fontSize: "18px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif" },
    divider: { height: "1px", background: "#F0EDE8", marginBottom: "20px" },
    section: { marginBottom: "24px" },
    sectionLabel: { fontSize: "11px", fontWeight: 700, color: "#C9A84C", letterSpacing: "2px", marginBottom: "8px" },
    sectionDivider: { height: "1px", background: "#F8F6F2", marginBottom: "16px" },
    infoRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: "1px solid #F8F6F2" },
    infoLabel: { color: "#8A8A8A", fontSize: "14px", fontWeight: 500, minWidth: "160px" },
    infoValue: { color: "#1B3A6B", fontSize: "15px", fontWeight: 600 },
    roleBadge: { padding: "5px 14px", borderRadius: "100px", fontSize: "13px", fontWeight: 600 },
    editInput: {
        width: "100%", padding: "10px 14px", border: "2px solid #E8E4DD",
        borderRadius: "8px", fontSize: "14px", outline: "none",
        color: "#2C2C2C", background: "#FAFAF8", boxSizing: "border-box",
    },
    errorMsg: { color: "#C62828", fontSize: "11px", fontWeight: 600, marginTop: "4px" },
    btnEdit: { padding: "10px 20px", background: "#EEF2FF", color: "#1B3A6B", border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer" },
    btnSave: { padding: "10px 20px", background: "linear-gradient(135deg, #C9A84C, #E8C96A)", color: "#1B3A6B", border: "none", borderRadius: "8px", fontWeight: 700, fontSize: "14px", cursor: "pointer" },
    btnCancel: { padding: "10px 20px", background: "#F8F6F2", color: "#6B6B6B", border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer" },
};

export default UserProfile;