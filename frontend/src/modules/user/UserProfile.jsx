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
    const [name, setName] = useState(userInfo?.name || "");
    const [phone, setPhone] = useState(userInfo?.phone || "");
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!name.trim()) { toast.error("Name cannot be empty"); return; }
        setLoading(true);
        try {
            const { data } = await API.put("/users/profile", { name, phone });
            updateUser({ name: data.name, phone: data.phone });
            toast.success("Profile updated!");
            setEditing(false);
        } catch (err) {
            toast.error("Update failed");
        } finally {
            setLoading(false);
        }
    };

    const infoRows = [
        { label: "Full Name", value: userInfo?.name, editable: true, field: "name", state: name, setState: setName },
        { label: "Email Address", value: userInfo?.email, editable: false },
        { label: "Phone Number", value: userInfo?.phone || "Not added yet", editable: true, field: "phone", state: phone, setState: setPhone, placeholder: "Enter phone number", type: "tel" },
        { label: "Account Role", value: userInfo?.role === "admin" ? "Administrator" : "Premium Member", editable: false },
    ];

    return (
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />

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
                            <p style={styles.bannerEmail}>{userInfo?.email}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div style={styles.container}>
                <div style={styles.card}>
                    <div style={styles.cardHeader}>
                        <h3 style={styles.cardTitle}>Personal Information</h3>
                        {!editing ? (
                            <button style={styles.btnEdit} onClick={() => setEditing(true)}>
                                ✏️ Edit Profile
                            </button>
                        ) : (
                            <div style={{ display: "flex", gap: "10px" }}>
                                <button style={styles.btnSave} onClick={handleSave} disabled={loading}>
                                    {loading ? "Saving..." : "Save Changes"}
                                </button>
                                <button style={styles.btnCancel} onClick={() => { setEditing(false); setName(userInfo?.name); setPhone(userInfo?.phone || ""); }}>
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>

                    <div style={styles.divider} />

                    {infoRows.map((row) => (
                        <div key={row.label} style={styles.infoRow}>
                            <span style={styles.infoLabel}>{row.label}</span>
                            {editing && row.editable ? (
                                <input
                                    style={styles.infoInput}
                                    value={row.state}
                                    onChange={(e) => row.setState(e.target.value)}
                                    placeholder={row.placeholder || `Enter ${row.label.toLowerCase()}`}
                                    type={row.type || "text"}
                                />
                            ) : (
                                <span style={{
                                    ...styles.infoValue,
                                    color: row.value === "Not added yet" ? "#aaa" : "#1B3A6B",
                                    fontStyle: row.value === "Not added yet" ? "italic" : "normal",
                                }}>
                                    {row.value}
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const styles = {
    banner: {
        background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)",
        padding: "40px 60px",
    },
    bannerContent: { maxWidth: "800px", margin: "0 auto" },
    backBtn: {
        background: "none", border: "none", color: "rgba(255,255,255,0.6)",
        fontSize: "14px", cursor: "pointer", padding: 0, marginBottom: "24px",
        display: "block",
    },
    profileHeader: { display: "flex", alignItems: "center", gap: "28px" },
    avatarXL: {
        width: "80px", height: "80px", borderRadius: "50%",
        background: "rgba(201,168,76,0.2)", border: "3px solid #C9A84C",
        color: "#C9A84C", fontSize: "32px", fontWeight: 700,
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    },
    bannerTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "6px" },
    bannerTitle: { fontSize: "28px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: "10px" },
    goldBar: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", marginBottom: "8px" },
    bannerEmail: { color: "rgba(255,255,255,0.6)", fontSize: "14px" },
    container: { maxWidth: "800px", margin: "0 auto", padding: "40px 20px" },
    card: {
        background: "#fff", borderRadius: "16px", padding: "36px",
        boxShadow: "0 4px 24px rgba(27,58,107,0.1)",
    },
    cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" },
    cardTitle: { fontSize: "20px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif" },
    divider: { height: "1px", background: "#F0EDE8", marginBottom: "24px" },
    infoRow: {
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "16px 0", borderBottom: "1px solid #F8F6F2",
    },
    infoLabel: { color: "#8A8A8A", fontSize: "14px", fontWeight: 500, minWidth: "160px" },
    infoValue: { color: "#1B3A6B", fontSize: "15px", fontWeight: 600 },
    infoInput: {
        padding: "10px 14px", border: "2px solid #E8C96A", borderRadius: "8px",
        fontSize: "14px", outline: "none", color: "#2C2C2C", minWidth: "240px",
    },
    btnEdit: {
        padding: "10px 20px", background: "#EEF2FF", color: "#1B3A6B",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
    btnSave: {
        padding: "10px 20px",
        background: "linear-gradient(135deg, #C9A84C, #E8C96A)",
        color: "#1B3A6B", border: "none", borderRadius: "8px",
        fontWeight: 700, fontSize: "14px", cursor: "pointer",
    },
    btnCancel: {
        padding: "10px 20px", background: "#F8F6F2", color: "#6B6B6B",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
};

export default UserProfile;