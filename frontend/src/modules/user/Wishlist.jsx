import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const Wishlist = () => {
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchWishlist();
    }, []);

    const fetchWishlist = async () => {
        try {
            const { data } = await API.get("/users/wishlist");
            setWishlist(data);
        } catch (err) {
            toast.error("Failed to load wishlist");
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = async (propertyId) => {
        try {
            await API.post(`/users/wishlist/${propertyId}`);
            setWishlist(wishlist.filter((p) => p._id !== propertyId));
            toast.success("Removed from wishlist");
        } catch (err) {
            toast.error("Failed to remove");
        }
    };

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>
                <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>← Back</button>
                <h2 style={styles.pageTitle}>❤️ My Wishlist</h2>

                {loading ? (
                    <p style={{ textAlign: "center", color: "#888", marginTop: "40px" }}>Loading...</p>
                ) : wishlist.length === 0 ? (
                    <div style={styles.empty}>
                        <div style={{ fontSize: "48px", marginBottom: "16px" }}>❤️</div>
                        <p>Your wishlist is empty.</p>
                        <button style={styles.btnBrowse} onClick={() => navigate("/properties")}>
                            Browse Properties
                        </button>
                    </div>
                ) : (
                    <div style={styles.grid}>
                        {wishlist.map((p) => (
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
                                    <button
                                        style={styles.heartBtn}
                                        onClick={() => handleRemove(p._id)}
                                        title="Remove from wishlist"
                                    >
                                        ❤️
                                    </button>
                                </div>
                                <div style={styles.cardBody}>
                                    <span style={styles.typeBadge}>{p.propertyType}</span>
                                    <h4 style={styles.address}>{p.propertyAddress}</h4>
                                    <p style={styles.price}>₹ {p.propertyAmt?.toLocaleString()}</p>
                                    <div style={styles.actions}>
                                        <button
                                            style={styles.btnView}
                                            onClick={() => navigate(`/properties/${p._id}`)}
                                        >
                                            View Details
                                        </button>
                                        <button
                                            style={styles.btnRemove}
                                            onClick={() => handleRemove(p._id)}
                                        >
                                            Remove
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
    backBtn: {
        background: "none", border: "none", color: "#1a73e8",
        fontWeight: 600, fontSize: "14px", cursor: "pointer", padding: 0, marginBottom: "8px", display: "block",
    },
    pageTitle: { fontSize: "26px", fontWeight: 700, color: "#1a1a1a", marginBottom: "24px" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "24px" },
    card: { background: "#fff", borderRadius: "12px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", overflow: "hidden" },
    imgWrap: { position: "relative", height: "180px", background: "#f5f5f5" },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "48px" },
    adBadge: {
        position: "absolute", top: "12px", right: "12px", color: "#fff",
        padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 700,
    },
    heartBtn: {
        position: "absolute", top: "12px", left: "12px",
        background: "rgba(255,255,255,0.9)", border: "none",
        borderRadius: "50%", width: "36px", height: "36px",
        fontSize: "18px", cursor: "pointer",
    },
    cardBody: { padding: "16px" },
    typeBadge: {
        display: "inline-block", background: "#e8f0fe", color: "#1a73e8",
        padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: 600, marginBottom: "8px",
    },
    address: { fontWeight: 700, fontSize: "15px", color: "#1a1a1a", marginBottom: "6px" },
    price: { color: "#2e7d32", fontWeight: 700, fontSize: "16px", marginBottom: "14px" },
    actions: { display: "flex", gap: "10px" },
    btnView: {
        flex: 1, padding: "8px", background: "#e8f0fe", color: "#1a73e8",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer",
    },
    btnRemove: {
        flex: 1, padding: "8px", background: "#ffebee", color: "#c62828",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer",
    },
    empty: {
        textAlign: "center", padding: "60px", color: "#888",
        background: "#fff", borderRadius: "12px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    },
    btnBrowse: {
        marginTop: "12px", padding: "10px 24px", background: "#1a73e8",
        color: "#fff", border: "none", borderRadius: "8px",
        fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
};

export default Wishlist;