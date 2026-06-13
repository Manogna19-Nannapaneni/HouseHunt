import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../../components/Navbar";

const UserDashboard = () => {
    const { userInfo } = useAuth();
    const navigate = useNavigate();

    const cards = [
        { icon: "🏘️", title: "Browse Properties", desc: "Search and explore premium listings", path: "/properties", color: "#1B3A6B" },
        { icon: "➕", title: "Add Property", desc: "List your property for rent or sale", path: "/add-property", color: "#2E7D32" },
        { icon: "🏡", title: "My Properties", desc: "Manage your listed properties", path: "/my-properties", color: "#1B3A6B" },
        { icon: "📅", title: "My Bookings", desc: "Track your appointment bookings", path: "/my-bookings", color: "#C9A84C" },
        { icon: "📋", title: "Property Bookings", desc: "Manage bookings on your properties", path: "/property-bookings", color: "#6A1B9A" },
        { icon: "❤️", title: "My Wishlist", desc: "View your saved properties", path: "/wishlist", color: "#C62828" },
        { icon: "⚙️", title: "My Profile", desc: "Update your personal details", path: "/profile", color: "#1B3A6B" },
    ];

    return (
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />

            {/* Header Banner */}
            <div style={styles.banner}>
                <div style={styles.bannerOverlay} />
                <div style={styles.bannerContent}>
                    <div style={styles.bannerLeft}>
                        <p style={styles.bannerTag}>WELCOME BACK</p>
                        <h2 style={styles.bannerTitle}>{userInfo?.name}</h2>
                        <div style={styles.goldBar} />
                        <p style={styles.bannerSub}>Manage your properties and bookings from your personal dashboard</p>
                    </div>
                    <div style={styles.bannerRight}>
                        <div style={styles.avatarLarge}>
                            {userInfo?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div style={styles.userBadge}>
                            <span style={styles.badgeDot} />
                            Premium Member
                        </div>
                    </div>
                </div>
            </div>

            <div style={styles.container}>
                {/* Quick Stats */}
                <div style={styles.statsRow}>
                    {[
                        { label: "Account Status", value: "Active", color: "#2E7D32" },
                        { label: "Member Since", value: new Date(userInfo?.createdAt || Date.now()).getFullYear() },
                        { label: "Role", value: "Premium User", color: "#C9A84C" },
                    ].map((stat) => (
                        <div key={stat.label} style={styles.statCard}>
                            <div style={{ ...styles.statValue, color: stat.color || "#1B3A6B" }}>{stat.value}</div>
                            <div style={styles.statLabel}>{stat.label}</div>
                        </div>
                    ))}
                </div>

                {/* Action Cards */}
                <div style={styles.sectionHeader}>
                    <p style={styles.sectionTag}>QUICK ACTIONS</p>
                    <h3 style={styles.sectionTitle}>What would you like to do?</h3>
                    <div style={styles.goldDivider} />
                </div>

                <div style={styles.grid}>
                    {cards.map((card) => (
                        <div
                            key={card.title}
                            style={styles.card}
                            onClick={() => navigate(card.path)}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = "translateY(-4px)";
                                e.currentTarget.style.boxShadow = "0 12px 32px rgba(27,58,107,0.15)";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = "translateY(0)";
                                e.currentTarget.style.boxShadow = "0 4px 16px rgba(27,58,107,0.08)";
                            }}
                        >
                            <div style={{ ...styles.cardIconWrap, background: card.color }}>
                                <span style={styles.cardIcon}>{card.icon}</span>
                            </div>
                            <h4 style={styles.cardTitle}>{card.title}</h4>
                            <p style={styles.cardDesc}>{card.desc}</p>
                            <div style={styles.cardArrow}>→</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const styles = {
    banner: {
        position: "relative",
        background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 60%, #2D5AA0 100%)",
        padding: "48px 60px", overflow: "hidden",
    },
    bannerOverlay: {
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at 80% 50%, rgba(201,168,76,0.1) 0%, transparent 60%)",
    },
    bannerContent: {
        display: "flex", justifyContent: "space-between", alignItems: "center",
        maxWidth: "1100px", margin: "0 auto", position: "relative", zIndex: 1,
    },
    bannerLeft: { maxWidth: "500px" },
    bannerTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    bannerTitle: { fontSize: "36px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    goldBar: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", marginBottom: "16px" },
    bannerSub: { color: "rgba(255,255,255,0.7)", fontSize: "15px", lineHeight: 1.6 },
    bannerRight: { display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" },
    avatarLarge: {
        width: "80px", height: "80px", borderRadius: "50%",
        background: "rgba(201,168,76,0.2)", border: "3px solid #C9A84C",
        color: "#C9A84C", fontSize: "32px", fontWeight: 700,
        display: "flex", alignItems: "center", justifyContent: "center",
    },
    userBadge: {
        display: "flex", alignItems: "center", gap: "6px",
        background: "rgba(201,168,76,0.15)", border: "1px solid rgba(201,168,76,0.4)",
        color: "#E8C96A", padding: "6px 14px", borderRadius: "100px",
        fontSize: "12px", fontWeight: 600,
    },
    badgeDot: { width: "6px", height: "6px", borderRadius: "50%", background: "#C9A84C", display: "inline-block" },
    container: { maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" },
    statsRow: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px", marginBottom: "48px" },
    statCard: {
        background: "#fff", borderRadius: "14px", padding: "24px 28px",
        boxShadow: "0 4px 16px rgba(27,58,107,0.08)",
        borderLeft: "4px solid #C9A84C",
    },
    statValue: { fontSize: "22px", fontWeight: 800, color: "#1B3A6B", marginBottom: "4px" },
    statLabel: { fontSize: "13px", color: "#6B6B6B", fontWeight: 500 },
    sectionHeader: { marginBottom: "32px" },
    sectionTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    sectionTitle: { fontSize: "24px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    goldDivider: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "20px" },
    card: {
        background: "#fff", borderRadius: "14px", padding: "28px 24px",
        boxShadow: "0 4px 16px rgba(27,58,107,0.08)", cursor: "pointer",
        transition: "all 0.3s ease", position: "relative",
        border: "1px solid #F0EDE8",
    },
    cardIconWrap: {
        width: "48px", height: "48px", borderRadius: "12px",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: "16px",
    },
    cardIcon: { fontSize: "22px" },
    cardTitle: { fontWeight: 700, fontSize: "16px", color: "#1B3A6B", marginBottom: "6px", fontFamily: "'Playfair Display', serif" },
    cardDesc: { color: "#6B6B6B", fontSize: "13px", lineHeight: 1.5, marginBottom: "16px" },
    cardArrow: { color: "#C9A84C", fontSize: "18px", fontWeight: 700 },
};

export default UserDashboard;