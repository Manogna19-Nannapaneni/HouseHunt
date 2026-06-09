import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [rescheduleId, setRescheduleId] = useState(null);
    const [newDate, setNewDate] = useState("");
    const [newTime, setNewTime] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const { data } = await API.get("/bookings/my-bookings");
            setBookings(data);
        } catch (err) {
            toast.error("Failed to load bookings");
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm("Cancel this booking?")) return;
        try {
            await API.delete(`/bookings/${id}/cancel`);
            setBookings(bookings.filter((b) => b._id !== id));
            toast.success("Booking cancelled!");
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to cancel");
        }
    };

    const handleReschedule = async (id) => {
        if (!newDate || !newTime) {
            toast.error("Please select a new date and time");
            return;
        }
        try {
            const { data } = await API.put(`/bookings/${id}/reschedule`, {
                preferredDate: newDate,
                preferredTime: newTime,
            });
            setBookings(bookings.map((b) => b._id === id ? { ...b, ...data.booking } : b));
            toast.success("Booking rescheduled!");
            setRescheduleId(null);
            setNewDate("");
            setNewTime("");
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to reschedule");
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
                <h2 style={styles.pageTitle}>📅 My Appointment Bookings</h2>

                <div style={styles.tabs}>
                    {["all", "Pending", "Approved", "Rejected"].map((tab) => (
                        <button
                            key={tab}
                            style={{ ...styles.tab, ...(filter === tab ? styles.activeTab : {}) }}
                            onClick={() => setFilter(tab)}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <p style={{ textAlign: "center", color: "#888", marginTop: "40px" }}>Loading...</p>
                ) : filtered.length === 0 ? (
                    <div style={styles.empty}>
                        <div style={{ fontSize: "48px", marginBottom: "16px" }}>📅</div>
                        <p>No appointment bookings yet.</p>
                        <button style={styles.btnBrowse} onClick={() => navigate("/properties")}>
                            Browse Properties
                        </button>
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
                                        <p style={styles.detail}>
                                            🏠 {b.propertyId?.propertyType} &nbsp;|&nbsp;
                                            ₹ {b.propertyId?.propertyAmt?.toLocaleString()}
                                        </p>
                                        <div style={styles.appointmentBox}>
                                            <p style={styles.apptDetail}>📅 Date: <strong>{b.preferredDate}</strong></p>
                                            <p style={styles.apptDetail}>⏰ Time: <strong>{b.preferredTime}</strong></p>
                                            <p style={styles.apptDetail}>📞 Phone: {b.phone}</p>
                                            {b.message && <p style={styles.apptDetail}>📝 Message: {b.message}</p>}
                                        </div>

                                        {b.ownerReply && (
                                            <div style={styles.replyBox}>
                                                <p style={styles.replyText}>💬 Owner Reply: {b.ownerReply}</p>
                                            </div>
                                        )}

                                        {/* Reschedule Form */}
                                        {rescheduleId === b._id && (
                                            <div style={styles.rescheduleBox}>
                                                <p style={{ fontWeight: 700, marginBottom: "10px", color: "#1a1a1a" }}>
                                                    📅 Reschedule Appointment
                                                </p>
                                                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
                                                    <input
                                                        type="date"
                                                        style={styles.rescheduleInput}
                                                        value={newDate}
                                                        min={new Date().toISOString().split("T")[0]}
                                                        onChange={(e) => setNewDate(e.target.value)}
                                                    />
                                                    <select
                                                        style={styles.rescheduleInput}
                                                        value={newTime}
                                                        onChange={(e) => setNewTime(e.target.value)}
                                                    >
                                                        <option value="">Select time slot</option>
                                                        <option value="Morning (9AM - 12PM)">🌅 Morning (9AM - 12PM)</option>
                                                        <option value="Afternoon (12PM - 4PM)">☀️ Afternoon (12PM - 4PM)</option>
                                                        <option value="Evening (4PM - 7PM)">🌆 Evening (4PM - 7PM)</option>
                                                    </select>
                                                </div>
                                                <div style={{ display: "flex", gap: "8px" }}>
                                                    <button style={styles.btnConfirm} onClick={() => handleReschedule(b._id)}>
                                                        Confirm
                                                    </button>
                                                    <button style={styles.btnCancelSmall} onClick={() => setRescheduleId(null)}>
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        <p style={{ color: "#aaa", fontSize: "12px", marginTop: "6px" }}>
                                            Booked on: {new Date(b.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>

                                    <div style={styles.statusWrap}>
                                        <span style={{
                                            background: s.bg, color: s.color,
                                            padding: "6px 16px", borderRadius: "20px",
                                            fontWeight: 700, fontSize: "13px",
                                        }}>
                                            {b.bookingStatus}
                                        </span>

                                        <button
                                            style={styles.btnView}
                                            onClick={() => navigate(`/properties/${b.propertyId?._id}`)}
                                        >
                                            View Property
                                        </button>

                                        {b.bookingStatus === "Pending" && (
                                            <>
                                                <button
                                                    style={styles.btnReschedule}
                                                    onClick={() => {
                                                        setRescheduleId(rescheduleId === b._id ? null : b._id);
                                                        setNewDate("");
                                                        setNewTime("");
                                                    }}
                                                >
                                                    🔄 Reschedule
                                                </button>
                                                <button
                                                    style={styles.btnCancel}
                                                    onClick={() => handleCancel(b._id)}
                                                >
                                                    ✕ Cancel
                                                </button>
                                            </>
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
        background: "#fff", color: "#555", fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
    activeTab: { border: "2px solid #1a73e8", background: "#e8f0fe", color: "#1a73e8" },
    list: { display: "flex", flexDirection: "column", gap: "16px" },
    card: {
        background: "#fff", borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)", display: "flex",
        overflow: "hidden", alignItems: "stretch",
    },
    imgWrap: { width: "140px", minHeight: "140px", background: "#f5f5f5", flexShrink: 0 },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "36px" },
    info: { flex: 1, padding: "16px 20px" },
    address: { fontWeight: 700, fontSize: "16px", color: "#1a1a1a", marginBottom: "6px" },
    detail: { color: "#666", fontSize: "13px", marginBottom: "10px" },
    appointmentBox: {
        background: "#f8f9fa", borderRadius: "8px", padding: "12px 14px", marginBottom: "10px",
    },
    apptDetail: { color: "#444", fontSize: "13px", marginBottom: "4px" },
    replyBox: {
        background: "#e8f5e9", borderRadius: "8px", padding: "10px 14px", marginBottom: "8px",
    },
    replyText: { color: "#2e7d32", fontSize: "13px", fontWeight: 600, margin: 0 },
    rescheduleBox: {
        background: "#e8f0fe", borderRadius: "8px", padding: "14px",
        marginBottom: "10px",
    },
    rescheduleInput: {
        padding: "8px 12px", border: "1px solid #ddd",
        borderRadius: "8px", fontSize: "13px", outline: "none",
    },
    btnConfirm: {
        padding: "7px 16px", background: "#1a73e8", color: "#fff",
        border: "none", borderRadius: "6px", fontWeight: 600, fontSize: "13px", cursor: "pointer",
    },
    btnCancelSmall: {
        padding: "7px 16px", background: "#f5f5f5", color: "#555",
        border: "none", borderRadius: "6px", fontWeight: 600, fontSize: "13px", cursor: "pointer",
    },
    statusWrap: {
        padding: "16px 20px", display: "flex", flexDirection: "column",
        alignItems: "flex-end", justifyContent: "center", gap: "10px",
    },
    btnView: {
        padding: "8px 16px", background: "#e8f0fe", color: "#1a73e8",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap",
    },
    btnReschedule: {
        padding: "8px 16px", background: "#fff8e1", color: "#f57c00",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap",
    },
    btnCancel: {
        padding: "8px 16px", background: "#ffebee", color: "#c62828",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap",
    },
    empty: {
        textAlign: "center", padding: "60px", color: "#888",
        background: "#fff", borderRadius: "12px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    },
    btnBrowse: {
        marginTop: "12px", padding: "10px 24px", background: "#1a73e8",
        color: "#fff", border: "none", borderRadius: "8px",
        fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
};

export default MyBookings;