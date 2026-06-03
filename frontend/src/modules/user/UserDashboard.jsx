import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const UserDashboard = () => {
    const { userInfo, updateUser } = useAuth();
    const navigate = useNavigate();

    const handleRequestAccess = async () => {
        try {
            const { data } = await API.post("/users/request-access");
            updateUser({ requestStatus: "pending" });
            toast.success("Request submitted successfully!");
        } catch (err) {
            toast.error(err.response?.data?.message || "Request failed");
        }
    };

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />

            <div style={styles.container}>
                {/* Welcome Banner */}
                <div style={styles.banner}>
                    <div>
                        <h2 style={styles.bannerTitle}>Welcome back, {userInfo?.name}! 👋</h2>
                        <p style={styles.bannerSub}>Manage your properties and bookings from here</p>
                    </div>
                    <div style={styles.roleBadge}>User</div>
                </div>

                {/* Property Access Card */}
                <div style={styles.accessCard}>
                    <h3 style={styles.accessTitle}>Property Posting Access</h3>

                    {!userInfo?.propertyAccess && userInfo?.requestStatus === "none" && (
                        <div style={styles.accessRow}>
                            <p style={styles.accessDesc}>
                                You don't have access to post properties yet. Request access from the admin.
                            </p>
                            <button style={styles.btnRequest} onClick={handleRequestAccess}>
                                Request Property Access
                            </button>
                        </div>
                    )}

                    {userInfo?.requestStatus === "pending" && (
                        <div style={styles.pendingBadge}>
                            ⏳ Your request is pending admin approval
                        </div>
                    )}

                    {userInfo?.requestStatus === "rejected" && (
                        <div style={styles.rejectedBadge}>
                            ❌ Your request was rejected. Contact admin for more info.
                        </div>
                    )}

                    {userInfo?.propertyAccess && (
                        <div style={styles.approvedRow}>
                            <div style={styles.approvedBadge}>✅ You have property posting access</div>
                            <button style={styles.btnAdd} onClick={() => navigate("/add-property")}>
                                + Add New Property
                            </button>
                        </div>
                    )}
                </div>

                {/* Quick Action Cards */}
                <h3 style={styles.sectionTitle}>Quick Actions</h3>
                <div style={styles.grid}>
                    <div style={styles.card} onClick={() => navigate("/properties")}>
                        <div style={styles.cardIcon}>🏠</div>
                        <h4 style={styles.cardTitle}>Browse Properties</h4>
                        <p style={styles.cardDesc}>Search and explore available properties</p>
                    </div>

                    <div style={styles.card} onClick={() => navigate("/my-bookings")}>
                        <div style={styles.cardIcon}>📅</div>
                        <h4 style={styles.cardTitle}>My Bookings</h4>
                        <p style={styles.cardDesc}>View and track your property bookings</p>
                    </div>

                    <div style={styles.card} onClick={() => navigate("/profile")}>
                        <div style={styles.cardIcon}>👤</div>
                        <h4 style={styles.cardTitle}>My Profile</h4>
                        <p style={styles.cardDesc}>Update your name and account details</p>
                    </div>

                    {userInfo?.propertyAccess && (
                        <div style={styles.card} onClick={() => navigate("/my-properties")}>
                            <div style={styles.cardIcon}>🏡</div>
                            <h4 style={styles.cardTitle}>My Properties</h4>
                            <p style={styles.cardDesc}>Manage your listed properties</p>
                        </div>
                    )}
                    {userInfo?.propertyAccess && (
                        <div style={styles.card} onClick={() => navigate("/property-bookings")}>
                            <div style={styles.cardIcon}>📋</div>
                            <h4 style={styles.cardTitle}>Property Bookings</h4>
                            <p style={styles.cardDesc}>Approve or reject bookings on your properties</p>
                        </div>
                    )}
                    <div style={styles.card} onClick={() => navigate("/wishlist")}>
                        <div style={styles.cardIcon}>❤️</div>
                        <h4 style={styles.cardTitle}>My Wishlist</h4>
                        <p style={styles.cardDesc}>View your saved properties</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: "1000px", margin: "0 auto", padding: "40px 20px" },
    banner: {
        background: "linear-gradient(135deg, #1a73e8, #0d47a1)",
        color: "#fff", borderRadius: "14px", padding: "32px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: "28px",
    },
    bannerTitle: { fontSize: "26px", fontWeight: 700, margin: 0 },
    bannerSub: { opacity: 0.85, marginTop: "6px", marginBottom: 0 },
    roleBadge: {
        background: "rgba(255,255,255,0.2)", padding: "8px 20px",
        borderRadius: "20px", fontWeight: 600, fontSize: "14px",
    },
    accessCard: {
        background: "#fff", borderRadius: "12px", padding: "28px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: "32px",
    },
    accessTitle: { fontWeight: 700, fontSize: "18px", marginBottom: "16px", color: "#1a1a1a" },
    accessRow: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" },
    accessDesc: { color: "#555", margin: 0 },
    btnRequest: {
        padding: "10px 24px", background: "#1a73e8", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
    pendingBadge: {
        background: "#fff8e1", color: "#f57c00", padding: "12px 20px",
        borderRadius: "8px", fontWeight: 600, display: "inline-block",
    },
    rejectedBadge: {
        background: "#ffebee", color: "#c62828", padding: "12px 20px",
        borderRadius: "8px", fontWeight: 600, display: "inline-block",
    },
    approvedRow: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" },
    approvedBadge: {
        background: "#e8f5e9", color: "#2e7d32", padding: "12px 20px",
        borderRadius: "8px", fontWeight: 600, display: "inline-block",
    },
    btnAdd: {
        padding: "10px 24px", background: "#2e7d32", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
    sectionTitle: { fontSize: "20px", fontWeight: 700, color: "#1a1a1a", marginBottom: "16px" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "20px" },
    card: {
        background: "#fff", borderRadius: "12px", padding: "28px 24px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)", cursor: "pointer",
        transition: "transform 0.2s", textAlign: "center",
    },
    cardIcon: { fontSize: "40px", marginBottom: "12px" },
    cardTitle: { fontWeight: 700, fontSize: "16px", marginBottom: "8px", color: "#1a1a1a" },
    cardDesc: { color: "#666", fontSize: "14px", margin: 0 },
};

export default UserDashboard;