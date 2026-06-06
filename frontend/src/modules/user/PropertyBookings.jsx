import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const PropertyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const navigate = useNavigate();

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const { data } = await API.get("/bookings/property-bookings");
            setBookings(data);
        } catch (err) {
            toast.error("Failed to load bookings");
        } finally {
            setLoading(false);
        }
    };

    const [replyMap, setReplyMap] = useState({});

    const handleStatus = async (id, status) => {
        try {
            await API.put(`/bookings/${id}/status`, {
                status,
                ownerReply: replyMap[id] || "",
            });
            setBookings(bookings.map((b) =>
                b._id === id ? { ...b, bookingStatus: status } : b
            ));
            toast.success(`Booking ${status}!`);
        } catch (err) {
            toast.error("Failed to update booking");
        }
    };

    const filtered = bookings.filter((b) => {
        if (filter === "Pending") return b.bookingStatus === "Pending";
        if (filter === "Approved") return b.bookingStatus === "Approved";
        if (filter === "Rejected") return b.bookingStatus === "Rejected";
        return true;
    });

    const statusStyle = (status) => {
        const map = {
            Pending: { bg: "#fff8e1", color: "#f57c00" },
            Approved: { bg: "#e8f5e9", color: "#2e7d32" },
            Rejected: { bg: "#ffebee", color: "#c62828" },
        };
        return map[status] || map.Pending;
    };

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>
                <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>← Back</button>
                <h2 style={styles.pageTitle}>📋 Bookings on My Properties</h2>

                {/* Filter Tabs */}
                <div style={styles.tabs}>
                    {["all", "Pending", "Approved", "Rejected"].map((tab) => (
                        <button
                            key={tab}
                            style={{ ...styles.tab, ...(filter === tab ? styles.activeTab : {}) }}
                            onClick={() => setFilter(tab)}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            {tab === "Pending" && (
                                <span style={styles.badge}>
                                    {bookings.filter((b) => b.bookingStatus === "Pending").length}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <p style={{ textAlign: "center", color: "#888", marginTop: "40px" }}>Loading...</p>
                ) : filtered.length === 0 ? (
                    <div style={styles.empty}>
                        <div style={{ fontSize: "48px", marginBottom: "16px" }}>📋</div>
                        <p>No bookings found.</p>
                    </div>
                ) : (
                    <div style={styles.list}>
                        {filtered.map((b) => {
                            const s = statusStyle(b.bookingStatus);
                            return (
                                <div key={b._id} style={styles.card}>
                                    <div style={styles.imgWrap}>
                                        {b.propertyId?.images?.length > 0 ? (
                                            <img src={b.propertyId.images[0].imageUrl} alt="property" style={styles.img} />
                                        ) : (
                                            <div style={styles.noImg}>🏠</div>
                                        )}
                                    </div>
                                    <div style={styles.info}>
                                        <h4 style={styles.address}>
                                            {b.propertyId?.propertyAddress || "Property Unavailable"}
                                        </h4>
                                        <p style={styles.detail}>👤 Booked by: <strong>{b.userName}</strong></p>
                                        <p style={styles.detail}>📧 Email: {b.userId?.email}</p>
                                        <p style={styles.detail}>📞 Phone: {b.phone}</p>
                                        <div style={{
                                            background: "#f8f9fa", borderRadius: "8px",
                                            padding: "10px 14px", margin: "8px 0",
                                        }}>
                                            <p style={styles.detail}>📅 Date: <strong>{b.preferredDate}</strong></p>
                                            <p style={styles.detail}>⏰ Time: <strong>{b.preferredTime}</strong></p>
                                            {b.message && <p style={styles.detail}>📝 Message: {b.message}</p>}
                                        </div>
                                        <p style={styles.detail}>🗓 Submitted: {new Date(b.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <div style={styles.actionWrap}>
                                        <span style={{
                                            background: s.bg, color: s.color,
                                            padding: "6px 16px", borderRadius: "20px",
                                            fontWeight: 700, fontSize: "13px", marginBottom: "12px",
                                            display: "inline-block",
                                        }}>
                                            {b.bookingStatus}
                                        </span>
                                        {b.bookingStatus === "Pending" && (
                                            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                                <input
                                                    style={{
                                                        padding: "7px 10px", border: "1px solid #ddd",
                                                        borderRadius: "6px", fontSize: "12px", width: "160px",
                                                    }}
                                                    placeholder="Reply to user..."
                                                    value={replyMap[b._id] || ""}
                                                    onChange={(e) => setReplyMap({ ...replyMap, [b._id]: e.target.value })}
                                                />
                                                <button style={styles.btnApprove} onClick={() => handleStatus(b._id, "Approved")}>
                                                    ✅ Approve
                                                </button>
                                                <button style={styles.btnReject} onClick={() => handleStatus(b._id, "Rejected")}>
                                                    ❌ Reject
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: "900px", margin: "0 auto", padding: "40px 20px" },
    backBtn: {
        background: "none", border: "none", color: "#1a73e8",
        fontWeight: 600, fontSize: "14px", cursor: "pointer", padding: 0, marginBottom: "8px", display: "block",
    },
    pageTitle: { fontSize: "26px", fontWeight: 700, color: "#1a1a1a", marginBottom: "24px" },
    tabs: { display: "flex", gap: "10px", marginBottom: "24px", flexWrap: "wrap" },
    tab: {
        padding: "10px 22px", border: "2px solid #ddd", borderRadius: "8px",
        background: "#fff", color: "#555", fontWeight: 600,
        fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px",
    },
    activeTab: { border: "2px solid #1a73e8", background: "#e8f0fe", color: "#1a73e8" },
    badge: {
        background: "#f57c00", color: "#fff", borderRadius: "20px",
        padding: "2px 8px", fontSize: "12px",
    },
    list: { display: "flex", flexDirection: "column", gap: "16px" },
    card: {
        background: "#fff", borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
        display: "flex", overflow: "hidden", alignItems: "stretch",
    },
    imgWrap: { width: "140px", minHeight: "120px", background: "#f5f5f5", flexShrink: 0 },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "36px" },
    info: { flex: 1, padding: "16px 20px" },
    address: { fontWeight: 700, fontSize: "16px", color: "#1a1a1a", marginBottom: "8px" },
    detail: { color: "#666", fontSize: "13px", marginBottom: "4px" },
    actionWrap: {
        padding: "16px 20px", display: "flex", flexDirection: "column",
        alignItems: "flex-end", justifyContent: "center",
    },
    btnApprove: {
        padding: "8px 16px", background: "#e8f5e9", color: "#2e7d32",
        border: "1px solid #a5d6a7", borderRadius: "8px",
        fontWeight: 600, fontSize: "13px", cursor: "pointer",
    },
    btnReject: {
        padding: "8px 16px", background: "#ffebee", color: "#c62828",
        border: "1px solid #ef9a9a", borderRadius: "8px",
        fontWeight: 600, fontSize: "13px", cursor: "pointer",
    },
    empty: {
        textAlign: "center", padding: "60px", color: "#888",
        background: "#fff", borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    },
};

export default PropertyBookings;