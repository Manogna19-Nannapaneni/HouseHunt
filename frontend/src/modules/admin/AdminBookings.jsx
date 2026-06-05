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

    useEffect(() => {
        fetchBookings();
    }, []);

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

    const statusBadge = (status) => {
        const map = {
            Pending: { bg: "#fff8e1", color: "#f57c00" },
            Approved: { bg: "#e8f5e9", color: "#2e7d32" },
            Rejected: { bg: "#ffebee", color: "#c62828" },
        };
        const s = map[status] || map.Pending;
        return (
            <span style={{
                background: s.bg, color: s.color,
                padding: "4px 12px", borderRadius: "20px",
                fontSize: "13px", fontWeight: 600,
            }}>
                {status}
            </span>
        );
    };

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>
                <h2 style={styles.pageTitle}>📅 Bookings Management</h2>

                {/* Date Range Filter */}
                <div style={styles.dateRow}>
                    <div style={styles.dateField}>
                        <label style={styles.dateLabel}>From Date</label>
                        <input
                            type="date"
                            style={styles.dateInput}
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                        />
                    </div>
                    <div style={styles.dateField}>
                        <label style={styles.dateLabel}>To Date</label>
                        <input
                            type="date"
                            style={styles.dateInput}
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                        />
                    </div>
                    {(fromDate || toDate) && (
                        <button
                            style={styles.clearBtn}
                            onClick={() => { setFromDate(""); setToDate(""); }}
                        >
                            Clear Dates
                        </button>
                    )}
                </div>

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
                    <p style={{ color: "#888", textAlign: "center", marginTop: "40px" }}>Loading bookings...</p>
                ) : filtered.length === 0 ? (
                    <div style={styles.empty}>No bookings found</div>
                ) : (
                    <div style={styles.tableWrap}>
                        <table style={styles.table}>
                            <thead>
                                <tr style={styles.thead}>
                                    <th style={styles.th}>#</th>
                                    <th style={styles.th}>User</th>
                                    <th style={styles.th}>Phone</th>
                                    <th style={styles.th}>Property</th>
                                    <th style={styles.th}>Type</th>
                                    <th style={styles.th}>Status</th>
                                    <th style={styles.th}>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((booking, index) => (
                                    <tr key={booking._id} style={index % 2 === 0 ? styles.trEven : styles.trOdd}>
                                        <td style={styles.td}>{index + 1}</td>
                                        <td style={styles.td}>
                                            <div style={{ fontWeight: 600 }}>{booking.userName}</div>
                                            <div style={{ fontSize: "12px", color: "#888" }}>
                                                {booking.userId?.email}
                                            </div>
                                        </td>
                                        <td style={styles.td}>{booking.phone}</td>
                                        <td style={styles.td}>
                                            {booking.propertyId?.propertyAddress || "N/A"}
                                        </td>
                                        <td style={styles.td}>
                                            <span style={styles.typeBadge}>
                                                {booking.propertyId?.propertyType || "N/A"}
                                            </span>
                                        </td>
                                        <td style={styles.td}>{statusBadge(booking.bookingStatus)}</td>
                                        <td style={styles.td}>
                                            {new Date(booking.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" },
    pageTitle: { fontSize: "26px", fontWeight: 700, color: "#1a1a1a", marginBottom: "24px" },
    dateRow: {
        display: "flex", gap: "16px", alignItems: "flex-end",
        marginBottom: "16px", flexWrap: "wrap",
    },
    dateField: { display: "flex", flexDirection: "column", gap: "6px" },
    dateLabel: { fontSize: "13px", fontWeight: 600, color: "#555" },
    dateInput: {
        padding: "9px 12px", border: "1px solid #ddd",
        borderRadius: "8px", fontSize: "14px", outline: "none",
    },
    clearBtn: {
        padding: "9px 18px", background: "#ffebee", color: "#c62828",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer", alignSelf: "flex-end",
    },
    tabs: { display: "flex", gap: "10px", marginBottom: "24px", flexWrap: "wrap" },
    tab: {
        padding: "10px 22px", border: "2px solid #ddd", borderRadius: "8px",
        background: "#fff", color: "#555", fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
    activeTab: { border: "2px solid #1a73e8", background: "#e8f0fe", color: "#1a73e8" },
    tableWrap: {
        background: "#fff", borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)", overflowX: "auto",
    },
    table: { width: "100%", borderCollapse: "collapse" },
    thead: { background: "#f8f9fa" },
    th: {
        padding: "14px 16px", textAlign: "left", fontWeight: 700,
        color: "#333", fontSize: "14px", borderBottom: "2px solid #e0e0e0",
    },
    td: { padding: "14px 16px", fontSize: "14px", color: "#444" },
    trEven: { background: "#fff" },
    trOdd: { background: "#fafafa" },
    typeBadge: {
        background: "#e8f0fe", color: "#1a73e8",
        padding: "3px 10px", borderRadius: "20px",
        fontSize: "12px", fontWeight: 600,
    },
    empty: {
        textAlign: "center", padding: "60px", color: "#888",
        background: "#fff", borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    },
};

export default AdminBookings;