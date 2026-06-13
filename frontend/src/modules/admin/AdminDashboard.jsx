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
        { icon: "👥", label: "Total Users", value: stats.users, color: "#1B3A6B", path: "/admin/users" },
        { icon: "🏠", label: "Total Properties", value: stats.properties, color: "#2E7D32", path: "/admin/properties" },
        { icon: "⏳", label: "Pending Review", value: stats.pending, color: "#C9A84C", path: "/admin/properties" },
        { icon: "📅", label: "Total Bookings", value: stats.bookings, color: "#6A1B9A", path: "/admin/bookings" },
    ];

    return (
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />

            {/* Banner */}
            <div style={styles.banner}>
                <div style={styles.bannerOverlay} />
                <div style={styles.bannerInner}>
                    <div>
                        <p style={styles.bannerTag}>CONTROL CENTER</p>
                        <h2 style={styles.bannerTitle}>Admin Dashboard</h2>
                        <div style={styles.goldBar} />
                        <p style={styles.bannerSub}>Manage users, properties and bookings</p>
                    </div>
                    <div style={styles.adminBadge}>ADMINISTRATOR</div>
                </div>
            </div>

            <div style={styles.container}>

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

                {/* Stats */}
                <p style={styles.sectionTag}>OVERVIEW</p>
                <h3 style={styles.sectionTitle}>Platform Statistics</h3>
                <div style={styles.goldDivider} />

                {loading ? (
                    <p style={{ color: "#8A8A8A" }}>Loading stats...</p>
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

                {/* Manage */}
                <p style={styles.sectionTag}>MANAGE</p>
                <h3 style={styles.sectionTitle}>Platform Controls</h3>
                <div style={styles.goldDivider} />

                <div style={styles.manageGrid}>
                    <div
                        style={styles.manageCard}
                        onClick={() => navigate("/admin/users")}
                        onMouseEnter={(e) => e.currentTarget.style.borderColor = "#C9A84C"}
                        onMouseLeave={(e) => e.currentTarget.style.borderColor = "#F0EDE8"}
                    >
                        <div style={styles.manageIcon}>👥</div>
                        <div style={{ flex: 1 }}>
                            <h4 style={styles.manageTitle}>Users</h4>
                            <p style={styles.manageDesc}>View and manage all registered users</p>
                        </div>
                        <span style={styles.arrow}>→</span>
                    </div>

                    <div
                        style={styles.manageCard}
                        onClick={() => navigate("/admin/properties")}
                        onMouseEnter={(e) => e.currentTarget.style.borderColor = "#C9A84C"}
                        onMouseLeave={(e) => e.currentTarget.style.borderColor = "#F0EDE8"}
                    >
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

                    <div
                        style={styles.manageCard}
                        onClick={() => navigate("/admin/bookings")}
                        onMouseEnter={(e) => e.currentTarget.style.borderColor = "#C9A84C"}
                        onMouseLeave={(e) => e.currentTarget.style.borderColor = "#F0EDE8"}
                    >
                        <div style={styles.manageIcon}>📅</div>
                        <div style={{ flex: 1 }}>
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
    banner: {
        background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)",
        padding: "48px 60px", position: "relative", overflow: "hidden",
    },
    bannerOverlay: {
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at 80% 50%, rgba(201,168,76,0.1) 0%, transparent 60%)",
    },
    bannerInner: {
        maxWidth: "1100px", margin: "0 auto",
        position: "relative", zIndex: 1,
        display: "flex", justifyContent: "space-between", alignItems: "center",
    },
    bannerTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    bannerTitle: { fontSize: "32px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    goldBar: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", marginBottom: "12px" },
    bannerSub: { color: "rgba(255,255,255,0.7)", fontSize: "15px" },
    adminBadge: {
        background: "rgba(201,168,76,0.15)", border: "1px solid rgba(201,168,76,0.4)",
        color: "#E8C96A", padding: "10px 24px",
        borderRadius: "100px", fontWeight: 700, fontSize: "13px", letterSpacing: "2px",
    },
    container: { maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" },
    alertBox: {
        background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.3)",
        borderLeft: "4px solid #C9A84C", borderRadius: "12px", padding: "16px 24px",
        display: "flex", alignItems: "center", gap: "12px",
        marginBottom: "36px", cursor: "pointer",
    },
    alertIcon: { fontSize: "22px" },
    alertText: { flex: 1, color: "#C9A84C", fontSize: "14px", fontWeight: 500 },
    alertBtn: { color: "#1B3A6B", fontWeight: 700, fontSize: "14px", whiteSpace: "nowrap" },
    sectionTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    sectionTitle: { fontSize: "22px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    goldDivider: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", marginBottom: "28px" },
    grid: {
        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
        gap: "20px", marginBottom: "48px",
    },
    card: {
        background: "#fff", borderRadius: "14px", padding: "28px 24px",
        boxShadow: "0 4px 16px rgba(27,58,107,0.08)", cursor: "pointer",
        textAlign: "center", border: "1px solid #F0EDE8",
        borderTop: "3px solid #C9A84C",
    },
    cardIcon: { fontSize: "36px", marginBottom: "12px" },
    cardValue: { fontSize: "36px", fontWeight: 800, marginBottom: "6px", fontFamily: "'Playfair Display', serif" },
    cardLabel: { color: "#8A8A8A", fontSize: "13px", fontWeight: 500 },
    manageGrid: { display: "flex", flexDirection: "column", gap: "14px" },
    manageCard: {
        background: "#fff", borderRadius: "14px", padding: "22px 28px",
        boxShadow: "0 4px 16px rgba(27,58,107,0.08)", cursor: "pointer",
        display: "flex", alignItems: "center", gap: "20px",
        border: "2px solid #F0EDE8", transition: "border-color 0.2s",
    },
    manageIcon: { fontSize: "32px", minWidth: "44px", textAlign: "center" },
    manageTitle: { fontWeight: 700, fontSize: "16px", marginBottom: "4px", color: "#1B3A6B", fontFamily: "'Playfair Display', serif" },
    manageDesc: { color: "#8A8A8A", fontSize: "13px", margin: 0 },
    pendingBadge: {
        background: "rgba(201,168,76,0.15)", color: "#C9A84C",
        padding: "4px 12px", borderRadius: "100px",
        fontSize: "12px", fontWeight: 700, whiteSpace: "nowrap",
        border: "1px solid rgba(201,168,76,0.3)",
    },
    arrow: { marginLeft: "auto", fontSize: "20px", color: "#C9A84C", fontWeight: 700 },
};

export default AdminDashboard;