import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../../components/Navbar";

const UserDashboard = () => {
    const { userInfo } = useAuth();
    const navigate = useNavigate();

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

                {/* Quick Action Cards */}
                <h3 style={styles.sectionTitle}>Quick Actions</h3>
                <div style={styles.grid}>
                    <div style={styles.card} onClick={() => navigate("/properties")}>
                        <div style={styles.cardIcon}>🏠</div>
                        <h4 style={styles.cardTitle}>Browse Properties</h4>
                        <p style={styles.cardDesc}>Search and explore available properties</p>
                    </div>

                    <div style={styles.card} onClick={() => navigate("/add-property")}>
                        <div style={styles.cardIcon}>➕</div>
                        <h4 style={styles.cardTitle}>Add Property</h4>
                        <p style={styles.cardDesc}>List your property for rent or sale</p>
                    </div>

                    <div style={styles.card} onClick={() => navigate("/my-properties")}>
                        <div style={styles.cardIcon}>🏡</div>
                        <h4 style={styles.cardTitle}>My Properties</h4>
                        <p style={styles.cardDesc}>Manage your listed properties</p>
                    </div>

                    <div style={styles.card} onClick={() => navigate("/my-bookings")}>
                        <div style={styles.cardIcon}>📅</div>
                        <h4 style={styles.cardTitle}>My Bookings</h4>
                        <p style={styles.cardDesc}>View and track your property bookings</p>
                    </div>

                    <div style={styles.card} onClick={() => navigate("/property-bookings")}>
                        <div style={styles.cardIcon}>📋</div>
                        <h4 style={styles.cardTitle}>Property Bookings</h4>
                        <p style={styles.cardDesc}>Approve or reject bookings on your properties</p>
                    </div>

                    <div style={styles.card} onClick={() => navigate("/wishlist")}>
                        <div style={styles.cardIcon}>❤️</div>
                        <h4 style={styles.cardTitle}>My Wishlist</h4>
                        <p style={styles.cardDesc}>View your saved properties</p>
                    </div>

                    <div style={styles.card} onClick={() => navigate("/profile")}>
                        <div style={styles.cardIcon}>👤</div>
                        <h4 style={styles.cardTitle}>My Profile</h4>
                        <p style={styles.cardDesc}>Update your name and account details</p>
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
        marginBottom: "32px",
    },
    bannerTitle: { fontSize: "26px", fontWeight: 700, margin: 0 },
    bannerSub: { opacity: 0.85, marginTop: "6px", marginBottom: 0 },
    roleBadge: {
        background: "rgba(255,255,255,0.2)", padding: "8px 20px",
        borderRadius: "20px", fontWeight: 600, fontSize: "14px",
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