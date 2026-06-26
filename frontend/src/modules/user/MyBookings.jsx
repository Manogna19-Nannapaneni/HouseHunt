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
        fetchBookings();
    }, []);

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
        if (!newDate || !newTime) { toast.error("Please select a new date and time"); return; }
        try {
            const { data } = await API.put(`/bookings/${id}/reschedule`, { preferredDate: newDate, preferredTime: newTime });
            setBookings(bookings.map((b) => b._id === id ? { ...b, ...data.booking } : b));
            toast.success("Booking rescheduled!");
            setRescheduleId(null); setNewDate(""); setNewTime("");
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to reschedule");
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
                    <p style={styles.bannerTag}>MY APPOINTMENTS</p>
                    <h2 style={styles.bannerTitle}>My Bookings</h2>
                    <div style={styles.goldBar} />
                </div>
            </div>

            <div style={styles.container}>
                {/* Filter Tabs */}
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
                    <p style={{ color: "#8A8A8A", textAlign: "center", marginTop: "40px" }}>Loading bookings...</p>
                ) : filtered.length === 0 ? (
                    <div style={styles.empty}>
                        <div style={{ fontSize: "48px", marginBottom: "16px" }}>📅</div>
                        <h3 style={styles.emptyTitle}>No Bookings Found</h3>
                        <p style={styles.emptyDesc}>Browse properties and book a visit appointment.</p>
                        <button style={styles.btnBrowse} onClick={() => navigate("/properties")}>Browse Properties</button>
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
                                        <p style={styles.propDetail}>🏠 {b.propertyId?.propertyType} &nbsp;|&nbsp; ₹ {b.propertyId?.propertyAmt?.toLocaleString()}</p>
                                        <div style={styles.apptBox}>
                                            <div style={styles.apptRow}>
                                                <span style={styles.apptLabel}>📅 Date</span>
                                                <span style={styles.apptValue}>{b.preferredDate || "N/A"}</span>
                                            </div>
                                            <div style={styles.apptRow}>
                                                <span style={styles.apptLabel}>⏰ Time</span>
                                                <span style={styles.apptValue}>{b.preferredTime || "N/A"}</span>
                                            </div>
                                            <div style={styles.apptRow}>
                                                <span style={styles.apptLabel}>📞 Phone</span>
                                                <span style={styles.apptValue}>{b.phone}</span>
                                            </div>
                                            {b.message && (
                                                <div style={styles.apptRow}>
                                                    <span style={styles.apptLabel}>📝 Note</span>
                                                    <span style={styles.apptValue}>{b.message}</span>
                                                </div>
                                            )}
                                        </div>
                                        {b.ownerReply && (
                                            <div style={styles.replyBox}>
                                                <span style={styles.replyLabel}>Owner Reply:</span> {b.ownerReply}
                                            </div>
                                        )}
                                        {rescheduleId === b._id && (
                                            <div style={styles.rescheduleBox}>
                                                <p style={styles.rescheduleTitle}>Reschedule Appointment</p>
                                                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
                                                    <input type="date" style={styles.rescheduleInput} value={newDate} min={new Date().toISOString().split("T")[0]} onChange={(e) => setNewDate(e.target.value)} />
                                                    <select style={styles.rescheduleInput} value={newTime} onChange={(e) => setNewTime(e.target.value)}>
                                                        <option value="">Select time slot</option>
                                                        <option value="9:00 AM - 11:00 AM">9:00 AM - 11:00 AM</option>
                                                        <option value="11:00 AM - 1:00 PM">11:00 AM - 1:00 PM</option>
                                                        <option value="1:00 PM - 3:00 PM">1:00 PM - 3:00 PM</option>
                                                        <option value="3:00 PM - 5:00 PM">3:00 PM - 5:00 PM</option>
                                                        <option value="5:00 PM - 6:00 PM">5:00 PM - 6:00 PM</option>
                                                    </select>
                                                </div>
                                                <div style={{ display: "flex", gap: "8px" }}>
                                                    <button style={styles.btnConfirm} onClick={() => handleReschedule(b._id)}>Confirm</button>
                                                    <button style={styles.btnCancelSmall} onClick={() => setRescheduleId(null)}>Cancel</button>
                                                </div>
                                            </div>
                                        )}
                                        <p style={styles.dateLabel}>Booked on: {new Date(b.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <div style={styles.statusWrap}>
                                        <span style={{ ...styles.statusBadge, background: s.bg, color: s.color }}>{b.bookingStatus}</span>
                                        <button style={styles.btnView} onClick={() => navigate(`/properties/${b.propertyId?._id}`)}>View Property</button>
                                        {b.bookingStatus === "Pending" && (
                                            <>
                                                <button style={styles.btnReschedule} onClick={() => { setRescheduleId(rescheduleId === b._id ? null : b._id); setNewDate(""); setNewTime(""); }}>🔄 Reschedule</button>
                                                <button style={styles.btnCancel} onClick={() => handleCancel(b._id)}>✕ Cancel</button>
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
    banner: { background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)", padding: "40px 60px" },
    bannerInner: { maxWidth: "1000px", margin: "0 auto" },
    backBtn: { background: "none", border: "none", color: "rgba(255,255,255,0.6)", fontSize: "14px", cursor: "pointer", padding: 0, marginBottom: "12px", display: "block" },
    bannerTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    bannerTitle: { fontSize: "28px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    goldBar: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)" },
    container: { maxWidth: "1000px", margin: "0 auto", padding: "40px 20px" },
    tabs: { display: "flex", gap: "10px", marginBottom: "28px", flexWrap: "wrap" },
    tab: { padding: "10px 22px", border: "2px solid #E8E4DD", borderRadius: "100px", background: "#fff", color: "#6B6B6B", fontWeight: 600, fontSize: "14px", cursor: "pointer" },
    activeTab: { border: "2px solid #1B3A6B", background: "#1B3A6B", color: "#fff" },
    list: { display: "flex", flexDirection: "column", gap: "20px" },
    card: { background: "#fff", borderRadius: "14px", boxShadow: "0 4px 16px rgba(27,58,107,0.08)", display: "flex", overflow: "hidden", border: "1px solid #F0EDE8" },
    imgWrap: { width: "160px", minHeight: "140px", background: "#F0EDE8", flexShrink: 0 },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "36px" },
    info: { flex: 1, padding: "20px 24px" },
    address: { fontWeight: 700, fontSize: "16px", color: "#1B3A6B", marginBottom: "6px", fontFamily: "'Playfair Display', serif" },
    propDetail: { color: "#8A8A8A", fontSize: "13px", marginBottom: "14px" },
    apptBox: { background: "#F8F6F2", borderRadius: "10px", padding: "12px 16px", marginBottom: "12px" },
    apptRow: { display: "flex", gap: "12px", marginBottom: "6px", alignItems: "center" },
    apptLabel: { color: "#8A8A8A", fontSize: "13px", minWidth: "80px" },
    apptValue: { color: "#1B3A6B", fontSize: "13px", fontWeight: 600 },
    replyBox: { background: "#E8F5E9", borderRadius: "8px", padding: "10px 14px", marginBottom: "10px", color: "#2E7D32", fontSize: "13px" },
    replyLabel: { fontWeight: 700 },
    rescheduleBox: { background: "#EEF2FF", borderRadius: "10px", padding: "14px", marginBottom: "10px" },
    rescheduleTitle: { fontWeight: 700, fontSize: "14px", color: "#1B3A6B", marginBottom: "10px" },
    rescheduleInput: { padding: "8px 12px", border: "2px solid #E8E4DD", borderRadius: "8px", fontSize: "13px", outline: "none" },
    btnConfirm: { padding: "8px 16px", background: "linear-gradient(135deg, #C9A84C, #E8C96A)", color: "#1B3A6B", border: "none", borderRadius: "6px", fontWeight: 700, fontSize: "13px", cursor: "pointer" },
    btnCancelSmall: { padding: "8px 16px", background: "#F8F6F2", color: "#6B6B6B", border: "none", borderRadius: "6px", fontWeight: 600, fontSize: "13px", cursor: "pointer" },
    dateLabel: { color: "#C9A84C", fontSize: "12px", marginTop: "8px" },
    statusWrap: { padding: "20px 24px", display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "center", gap: "10px", minWidth: "160px" },
    statusBadge: { padding: "6px 16px", borderRadius: "100px", fontWeight: 700, fontSize: "13px" },
    btnView: { padding: "9px 16px", background: "#EEF2FF", color: "#1B3A6B", border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap" },
    btnReschedule: { padding: "9px 16px", background: "rgba(201,168,76,0.1)", color: "#C9A84C", border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap" },
    btnCancel: { padding: "9px 16px", background: "#FFEBEE", color: "#C62828", border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap" },
    empty: { textAlign: "center", padding: "80px 40px", background: "#fff", borderRadius: "16px", boxShadow: "0 4px 16px rgba(27,58,107,0.06)" },
    emptyTitle: { fontSize: "22px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif", marginBottom: "10px" },
    emptyDesc: { color: "#8A8A8A", fontSize: "15px", marginBottom: "28px" },
    btnBrowse: { padding: "12px 28px", background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)", color: "#fff", border: "none", borderRadius: "10px", fontWeight: 700, fontSize: "14px", cursor: "pointer" },
};

export default MyBookings;