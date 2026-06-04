import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const MyProperties = () => {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchMyProperties();
    }, []);

    const fetchMyProperties = async () => {
        try {
            const { data } = await API.get("/properties/my-properties");
            setProperties(data);
        } catch (err) {
            toast.error("Failed to load properties");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this property?")) return;
        try {
            await API.delete(`/properties/${id}`);
            setProperties(properties.filter((p) => p._id !== id));
            toast.success("Property deleted!");
        } catch (err) {
            toast.error("Failed to delete");
        }
    };

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>
                <div style={styles.header}>
                    <div>
                        <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>← Back</button>
                        <h2 style={styles.pageTitle}>My Properties</h2>
                    </div>
                    <button style={styles.btnAdd} onClick={() => navigate("/add-property")}>
                        + Add Property
                    </button>
                </div>

                {loading ? (
                    <p style={{ textAlign: "center", color: "#888", marginTop: "40px" }}>Loading...</p>
                ) : properties.length === 0 ? (
                    <div style={styles.empty}>
                        <div style={{ fontSize: "48px", marginBottom: "16px" }}>🏠</div>
                        <p>You haven't listed any properties yet.</p>
                        <button style={styles.btnAdd} onClick={() => navigate("/add-property")}>
                            Add Your First Property
                        </button>
                    </div>
                ) : (
                    <div style={styles.grid}>
                        {properties.map((p) => (
                            <div key={p._id} style={styles.card}>
                                <div style={styles.imgWrap}>
                                    {p.images?.length > 0 ? (
                                        <img src={p.images[0].imageUrl} alt="property" style={styles.img} />
                                    ) : (
                                        <div style={styles.noImg}>🏠</div>
                                    )}
                                    <span style={{
                                        ...styles.adBadge,
                                        background: p.propertyAdType === "Rent" ? "#1a73e8" : "#2e7d32",
                                    }}>
                                        {p.propertyAdType}
                                    </span>
                                </div>
                                <div style={styles.cardBody}>
                                    <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px", flexWrap: "wrap" }}>
                                        <span style={styles.typeBadge}>{p.propertyType}</span>
                                        <span style={{
                                            padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: 600,
                                            background: p.status === "approved" ? "#e8f5e9" : p.status === "rejected" ? "#ffebee" : "#fff8e1",
                                            color: p.status === "approved" ? "#2e7d32" : p.status === "rejected" ? "#c62828" : "#f57c00",
                                        }}>
                                            {p.status === "approved" ? "✅ Live" : p.status === "rejected" ? "❌ Rejected" : "⏳ Pending Review"}
                                        </span>
                                    </div>
                                    <h4 style={styles.address}>{p.propertyAddress}</h4>
                                    <p style={styles.price}>₹ {p.propertyAmt?.toLocaleString()}</p>
                                    {p.adminNote && (
                                        <p style={{ color: "#888", fontSize: "12px", marginBottom: "10px" }}>
                                            📝 {p.adminNote}
                                        </p>
                                    )}
                                    <div style={styles.actions}>
                                        <button style={styles.btnView} onClick={() => navigate(`/properties/${p._id}`)}>
                                            View
                                        </button>
                                        <button style={styles.btnEdit} onClick={() => navigate(`/edit-property/${p._id}`)}>
                                            Edit
                                        </button>
                                        <button style={styles.btnDelete} onClick={() => handleDelete(p._id)}>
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
    header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "28px" },
    backBtn: {
        background: "none", border: "none", color: "#1a73e8",
        fontWeight: 600, fontSize: "14px", cursor: "pointer", padding: 0, marginBottom: "4px", display: "block",
    },
    pageTitle: { fontSize: "26px", fontWeight: 700, color: "#1a1a1a", margin: 0 },
    btnAdd: {
        padding: "10px 24px", background: "#1a73e8", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "24px" },
    card: { background: "#fff", borderRadius: "12px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", overflow: "hidden" },
    imgWrap: { position: "relative", height: "180px", background: "#f5f5f5" },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "48px" },
    adBadge: {
        position: "absolute", top: "12px", right: "12px", color: "#fff",
        padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 700,
    },
    cardBody: { padding: "16px" },
    typeBadge: {
        display: "inline-block", background: "#e8f0fe", color: "#1a73e8",
        padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: 600, marginBottom: "8px",
    },
    address: { fontWeight: 700, fontSize: "15px", color: "#1a1a1a", marginBottom: "6px" },
    price: { color: "#2e7d32", fontWeight: 700, fontSize: "16px", marginBottom: "14px" },
    actions: { display: "flex", gap: "8px" },
    btnView: {
        flex: 1, padding: "8px", background: "#e8f0fe", color: "#1a73e8",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer",
    },
    btnEdit: {
        flex: 1, padding: "8px", background: "#fff8e1", color: "#f57c00",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer",
    },
    btnDelete: {
        flex: 1, padding: "8px", background: "#ffebee", color: "#c62828",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer",
    },
    empty: {
        textAlign: "center", padding: "60px", color: "#888",
        background: "#fff", borderRadius: "12px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    },
};

export default MyProperties;