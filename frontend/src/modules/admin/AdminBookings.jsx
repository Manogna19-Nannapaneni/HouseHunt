import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const AdminBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    useEffect(() => { fetchBookings(); }, []);

    const fetchBookings = async () => {
        try {
            const { data } = await API.get("/admin/bookings");
            setBookings(data);
        } catch (err) {
            toast.error("Failed to load bookings");
        } finally {
            setLoading(false);
        }
    };

    const filtered = bookings.filter((b) => {
        const matchesStatus = filter === "all" ? true : b.bookingStatus === filter;
        const bookingDate = new Date(b.createdAt);
        const matchesFrom = fromDate ? bookingDate >= new Date(fromDate) : true;
        const matchesTo = toDate ? bookingDate <= new Date(toDate + "T23:59:59") : true;
        return matchesStatus && matchesFrom && matchesTo;
    });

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
                    <p style={styles.bannerTag}>ALL APPOINTMENTS</p>
                    <h2 style={styles.bannerTitle}>Bookings Management</h2>
                    <div style={styles.goldBar} />
                </div>
            </div>

            <div style={styles.container}>
                {/* Date Filters */}
                <div style={styles.filterRow}>
                    <div style={styles.dateField}>
                        <label style={styles.dateLabel}>FROM DATE</label>
                        <input type="date" style={styles.dateInput} value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                    </div>
                    <div style={styles.dateField}>
                        <label style={styles.dateLabel}>TO DATE</label>
                        <input type="date" style={styles.dateInput} value={toDate} onChange={(e) => setToDate(e.target.value)} />
                    </div>
                    {(fromDate || toDate) && (
                        <button style={styles.clearBtn} onClick={() => { setFromDate(""); setToDate(""); }}>
                            Clear Dates
                        </button>
                    )}
                </div>

                {/* Status Tabs */}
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
                    <div style={styles.empty}>No bookings found</div>
                ) : (
                    <div style={styles.tableWrap}>
                        <table style={styles.table}>
                            <thead>
                                <tr style={styles.thead}>
                                    <th style={styles.th}>#</th>
                                    <th style={styles.th}>Guest</th>
                                    <th style={styles.th}>Phone</th>
                                    <th style={styles.th}>Property</th>
                                    <th style={styles.th}>Appointment</th>
                                    <th style={styles.th}>Status</th>
                                    <th style={styles.th}>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((booking, index) => {
                                    const s = statusStyle(booking.bookingStatus);
                                    return (
                                        <tr key={booking._id} style={index % 2 === 0 ? styles.trEven : styles.trOdd}>
                                            <td style={styles.td}>{index + 1}</td>
                                            <td style={styles.td}>
                                                <div style={{ fontWeight: 600, color: "#1B3A6B" }}>{booking.userName}</div>
                                                <div style={{ fontSize: "12px", color: "#8A8A8A" }}>{booking.userId?.email}</div>
                                            </td>
                                            <td style={styles.td}>{booking.phone}</td>
                                            <td style={styles.td}>
                                                <div style={{ fontWeight: 500, color: "#2C2C2C", fontSize: "13px" }}>{booking.propertyId?.propertyAddress || "N/A"}</div>
                                                <span style={styles.typeBadge}>{booking.propertyId?.propertyType || "N/A"}</span>
                                            </td>
                                            <td style={styles.td}>
                                                <div style={{ fontSize: "13px", color: "#1B3A6B", fontWeight: 600 }}>{booking.preferredDate || "N/A"}</div>
                                                <div style={{ fontSize: "12px", color: "#8A8A8A" }}>{booking.preferredTime || "N/A"}</div>
                                            </td>
                                            <td style={styles.td}>
                                                <span style={{ ...styles.statusBadge, background: s.bg, color: s.color }}>{booking.bookingStatus}</span>
                                            </td>
                                            <td style={styles.td}>{new Date(booking.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    banner: { background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)", padding: "40px 60px" },
    bannerInner: { maxWidth: "1100px", margin: "0 auto" },
    bannerTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    bannerTitle: { fontSize: "28px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    goldBar: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)" },
    container: { maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" },
    filterRow: { display: "flex", gap: "16px", alignItems: "flex-end", marginBottom: "20px", flexWrap: "wrap" },
    dateField: { display: "flex", flexDirection: "column", gap: "6px" },
    dateLabel: { fontSize: "11px", fontWeight: 700, color: "#1B3A6B", letterSpacing: "1px" },
    dateInput: { padding: "11px 14px", border: "2px solid #E8E4DD", borderRadius: "10px", fontSize: "14px", outline: "none", background: "#fff" },
    clearBtn: { padding: "11px 20px", background: "#FFEBEE", color: "#C62828", border: "none", borderRadius: "10px", fontWeight: 600, fontSize: "13px", cursor: "pointer", alignSelf: "flex-end" },
    tabs: { display: "flex", gap: "10px", marginBottom: "24px", flexWrap: "wrap" },
    tab: { padding: "10px 22px", border: "2px solid #E8E4DD", borderRadius: "100px", background: "#fff", color: "#6B6B6B", fontWeight: 600, fontSize: "14px", cursor: "pointer" },
    activeTab: { border: "2px solid #1B3A6B", background: "#1B3A6B", color: "#fff" },
    tableWrap: { background: "#fff", borderRadius: "14px", boxShadow: "0 4px 16px rgba(27,58,107,0.08)", overflowX: "auto", border: "1px solid #F0EDE8" },
    table: { width: "100%", borderCollapse: "collapse" },
    thead: { background: "#F8F6F2" },
    th: { padding: "16px 20px", textAlign: "left", fontWeight: 700, color: "#1B3A6B", fontSize: "12px", letterSpacing: "1px", borderBottom: "2px solid #F0EDE8" },
    td: { padding: "16px 20px", fontSize: "14px", color: "#2C2C2C" },
    trEven: { background: "#fff" },
    trOdd: { background: "#FAFAF8" },
    typeBadge: { display: "inline-block", background: "#EEF2FF", color: "#1B3A6B", padding: "3px 10px", borderRadius: "100px", fontSize: "11px", fontWeight: 600, marginTop: "4px" },
    statusBadge: { padding: "5px 14px", borderRadius: "100px", fontSize: "12px", fontWeight: 700 },
    empty: { textAlign: "center", padding: "60px", color: "#8A8A8A", background: "#fff", borderRadius: "14px", boxShadow: "0 4px 16px rgba(27,58,107,0.06)" },
};

export default AdminBookings;