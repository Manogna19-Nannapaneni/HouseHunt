import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const PropertyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [replyMap, setReplyMap] = useState({});
    const navigate = useNavigate();

    useEffect(() => { fetchBookings(); }, []);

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

    const handleStatus = async (id, status) => {
        try {
            await API.put(`/bookings/${id}/status`, { status, ownerReply: replyMap[id] || "" });
            setBookings(bookings.map((b) => b._id === id ? { ...b, bookingStatus: status } : b));
            toast.success(`Booking ${status}!`);
        } catch (err) {
            toast.error("Failed to update booking");
        }
    };

    const filtered = bookings.filter((b) => filter === "all" ? true : b.bookingStatus === filter);

    const statusStyle = (status) => ({
        Pending: { bg: "rgba(201,168,76,0.1)", color: "#C9A84C" },
        Approved: { bg: "#E8F5E9", color: "#2E7D32" },
        Rejected: { bg: "#FFEBEE", color: "#C62828" },
    }[status] || { bg: "#F8F6F2", color: "#8A8A8A" });

    return (
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />

            <div style={styles.banner}>
                <div style={styles.bannerInner}>
                    <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>← Dashboard</button>
                    <p style={styles.bannerTag}>MANAGE APPOINTMENTS</p>
                    <h2 style={styles.bannerTitle}>Property Bookings</h2>
                    <div style={styles.goldBar} />
                </div>
            </div>

            <div style={styles.container}>
                <div style={styles.tabs}>
                    {["all", "Pending", "Approved", "Rejected"].map((tab) => (
                        <button
                            key={tab}
                            style={{ ...styles.tab, ...(filter === tab ? styles.activeTab : {}) }}
                            onClick={() => setFilter(tab)}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            {tab === "Pending" && (
                                <span style={styles.pendingCount}>
                                    {bookings.filter((b) => b.bookingStatus === "Pending").length}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <p style={{ color: "#8A8A8A", textAlign: "center", marginTop: "40px" }}>Loading...</p>
                ) : filtered.length === 0 ? (
                    <div style={styles.empty}>
                        <div style={{ fontSize: "48px", marginBottom: "16px" }}>📋</div>
                        <h3 style={styles.emptyTitle}>No Bookings Found</h3>
                        <p style={styles.emptyDesc}>Bookings for your properties will appear here.</p>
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
                                        <h4 style={styles.address}>{b.propertyId?.propertyAddress || "Property Unavailable"}</h4>
                                        <div style={styles.apptBox}>
                                            <div style={styles.apptRow}><span style={styles.apptLabel}>👤 Guest</span><span style={styles.apptValue}>{b.userName}</span></div>
                                            <div style={styles.apptRow}><span style={styles.apptLabel}>📧 Email</span><span style={styles.apptValue}>{b.userId?.email}</span></div>
                                            <div style={styles.apptRow}><span style={styles.apptLabel}>📞 Phone</span><span style={styles.apptValue}>{b.phone}</span></div>
                                            <div style={styles.apptRow}><span style={styles.apptLabel}>📅 Date</span><span style={styles.apptValue}>{b.preferredDate || "N/A"}</span></div>
                                            <div style={styles.apptRow}><span style={styles.apptLabel}>⏰ Time</span><span style={styles.apptValue}>{b.preferredTime || "N/A"}</span></div>
                                            {b.message && <div style={styles.apptRow}><span style={styles.apptLabel}>📝 Note</span><span style={styles.apptValue}>{b.message}</span></div>}
                                        </div>
                                        <p style={styles.dateLabel}>Submitted: {new Date(b.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <div style={styles.actionWrap}>
                                        <span style={{ ...styles.statusBadge, background: s.bg, color: s.color }}>{b.bookingStatus}</span>
                                        {b.bookingStatus === "Pending" && (
                                            <div style={styles.actionBtns}>
                                                <input
                                                    style={styles.replyInput}
                                                    placeholder="Reply to guest..."
                                                    value={replyMap[b._id] || ""}
                                                    onChange={(e) => setReplyMap({ ...replyMap, [b._id]: e.target.value })}
                                                />
                                                <button style={styles.btnApprove} onClick={() => handleStatus(b._id, "Approved")}>✅ Approve</button>
                                                <button style={styles.btnReject} onClick={() => handleStatus(b._id, "Rejected")}>❌ Reject</button>
                                            </div>
                                        )}
                                        {b.bookingStatus !== "Pending" && b.ownerReply && (
                                            <p style={styles.replyShown}>Your reply: {b.ownerReply}</p>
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
    banner: { background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)", padding: "40px 60px" },
    bannerInner: { maxWidth: "1100px", margin: "0 auto" },
    backBtn: { background: "none", border: "none", color: "rgba(255,255,255,0.6)", fontSize: "14px", cursor: "pointer", padding: 0, marginBottom: "12px", display: "block" },
    bannerTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    bannerTitle: { fontSize: "28px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    goldBar: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)" },
    container: { maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" },
    tabs: { display: "flex", gap: "10px", marginBottom: "28px", flexWrap: "wrap" },
    tab: { padding: "10px 22px", border: "2px solid #E8E4DD", borderRadius: "100px", background: "#fff", color: "#6B6B6B", fontWeight: 600, fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" },
    activeTab: { border: "2px solid #1B3A6B", background: "#1B3A6B", color: "#fff" },
    pendingCount: { background: "#C9A84C", color: "#fff", borderRadius: "100px", padding: "2px 8px", fontSize: "12px", fontWeight: 700 },
    list: { display: "flex", flexDirection: "column", gap: "20px" },
    card: { background: "#fff", borderRadius: "14px", boxShadow: "0 4px 16px rgba(27,58,107,0.08)", display: "flex", overflow: "hidden", border: "1px solid #F0EDE8" },
    imgWrap: { width: "160px", minHeight: "140px", background: "#F0EDE8", flexShrink: 0 },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "36px" },
    info: { flex: 1, padding: "20px 24px" },
    address: { fontWeight: 700, fontSize: "16px", color: "#1B3A6B", marginBottom: "12px", fontFamily: "'Playfair Display', serif" },
    apptBox: { background: "#F8F6F2", borderRadius: "10px", padding: "12px 16px", marginBottom: "10px" },
    apptRow: { display: "flex", gap: "12px", marginBottom: "6px", alignItems: "center" },
    apptLabel: { color: "#8A8A8A", fontSize: "13px", minWidth: "80px" },
    apptValue: { color: "#1B3A6B", fontSize: "13px", fontWeight: 600 },
    dateLabel: { color: "#C9A84C", fontSize: "12px" },
    actionWrap: { padding: "20px 24px", display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "center", gap: "10px", minWidth: "200px" },
    statusBadge: { padding: "6px 16px", borderRadius: "100px", fontWeight: 700, fontSize: "13px" },
    actionBtns: { display: "flex", flexDirection: "column", gap: "8px", width: "100%" },
    replyInput: { padding: "8px 12px", border: "2px solid #E8E4DD", borderRadius: "8px", fontSize: "13px", outline: "none", width: "100%", boxSizing: "border-box" },
    btnApprove: { padding: "9px 16px", background: "#E8F5E9", color: "#2E7D32", border: "1px solid #A5D6A7", borderRadius: "8px", fontWeight: 700, fontSize: "13px", cursor: "pointer" },
    btnReject: { padding: "9px 16px", background: "#FFEBEE", color: "#C62828", border: "1px solid #EF9A9A", borderRadius: "8px", fontWeight: 700, fontSize: "13px", cursor: "pointer" },
    replyShown: { color: "#8A8A8A", fontSize: "12px", fontStyle: "italic" },
    empty: { textAlign: "center", padding: "80px 40px", background: "#fff", borderRadius: "16px", boxShadow: "0 4px 16px rgba(27,58,107,0.06)" },
    emptyTitle: { fontSize: "22px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif", marginBottom: "10px" },
    emptyDesc: { color: "#8A8A8A", fontSize: "15px" },
};

export default PropertyBookings;