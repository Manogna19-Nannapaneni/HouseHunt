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
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!name.trim()) { toast.error("Name cannot be empty"); return; }
        setLoading(true);
        try {
            const { data } = await API.put("/users/profile", { name });
            updateUser({ name: data.name });
            toast.success("Profile updated!");
            setEditing(false);
        } catch (err) {
            toast.error("Update failed");
        } finally {
            setLoading(false);
        }
    };

    const statusColor = (status) => {
        const map = {
            none: { bg: "#f5f5f5", color: "#888" },
            pending: { bg: "#fff8e1", color: "#f57c00" },
            approved: { bg: "#e8f5e9", color: "#2e7d32" },
            rejected: { bg: "#ffebee", color: "#c62828" },
        };
        return map[status] || map.none;
    };

    const s = statusColor(userInfo?.requestStatus);

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>
                <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>← Back</button>
                <h2 style={styles.pageTitle}>My Profile</h2>

                <div style={styles.card}>
                    {/* Avatar */}
                    <div style={styles.avatarWrap}>
                        <div style={styles.avatar}>
                            {userInfo?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h3 style={styles.userName}>{userInfo?.name}</h3>
                            <p style={styles.userEmail}>{userInfo?.email}</p>
                        </div>
                    </div>

                    <hr style={{ border: "none", borderTop: "1px solid #eee", margin: "24px 0" }} />

                    {/* Info Rows */}
                    <div style={styles.infoRow}>
                        <span style={styles.infoLabel}>Full Name</span>
                        {editing ? (
                            <input
                                style={styles.input}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        ) : (
                            <span style={styles.infoValue}>{userInfo?.name}</span>
                        )}
                    </div>

                    <div style={styles.infoRow}>
                        <span style={styles.infoLabel}>Email</span>
                        <span style={styles.infoValue}>{userInfo?.email}</span>
                    </div>

                    <div style={styles.infoRow}>
                        <span style={styles.infoLabel}>Role</span>
                        <span style={{
                            background: "#e8f0fe", color: "#1a73e8",
                            padding: "4px 14px", borderRadius: "20px",
                            fontSize: "13px", fontWeight: 600,
                        }}>
                            {userInfo?.role}
                        </span>
                    </div>

                    <div style={styles.infoRow}>
                        <span style={styles.infoLabel}>Property Access</span>
                        <span style={{
                            background: userInfo?.propertyAccess ? "#e8f5e9" : "#ffebee",
                            color: userInfo?.propertyAccess ? "#2e7d32" : "#c62828",
                            padding: "4px 14px", borderRadius: "20px",
                            fontSize: "13px", fontWeight: 600,
                        }}>
                            {userInfo?.propertyAccess ? "Granted" : "Not Granted"}
                        </span>
                    </div>

                    <div style={styles.infoRow}>
                        <span style={styles.infoLabel}>Request Status</span>
                        <span style={{
                            background: s.bg, color: s.color,
                            padding: "4px 14px", borderRadius: "20px",
                            fontSize: "13px", fontWeight: 600,
                        }}>
                            {userInfo?.requestStatus?.charAt(0).toUpperCase() + userInfo?.requestStatus?.slice(1)}
                        </span>
                    </div>

                    <hr style={{ border: "none", borderTop: "1px solid #eee", margin: "24px 0" }} />

                    {/* Actions */}
                    <div style={styles.btnRow}>
                        {editing ? (
                            <>
                                <button style={styles.btnSave} onClick={handleSave} disabled={loading}>
                                    {loading ? "Saving..." : "Save Changes"}
                                </button>
                                <button style={styles.btnCancel} onClick={() => { setEditing(false); setName(userInfo?.name); }}>
                                    Cancel
                                </button>
                            </>
                        ) : (
                            <button style={styles.btnEdit} onClick={() => setEditing(true)}>
                                ✏️ Edit Name
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: "600px", margin: "0 auto", padding: "40px 20px" },
    backBtn: {
        background: "none", border: "none", color: "#1a73e8",
        fontWeight: 600, fontSize: "14px", cursor: "pointer", padding: 0, marginBottom: "8px", display: "block",
    },
    pageTitle: { fontSize: "26px", fontWeight: 700, color: "#1a1a1a", marginBottom: "24px" },
    card: {
        background: "#fff", borderRadius: "12px", padding: "32px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    },
    avatarWrap: { display: "flex", alignItems: "center", gap: "20px" },
    avatar: {
        width: "64px", height: "64px", borderRadius: "50%",
        background: "#1a73e8", color: "#fff", fontSize: "28px",
        fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
    },
    userName: { fontSize: "20px", fontWeight: 700, color: "#1a1a1a", margin: 0 },
    userEmail: { color: "#888", fontSize: "14px", margin: "4px 0 0" },
    infoRow: {
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "12px 0", borderBottom: "1px solid #f5f5f5",
    },
    infoLabel: { color: "#888", fontSize: "14px", fontWeight: 500 },
    infoValue: { color: "#333", fontSize: "14px", fontWeight: 600 },
    input: {
        padding: "8px 12px", border: "1px solid #ddd", borderRadius: "8px",
        fontSize: "14px", outline: "none", width: "220px",
    },
    btnRow: { display: "flex", gap: "12px", marginTop: "8px" },
    btnEdit: {
        padding: "10px 24px", background: "#e8f0fe", color: "#1a73e8",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
    btnSave: {
        padding: "10px 24px", background: "#1a73e8", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
    btnCancel: {
        padding: "10px 24px", background: "#f5f5f5", color: "#555",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
};

export default UserProfile;