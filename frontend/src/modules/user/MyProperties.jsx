import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const MyProperties = () => {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => { fetchMyProperties(); }, []);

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

    const statusColor = (status) => {
        if (status === "approved") return { bg: "#E8F5E9", color: "#2E7D32", label: "✅ Live" };
        if (status === "rejected") return { bg: "#FFEBEE", color: "#C62828", label: "❌ Rejected" };
        return { bg: "rgba(201,168,76,0.1)", color: "#C9A84C", label: "⏳ Pending Review" };
    };

    return (
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />

            <div style={styles.banner}>
                <div style={styles.bannerInner}>
                    <div>
                        <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>← Dashboard</button>
                        <p style={styles.bannerTag}>MY LISTINGS</p>
                        <h2 style={styles.bannerTitle}>My Properties</h2>
                        <div style={styles.goldBar} />
                    </div>
                    <button style={styles.btnAdd} onClick={() => navigate("/add-property")}>
                        + Add New Property
                    </button>
                </div>
            </div>

            <div style={styles.container}>
                {loading ? (
                    <p style={{ color: "#8A8A8A", textAlign: "center", marginTop: "40px" }}>Loading...</p>
                ) : properties.length === 0 ? (
                    <div style={styles.empty}>
                        <div style={{ fontSize: "52px", marginBottom: "16px" }}>🏠</div>
                        <h3 style={styles.emptyTitle}>No Properties Listed Yet</h3>
                        <p style={styles.emptyDesc}>Start listing your properties and reach thousands of potential buyers and renters.</p>
                        <button style={styles.btnAdd} onClick={() => navigate("/add-property")}>
                            + Add Your First Property
                        </button>
                    </div>
                ) : (
                    <div style={styles.grid}>
                        {properties.map((p) => {
                            const s = statusColor(p.status);
                            return (
                                <div key={p._id} style={styles.card}>
                                    <div style={styles.imgWrap}>
                                        {p.images?.length > 0 ? (
                                            <img src={p.images[0].imageUrl} alt="property" style={styles.img} />
                                        ) : (
                                            <div style={styles.noImg}>🏠</div>
                                        )}
                                        <span style={{
                                            ...styles.adBadge,
                                            background: p.propertyAdType === "Rent" ? "#1B3A6B" :
                                                p.propertyAdType === "Lease" ? "#6A1B9A" : "#2E7D32",
                                        }}>
                                            {p.propertyAdType}
                                        </span>
                                    </div>
                                    <div style={styles.cardBody}>
                                        <div style={styles.cardTop}>
                                            <span style={styles.typeBadge}>{p.propertyType}</span>
                                            <span style={{ ...styles.statusBadge, background: s.bg, color: s.color }}>
                                                {s.label}
                                            </span>
                                        </div>
                                        <h4 style={styles.address}>{p.propertyAddress}</h4>
                                        <p style={styles.price}>₹ {p.propertyAmt?.toLocaleString()}</p>
                                        {p.adminNote && (
                                            <p style={styles.adminNote}>📝 {p.adminNote}</p>
                                        )}
                                        <div style={styles.actions}>
                                            <button style={styles.btnView} onClick={() => navigate(`/properties/${p._id}`)}>View</button>
                                            <button style={styles.btnEdit} onClick={() => navigate(`/edit-property/${p._id}`)}>Edit</button>
                                            <button style={styles.btnDelete} onClick={() => handleDelete(p._id)}>Delete</button>
                                        </div>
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
    banner: {
        background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)",
        padding: "40px 60px",
    },
    bannerInner: { maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "flex-end" },
    backBtn: { background: "none", border: "none", color: "rgba(255,255,255,0.6)", fontSize: "14px", cursor: "pointer", padding: 0, marginBottom: "12px", display: "block" },
    bannerTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    bannerTitle: { fontSize: "28px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    goldBar: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)" },
    btnAdd: {
        padding: "12px 24px",
        background: "linear-gradient(135deg, #C9A84C, #E8C96A)",
        color: "#1B3A6B", border: "none", borderRadius: "10px",
        fontWeight: 700, fontSize: "14px", cursor: "pointer",
    },
    container: { maxWidth: "1200px", margin: "0 auto", padding: "40px 20px" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "28px" },
    card: { background: "#fff", borderRadius: "14px", boxShadow: "0 4px 16px rgba(27,58,107,0.08)", overflow: "hidden", border: "1px solid #F0EDE8" },
    imgWrap: { position: "relative", height: "190px", background: "#F0EDE8" },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "48px" },
    adBadge: { position: "absolute", top: "12px", right: "12px", color: "#fff", padding: "5px 14px", borderRadius: "100px", fontSize: "12px", fontWeight: 700 },
    cardBody: { padding: "20px" },
    cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" },
    typeBadge: { background: "#EEF2FF", color: "#1B3A6B", padding: "4px 12px", borderRadius: "100px", fontSize: "12px", fontWeight: 600 },
    statusBadge: { padding: "4px 12px", borderRadius: "100px", fontSize: "12px", fontWeight: 600 },
    address: { fontWeight: 700, fontSize: "15px", color: "#1B3A6B", marginBottom: "6px", lineHeight: 1.4 },
    price: { color: "#C9A84C", fontWeight: 800, fontSize: "17px", marginBottom: "8px" },
    adminNote: { color: "#8A8A8A", fontSize: "12px", marginBottom: "14px", fontStyle: "italic" },
    actions: { display: "flex", gap: "8px", marginTop: "14px" },
    btnView: { flex: 1, padding: "9px", background: "#EEF2FF", color: "#1B3A6B", border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer" },
    btnEdit: { flex: 1, padding: "9px", background: "rgba(201,168,76,0.1)", color: "#C9A84C", border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer" },
    btnDelete: { flex: 1, padding: "9px", background: "#FFEBEE", color: "#C62828", border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer" },
    empty: { textAlign: "center", padding: "80px 40px", background: "#fff", borderRadius: "16px", boxShadow: "0 4px 16px rgba(27,58,107,0.06)" },
    emptyTitle: { fontSize: "22px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif", marginBottom: "10px" },
    emptyDesc: { color: "#8A8A8A", fontSize: "15px", marginBottom: "28px", lineHeight: 1.6 },
};

export default MyProperties;