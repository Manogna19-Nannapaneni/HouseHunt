import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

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

    const filtered = users.filter(
        (u) =>
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>
                <h2 style={styles.pageTitle}>👥 Users Management</h2>

                {/* Search */}
                <div style={styles.searchWrap}>
                    <input
                        style={styles.searchInput}
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <span style={styles.totalBadge}>Total: {users.length} users</span>
                </div>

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
                                    <th style={styles.th}>Joined</th>
                                    <th style={styles.th}>Role</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((user, index) => (
                                    <tr key={user._id} style={index % 2 === 0 ? styles.trEven : styles.trOdd}>
                                        <td style={styles.td}>{index + 1}</td>
                                        <td style={styles.td}>
                                            <div style={styles.avatar}>
                                                <div style={styles.avatarIcon}>
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span style={{ fontWeight: 600 }}>{user.name}</span>
                                            </div>
                                        </td>
                                        <td style={styles.td}>{user.email}</td>
                                        <td style={styles.td}>
                                            {new Date(user.createdAt).toLocaleDateString()}
                                        </td>
                                        <td style={styles.td}>
                                            <span style={styles.roleBadge}>User</span>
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
    container: { maxWidth: "1000px", margin: "0 auto", padding: "40px 20px" },
    pageTitle: { fontSize: "26px", fontWeight: 700, color: "#1a1a1a", marginBottom: "24px" },
    searchWrap: {
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: "20px", gap: "16px", flexWrap: "wrap",
    },
    searchInput: {
        flex: 1, padding: "10px 16px", border: "1px solid #ddd",
        borderRadius: "8px", fontSize: "14px", outline: "none",
        maxWidth: "400px",
    },
    totalBadge: {
        background: "#e8f0fe", color: "#1a73e8", padding: "8px 16px",
        borderRadius: "8px", fontWeight: 600, fontSize: "14px",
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
    avatar: { display: "flex", alignItems: "center", gap: "10px" },
    avatarIcon: {
        width: "34px", height: "34px", borderRadius: "50%",
        background: "#1a73e8", color: "#fff", fontWeight: 700,
        fontSize: "15px", display: "flex", alignItems: "center", justifyContent: "center",
    },
    roleBadge: {
        background: "#e8f0fe", color: "#1a73e8",
        padding: "4px 12px", borderRadius: "20px",
        fontSize: "13px", fontWeight: 600,
    },
    empty: {
        textAlign: "center", padding: "60px", color: "#888",
        background: "#fff", borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    },
};

export default AdminUsers;