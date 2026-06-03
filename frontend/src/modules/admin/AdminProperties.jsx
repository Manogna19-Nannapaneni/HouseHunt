import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const AdminProperties = () => {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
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

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this property?")) return;
        try {
            await API.delete(`/properties/${id}`);
            setProperties(properties.filter((p) => p._id !== id));
            toast.success("Property deleted!");
        } catch (err) {
            toast.error("Failed to delete property");
        }
    };

    const filtered = properties.filter((p) => {
        if (filter === "rent") return p.propertyAdType === "Rent";
        if (filter === "sale") return p.propertyAdType === "Sale";
        return true;
    });

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>
                <h2 style={styles.pageTitle}>🏠 Properties Management</h2>

                {/* Filter Tabs */}
                <div style={styles.tabs}>
                    {["all", "rent", "sale"].map((tab) => (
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
                    <p style={{ color: "#888", textAlign: "center", marginTop: "40px" }}>Loading properties...</p>
                ) : filtered.length === 0 ? (
                    <div style={styles.empty}>No properties found</div>
                ) : (
                    <div style={styles.grid}>
                        {filtered.map((property) => (
                            <div key={property._id} style={styles.card}>
                                {/* Image */}
                                <div style={styles.imgWrap}>
                                    {property.images?.length > 0 ? (
                                        <img src={property.images[0].imageUrl} alt="property" style={styles.img} />
                                    ) : (
                                        <div style={styles.noImg}>🏠</div>
                                    )}
                                    <span style={{
                                        ...styles.adBadge,
                                        background: property.propertyAdType === "Rent" ? "#1a73e8" : "#2e7d32",
                                    }}>
                                        {property.propertyAdType}
                                    </span>
                                </div>

                                {/* Info */}
                                <div style={styles.cardBody}>
                                    <div style={styles.typeBadge}>{property.propertyType}</div>
                                    <h4 style={styles.address}>{property.propertyAddress}</h4>
                                    <p style={styles.price}>₹ {property.propertyAmt?.toLocaleString()}</p>
                                    <p style={styles.owner}>👤 {property.ownerName}</p>

                                    <div style={styles.actions}>
                                        <button
                                            style={styles.btnView}
                                            onClick={() => navigate(`/properties/${property._id}`)}
                                        >
                                            View
                                        </button>
                                        <button
                                            style={styles.btnDelete}
                                            onClick={() => handleDelete(property._id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" },
    pageTitle: { fontSize: "26px", fontWeight: 700, color: "#1a1a1a", marginBottom: "24px" },
    tabs: { display: "flex", gap: "10px", marginBottom: "24px" },
    tab: {
        padding: "10px 22px", border: "2px solid #ddd", borderRadius: "8px",
        background: "#fff", color: "#555", fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
    activeTab: { border: "2px solid #1a73e8", background: "#e8f0fe", color: "#1a73e8" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "24px" },
    card: { background: "#fff", borderRadius: "12px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", overflow: "hidden" },
    imgWrap: { position: "relative", height: "180px", background: "#f5f5f5" },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "48px" },
    adBadge: {
        position: "absolute", top: "12px", right: "12px",
        color: "#fff", padding: "4px 12px", borderRadius: "20px",
        fontSize: "12px", fontWeight: 700,
    },
    cardBody: { padding: "16px" },
    typeBadge: {
        display: "inline-block", background: "#e8f0fe", color: "#1a73e8",
        padding: "3px 10px", borderRadius: "20px", fontSize: "12px",
        fontWeight: 600, marginBottom: "8px",
    },
    address: { fontWeight: 700, fontSize: "15px", color: "#1a1a1a", marginBottom: "6px" },
    price: { color: "#2e7d32", fontWeight: 700, fontSize: "16px", marginBottom: "4px" },
    owner: { color: "#666", fontSize: "13px", marginBottom: "14px" },
    actions: { display: "flex", gap: "10px" },
    btnView: {
        flex: 1, padding: "8px", background: "#e8f0fe", color: "#1a73e8",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
    btnDelete: {
        flex: 1, padding: "8px", background: "#ffebee", color: "#c62828",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
    empty: {
        textAlign: "center", padding: "60px", color: "#888",
        background: "#fff", borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    },
};

export default AdminProperties;