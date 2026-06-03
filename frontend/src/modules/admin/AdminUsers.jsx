import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const { data } = await API.get("/admin/users");
            setUsers(data);
        } catch (err) {
            toast.error("Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await API.put(`/admin/users/${id}/approve`);
            setUsers(users.map((u) =>
                u._id === id ? { ...u, propertyAccess: true, requestStatus: "approved" } : u
            ));
            toast.success("Access approved!");
        } catch (err) {
            toast.error("Failed to approve");
        }
    };

    const handleReject = async (id) => {
        try {
            await API.put(`/admin/users/${id}/reject`);
            setUsers(users.map((u) =>
                u._id === id ? { ...u, propertyAccess: false, requestStatus: "rejected" } : u
            ));
            toast.success("Access rejected!");
        } catch (err) {
            toast.error("Failed to reject");
        }
    };

    const filtered = users.filter((u) => {
        if (filter === "pending") return u.requestStatus === "pending";
        if (filter === "approved") return u.requestStatus === "approved";
        if (filter === "rejected") return u.requestStatus === "rejected";
        return true;
    });

    const statusBadge = (status) => {
        const map = {
            none: { bg: "#f5f5f5", color: "#888", label: "No Request" },
            pending: { bg: "#fff8e1", color: "#f57c00", label: "Pending" },
            approved: { bg: "#e8f5e9", color: "#2e7d32", label: "Approved" },
            rejected: { bg: "#ffebee", color: "#c62828", label: "Rejected" },
        };
        const s = map[status] || map.none;
        return (
            <span style={{ background: s.bg, color: s.color, padding: "4px 12px", borderRadius: "20px", fontSize: "13px", fontWeight: 600 }}>
                {s.label}
            </span>
        );
    };

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>

                <h2 style={styles.pageTitle}>👥 Users Management</h2>

                {/* Filter Tabs */}
                <div style={styles.tabs}>
                    {["all", "pending", "approved", "rejected"].map((tab) => (
                        <button
                            key={tab}
                            style={{ ...styles.tab, ...(filter === tab ? styles.activeTab : {}) }}
                            onClick={() => setFilter(tab)}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            {tab === "pending" && (
                                <span style={styles.badge}>
                                    {users.filter((u) => u.requestStatus === "pending").length}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Table */}
                {loading ? (
                    <p style={{ color: "#888", textAlign: "center", marginTop: "40px" }}>Loading users...</p>
                ) : filtered.length === 0 ? (
                    <div style={styles.empty}>No users found</div>
                ) : (
                    <div style={styles.tableWrap}>
                        <table style={styles.table}>
                            <thead>
                                <tr style={styles.thead}>
                                    <th style={styles.th}>#</th>
                                    <th style={styles.th}>Name</th>
                                    <th style={styles.th}>Email</th>
                                    <th style={styles.th}>Property Access</th>
                                    <th style={styles.th}>Request Status</th>
                                    <th style={styles.th}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((user, index) => (
                                    <tr key={user._id} style={index % 2 === 0 ? styles.trEven : styles.trOdd}>
                                        <td style={styles.td}>{index + 1}</td>
                                        <td style={styles.td}>{user.name}</td>
                                        <td style={styles.td}>{user.email}</td>
                                        <td style={styles.td}>
                                            <span style={{
                                                background: user.propertyAccess ? "#e8f5e9" : "#ffebee",
                                                color: user.propertyAccess ? "#2e7d32" : "#c62828",
                                                padding: "4px 12px", borderRadius: "20px",
                                                fontSize: "13px", fontWeight: 600,
                                            }}>
                                                {user.propertyAccess ? "Yes" : "No"}
                                            </span>
                                        </td>
                                        <td style={styles.td}>{statusBadge(user.requestStatus)}</td>
                                        <td style={styles.td}>
                                            {user.requestStatus === "pending" && (
                                                <div style={{ display: "flex", gap: "8px" }}>
                                                    <button style={styles.btnApprove} onClick={() => handleApprove(user._id)}>
                                                        ✅ Approve
                                                    </button>
                                                    <button style={styles.btnReject} onClick={() => handleReject(user._id)}>
                                                        ❌ Reject
                                                    </button>
                                                </div>
                                            )}
                                            {user.requestStatus !== "pending" && (
                                                <span style={{ color: "#aaa", fontSize: "13px" }}>No action needed</span>
                                            )}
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
    btnApprove: {
        padding: "7px 14px", background: "#e8f5e9", color: "#2e7d32",
        border: "1px solid #a5d6a7", borderRadius: "6px",
        fontWeight: 600, fontSize: "13px", cursor: "pointer",
    },
    btnReject: {
        padding: "7px 14px", background: "#ffebee", color: "#c62828",
        border: "1px solid #ef9a9a", borderRadius: "6px",
        fontWeight: 600, fontSize: "13px", cursor: "pointer",
    },
    empty: {
        textAlign: "center", padding: "60px", color: "#888",
        background: "#fff", borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    },
};

export default AdminUsers;