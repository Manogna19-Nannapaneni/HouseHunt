import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const AdminProperties = () => {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("pending");
    const [noteMap, setNoteMap] = useState({});
    const [search, setSearch] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        fetchProperties();
    }, []);

    const fetchProperties = async () => {
        try {
            const { data } = await API.get("/admin/properties");
            setProperties(data);
        } catch (err) {
            toast.error("Failed to load properties");
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await API.put(`/admin/properties/${id}/approve`, { note: noteMap[id] || "" });
            setProperties(properties.map((p) =>
                p._id === id ? { ...p, status: "approved" } : p
            ));
            toast.success("Property approved and is now live!");
        } catch (err) {
            toast.error("Failed to approve");
        }
    };

    const handleReject = async (id) => {
        try {
            await API.put(`/admin/properties/${id}/reject`, { note: noteMap[id] || "" });
            setProperties(properties.map((p) =>
                p._id === id ? { ...p, status: "rejected" } : p
            ));
            toast.success("Property rejected!");
        } catch (err) {
            toast.error("Failed to reject");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this property permanently?")) return;
        try {
            await API.delete(`/properties/${id}`);
            setProperties(properties.filter((p) => p._id !== id));
            toast.success("Property deleted!");
        } catch (err) {
            toast.error("Failed to delete");
        }
    };

    const filtered = properties.filter((p) => {
        const matchesFilter =
            filter === "all" ? true :
                filter === "pending" ? p.status === "pending" :
                    filter === "approved" ? p.status === "approved" :
                        p.status === "rejected";

        const matchesSearch =
            p.ownerName?.toLowerCase().includes(search.toLowerCase()) ||
            p.propertyAddress?.toLowerCase().includes(search.toLowerCase());

        return matchesFilter && matchesSearch;
    });

    const statusBadge = (status) => {
        const map = {
            pending: { bg: "#fff8e1", color: "#f57c00", label: "Pending Review" },
            approved: { bg: "#e8f5e9", color: "#2e7d32", label: "Approved" },
            rejected: { bg: "#ffebee", color: "#c62828", label: "Rejected" },
        };
        const s = map[status] || map.pending;
        return (
            <span style={{
                background: s.bg, color: s.color, padding: "4px 12px",
                borderRadius: "20px", fontSize: "12px", fontWeight: 700,
            }}>
                {s.label}
            </span>
        );
    };

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>
                <h2 style={styles.pageTitle}>🏠 Property Verification</h2>

                {/* Search */}
                <div style={styles.searchWrap}>
                    <input
                        style={styles.searchInput}
                        placeholder="Search by owner name or address..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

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
                                    {properties.filter((p) => p.status === "pending").length}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <p style={{ color: "#888", textAlign: "center", marginTop: "40px" }}>Loading...</p>
                ) : filtered.length === 0 ? (
                    <div style={styles.empty}>No properties found</div>
                ) : (
                    <div style={styles.list}>
                        {filtered.map((property) => (
                            <div key={property._id} style={styles.card}>

                                {/* Images Row */}
                                <div style={styles.imgRow}>
                                    {property.images?.slice(0, 4).map((img, i) => (
                                        <img key={i} src={img.imageUrl} alt={`img-${i}`} style={styles.img} />
                                    ))}
                                    {property.images?.length === 0 && (
                                        <div style={styles.noImg}>🏠 No images</div>
                                    )}
                                </div>

                                {/* Details */}
                                <div style={styles.details}>
                                    <div style={styles.detailsTop}>
                                        <div>
                                            <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px", flexWrap: "wrap" }}>
                                                <span style={styles.typeBadge}>{property.propertyType}</span>
                                                <span style={{
                                                    ...styles.typeBadge,
                                                    background: property.propertyAdType === "Rent" ? "#e3f2fd" : "#e8f5e9",
                                                    color: property.propertyAdType === "Rent" ? "#1565c0" : "#2e7d32",
                                                }}>
                                                    {property.propertyAdType}
                                                </span>
                                                {statusBadge(property.status)}
                                            </div>
                                            <h4 style={styles.address}>{property.propertyAddress}</h4>
                                            <p style={styles.price}>₹ {property.propertyAmt?.toLocaleString()}</p>
                                            <p style={styles.meta}>👤 Owner: <strong>{property.ownerName}</strong></p>
                                            <p style={styles.meta}>📞 Contact: {property.contactNumber}</p>
                                            <p style={styles.meta}>🗓 Submitted: {new Date(property.createdAt).toLocaleDateString()}</p>
                                            {property.additionalInfo && (
                                                <p style={styles.desc}>
                                                    {property.additionalInfo.substring(0, 150)}
                                                    {property.additionalInfo.length > 150 ? "..." : ""}
                                                </p>
                                            )}
                                            <p style={styles.meta}>
                                                📍
                                                <a
                                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.propertyAddress)}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    style={{ color: "#C9A84C", fontWeight: 600, fontSize: "13px" }}
                                                >
                                                    Verify on Google Maps →
                                                </a>
                                            </p>
                                            {property.adminNote && (
                                                <p style={{ color: "#888", fontSize: "13px", marginTop: "6px" }}>
                                                    📝 Admin note: {property.adminNote}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Admin Actions */}
                                    {property.status === "pending" && (
                                        <div style={styles.actionBox}>
                                            <input
                                                style={styles.noteInput}
                                                placeholder="Add a note (optional)..."
                                                value={noteMap[property._id] || ""}
                                                onChange={(e) => setNoteMap({ ...noteMap, [property._id]: e.target.value })}
                                            />
                                            <div style={styles.actionBtns}>
                                                <button style={styles.btnView} onClick={() => navigate(`/properties/${property._id}`)}>
                                                    👁 View Full
                                                </button>
                                                <button style={styles.btnApprove} onClick={() => handleApprove(property._id)}>
                                                    ✅ Approve & Publish
                                                </button>
                                                <button style={styles.btnReject} onClick={() => handleReject(property._id)}>
                                                    ❌ Reject
                                                </button>
                                                <button style={styles.btnDelete} onClick={() => handleDelete(property._id)}>
                                                    🗑 Delete
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {property.status !== "pending" && (
                                        <div style={styles.actionBtns}>
                                            <button style={styles.btnView} onClick={() => navigate(`/properties/${property._id}`)}>
                                                👁 View
                                            </button>
                                            <button style={styles.btnDelete} onClick={() => handleDelete(property._id)}>
                                                🗑 Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div >
    );
};

const styles = {
    container: { maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" },
    pageTitle: { fontSize: "26px", fontWeight: 700, color: "#1a1a1a", marginBottom: "24px" },
    searchWrap: { marginBottom: "16px" },
    searchInput: {
        width: "100%", maxWidth: "400px", padding: "10px 16px",
        border: "1px solid #ddd", borderRadius: "8px",
        fontSize: "14px", outline: "none", boxSizing: "border-box",
    },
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
    list: { display: "flex", flexDirection: "column", gap: "20px" },
    card: {
        background: "#fff", borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)", overflow: "hidden",
    },
    imgRow: { display: "flex", gap: "4px", height: "180px", background: "#f5f5f5" },
    img: { flex: 1, objectFit: "cover", minWidth: 0 },
    noImg: {
        flex: 1, display: "flex", alignItems: "center",
        justifyContent: "center", color: "#aaa", fontSize: "16px",
    },
    details: { padding: "20px 24px" },
    detailsTop: { marginBottom: "16px" },
    typeBadge: {
        display: "inline-block", background: "#e8f0fe", color: "#1a73e8",
        padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: 600,
    },
    address: { fontWeight: 700, fontSize: "16px", color: "#1a1a1a", marginBottom: "4px" },
    price: { color: "#2e7d32", fontWeight: 700, fontSize: "18px", marginBottom: "8px" },
    meta: { color: "#666", fontSize: "13px", marginBottom: "3px" },
    desc: { color: "#888", fontSize: "13px", marginTop: "8px", lineHeight: 1.5 },
    actionBox: { borderTop: "1px solid #f0f0f0", paddingTop: "16px", marginTop: "8px" },
    noteInput: {
        width: "100%", padding: "10px 14px", border: "1px solid #ddd",
        borderRadius: "8px", fontSize: "14px", marginBottom: "12px",
        boxSizing: "border-box", outline: "none",
    },
    actionBtns: { display: "flex", gap: "10px", flexWrap: "wrap" },
    btnView: {
        padding: "9px 18px", background: "#e8f0fe", color: "#1a73e8",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
    btnApprove: {
        padding: "9px 18px", background: "#e8f5e9", color: "#2e7d32",
        border: "1px solid #a5d6a7", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
    btnReject: {
        padding: "9px 18px", background: "#ffebee", color: "#c62828",
        border: "1px solid #ef9a9a", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
    btnDelete: {
        padding: "9px 18px", background: "#f5f5f5", color: "#555",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
    empty: {
        textAlign: "center", padding: "60px", color: "#888",
        background: "#fff", borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    },
};

export default AdminProperties;