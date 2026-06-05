import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ users: 0, properties: 0, bookings: 0, pending: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [usersRes, propsRes, bookingsRes] = await Promise.all([
                    API.get("/admin/users"),
                    API.get("/admin/properties"),
                    API.get("/admin/bookings"),
                ]);
                const pending = propsRes.data.filter((p) => p.status === "pending").length;
                setStats({
                    users: usersRes.data.length,
                    properties: propsRes.data.length,
                    bookings: bookingsRes.data.length,
                    pending,
                });
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const cards = [
        { icon: "👥", label: "Total Users", value: stats.users, color: "#1a73e8", path: "/admin/users" },
        { icon: "🏠", label: "Total Properties", value: stats.properties, color: "#2e7d32", path: "/admin/properties" },
        { icon: "⏳", label: "Pending Review", value: stats.pending, color: "#f57c00", path: "/admin/properties" },
        { icon: "📅", label: "Total Bookings", value: stats.bookings, color: "#6a1b9a", path: "/admin/bookings" },
    ];

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>

                <div style={styles.banner}>
                    <div>
                        <h2 style={styles.bannerTitle}>Admin Dashboard 🛠️</h2>
                        <p style={styles.bannerSub}>Manage users, properties and bookings</p>
                    </div>
                    <div style={styles.adminBadge}>Admin</div>
                </div>

                {/* Pending Alert */}
                {stats.pending > 0 && (
                    <div style={styles.alertBox} onClick={() => navigate("/admin/properties")}>
                        <span style={styles.alertIcon}>🔔</span>
                        <span style={styles.alertText}>
                            <strong>{stats.pending} propert{stats.pending > 1 ? "ies" : "y"}</strong> waiting for your review!
                        </span>
                        <span style={styles.alertBtn}>Review Now →</span>
                    </div>
                )}

                <h3 style={styles.sectionTitle}>Overview</h3>
                {loading ? (
                    <p style={{ color: "#888" }}>Loading stats...</p>
                ) : (
                    <div style={styles.grid}>
                        {cards.map((card) => (
                            <div key={card.label} style={styles.card} onClick={() => navigate(card.path)}>
                                <div style={styles.cardIcon}>{card.icon}</div>
                                <div style={{ ...styles.cardValue, color: card.color }}>{card.value}</div>
                                <div style={styles.cardLabel}>{card.label}</div>
                            </div>
                        ))}
                    </div>
                )}

                <h3 style={styles.sectionTitle}>Manage</h3>
                <div style={styles.manageGrid}>
                    <div style={styles.manageCard} onClick={() => navigate("/admin/users")}>
                        <div style={styles.manageIcon}>👥</div>
                        <div>
                            <h4 style={styles.manageTitle}>Users</h4>
                            <p style={styles.manageDesc}>View and manage all registered users</p>
                        </div>
                        <span style={styles.arrow}>→</span>
                    </div>

                    <div style={styles.manageCard} onClick={() => navigate("/admin/properties")}>
                        <div style={styles.manageIcon}>🏠</div>
                        <div style={{ flex: 1 }}>
                            <h4 style={styles.manageTitle}>Properties</h4>
                            <p style={styles.manageDesc}>Verify and approve or reject property listings</p>
                        </div>
                        {stats.pending > 0 && (
                            <span style={styles.pendingBadge}>{stats.pending} pending</span>
                        )}
                        <span style={styles.arrow}>→</span>
                    </div>

                    <div style={styles.manageCard} onClick={() => navigate("/admin/bookings")}>
                        <div style={styles.manageIcon}>📅</div>
                        <div>
                            <h4 style={styles.manageTitle}>Bookings</h4>
                            <p style={styles.manageDesc}>View all property booking requests and their statuses</p>
                        </div>
                        <span style={styles.arrow}>→</span>
                    </div>
                </div>

            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: "1000px", margin: "0 auto", padding: "40px 20px" },
    banner: {
        background: "linear-gradient(135deg, #1a1a2e, #16213e)",
        color: "#fff", borderRadius: "14px", padding: "32px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: "32px",
    },
    bannerTitle: { fontSize: "26px", fontWeight: 700, margin: 0 },
    bannerSub: { opacity: 0.8, marginTop: "6px", marginBottom: 0 },
    adminBadge: {
        background: "#1a73e8", padding: "8px 20px",
        borderRadius: "20px", fontWeight: 600, fontSize: "14px",
    },
    alertBox: {
        background: "#fff8e1", border: "1px solid #ffe082",
        borderRadius: "10px", padding: "14px 20px",
        display: "flex", alignItems: "center", gap: "12px",
        marginBottom: "28px", cursor: "pointer",
    },
    alertIcon: { fontSize: "22px" },
    alertText: { flex: 1, color: "#f57c00", fontSize: "15px" },
    alertBtn: {
        color: "#1a73e8", fontWeight: 700, fontSize: "14px",
        whiteSpace: "nowrap",
    },
    sectionTitle: { fontSize: "20px", fontWeight: 700, color: "#1a1a1a", marginBottom: "16px" },
    grid: {
        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: "20px", marginBottom: "36px",
    },
    card: {
        background: "#fff", borderRadius: "12px", padding: "28px 20px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)", cursor: "pointer",
        textAlign: "center",
    },
    cardIcon: { fontSize: "36px", marginBottom: "12px" },
    cardValue: { fontSize: "36px", fontWeight: 800, marginBottom: "6px" },
    cardLabel: { color: "#666", fontSize: "14px", fontWeight: 500 },
    manageGrid: { display: "flex", flexDirection: "column", gap: "16px" },
    manageCard: {
        background: "#fff", borderRadius: "12px", padding: "24px 28px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)", cursor: "pointer",
        display: "flex", alignItems: "center", gap: "20px",
    },
    manageIcon: { fontSize: "36px", minWidth: "48px", textAlign: "center" },
    manageTitle: { fontWeight: 700, fontSize: "16px", marginBottom: "4px", color: "#1a1a1a" },
    manageDesc: { color: "#666", fontSize: "14px", margin: 0 },
    pendingBadge: {
        background: "#fff8e1", color: "#f57c00",
        padding: "4px 12px", borderRadius: "20px",
        fontSize: "13px", fontWeight: 700, whiteSpace: "nowrap",
    },
    arrow: { marginLeft: "auto", fontSize: "22px", color: "#1a73e8", fontWeight: 700 },
};

export default AdminDashboard;