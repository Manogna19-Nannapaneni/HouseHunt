import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => { fetchUsers(); }, []);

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

    const filtered = users.filter((u) =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />

            <div style={styles.banner}>
                <div style={styles.bannerInner}>
                    <p style={styles.bannerTag}>PLATFORM USERS</p>
                    <h2 style={styles.bannerTitle}>Users Management</h2>
                    <div style={styles.goldBar} />
                </div>
            </div>

            <div style={styles.container}>
                <div style={styles.searchWrap}>
                    <input
                        style={styles.searchInput}
                        placeholder="🔍  Search by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <div style={styles.totalBadge}>
                        Total: <strong>{users.length}</strong> users
                    </div>
                </div>

                {loading ? (
                    <p style={{ color: "#8A8A8A", textAlign: "center", marginTop: "40px" }}>Loading users...</p>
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
                                            <div style={styles.userRow}>
                                                <div style={styles.avatar}>{user.name.charAt(0).toUpperCase()}</div>
                                                <span style={{ fontWeight: 600, color: "#1B3A6B" }}>{user.name}</span>
                                            </div>
                                        </td>
                                        <td style={styles.td}>{user.email}</td>
                                        <td style={styles.td}>{new Date(user.createdAt).toLocaleDateString()}</td>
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
    banner: { background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)", padding: "40px 60px" },
    bannerInner: { maxWidth: "1100px", margin: "0 auto" },
    bannerTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    bannerTitle: { fontSize: "28px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    goldBar: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)" },
    container: { maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" },
    searchWrap: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", gap: "16px", flexWrap: "wrap" },
    searchInput: { flex: 1, padding: "13px 18px", border: "2px solid #E8E4DD", borderRadius: "10px", fontSize: "14px", outline: "none", maxWidth: "420px", background: "#fff" },
    totalBadge: { background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.3)", color: "#C9A84C", padding: "10px 20px", borderRadius: "100px", fontSize: "14px" },
    tableWrap: { background: "#fff", borderRadius: "14px", boxShadow: "0 4px 16px rgba(27,58,107,0.08)", overflowX: "auto", border: "1px solid #F0EDE8" },
    table: { width: "100%", borderCollapse: "collapse" },
    thead: { background: "#F8F6F2" },
    th: { padding: "16px 20px", textAlign: "left", fontWeight: 700, color: "#1B3A6B", fontSize: "12px", letterSpacing: "1px", borderBottom: "2px solid #F0EDE8" },
    td: { padding: "16px 20px", fontSize: "14px", color: "#2C2C2C" },
    trEven: { background: "#fff" },
    trOdd: { background: "#FAFAF8" },
    userRow: { display: "flex", alignItems: "center", gap: "12px" },
    avatar: { width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)", color: "#C9A84C", fontWeight: 700, fontSize: "15px", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid rgba(201,168,76,0.3)" },
    roleBadge: { background: "#EEF2FF", color: "#1B3A6B", padding: "5px 14px", borderRadius: "100px", fontSize: "12px", fontWeight: 600 },
    empty: { textAlign: "center", padding: "60px", color: "#8A8A8A", background: "#fff", borderRadius: "14px", boxShadow: "0 4px 16px rgba(27,58,107,0.06)" },
};

export default AdminUsers;