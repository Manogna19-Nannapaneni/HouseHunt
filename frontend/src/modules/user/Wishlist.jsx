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
        fetchWishlist();
    }, []);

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
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />

            <div style={styles.banner}>
                <div style={styles.bannerInner}>
                    <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>← Dashboard</button>
                    <p style={styles.bannerTag}>SAVED PROPERTIES</p>
                    <h2 style={styles.bannerTitle}>My Wishlist</h2>
                    <div style={styles.goldBar} />
                </div>
            </div>

            <div style={styles.container}>
                {loading ? (
                    <p style={{ color: "#8A8A8A", textAlign: "center", marginTop: "40px" }}>Loading...</p>
                ) : wishlist.length === 0 ? (
                    <div style={styles.empty}>
                        <div style={{ fontSize: "52px", marginBottom: "16px" }}>❤️</div>
                        <h3 style={styles.emptyTitle}>Your Wishlist is Empty</h3>
                        <p style={styles.emptyDesc}>Save properties you love by clicking the heart icon on any listing.</p>
                        <button style={styles.btnBrowse} onClick={() => navigate("/properties")}>Browse Properties</button>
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
                                    <span style={{ ...styles.adBadge, background: p.propertyAdType === "Rent" ? "#1B3A6B" : "#2E7D32" }}>
                                        {p.propertyAdType}
                                    </span>
                                    <button style={styles.heartBtn} onClick={() => handleRemove(p._id)}>❤️</button>
                                </div>
                                <div style={styles.cardBody}>
                                    <span style={styles.typeBadge}>{p.propertyType}</span>
                                    <h4 style={styles.address}>{p.propertyAddress}</h4>
                                    <p style={styles.price}>₹ {p.propertyAmt?.toLocaleString()}</p>
                                    <div style={styles.actions}>
                                        <button style={styles.btnView} onClick={() => navigate(`/properties/${p._id}`)}>View Details</button>
                                        <button style={styles.btnRemove} onClick={() => handleRemove(p._id)}>Remove</button>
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
    banner: { background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)", padding: "40px 60px" },
    bannerInner: { maxWidth: "1200px", margin: "0 auto" },
    backBtn: { background: "none", border: "none", color: "rgba(255,255,255,0.6)", fontSize: "14px", cursor: "pointer", padding: 0, marginBottom: "12px", display: "block" },
    bannerTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    bannerTitle: { fontSize: "28px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    goldBar: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)" },
    container: { maxWidth: "1200px", margin: "0 auto", padding: "40px 20px" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "28px" },
    card: { background: "#fff", borderRadius: "14px", boxShadow: "0 4px 16px rgba(27,58,107,0.08)", overflow: "hidden", border: "1px solid #F0EDE8" },
    imgWrap: { position: "relative", height: "190px", background: "#F0EDE8" },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "48px" },
    adBadge: { position: "absolute", top: "12px", right: "12px", color: "#fff", padding: "5px 14px", borderRadius: "100px", fontSize: "12px", fontWeight: 700 },
    heartBtn: { position: "absolute", top: "12px", left: "12px", background: "rgba(255,255,255,0.9)", border: "none", borderRadius: "50%", width: "36px", height: "36px", fontSize: "18px", cursor: "pointer" },
    cardBody: { padding: "20px" },
    typeBadge: { display: "inline-block", background: "#EEF2FF", color: "#1B3A6B", padding: "4px 12px", borderRadius: "100px", fontSize: "12px", fontWeight: 600, marginBottom: "10px" },
    address: { fontWeight: 700, fontSize: "15px", color: "#1B3A6B", marginBottom: "6px", lineHeight: 1.4 },
    price: { color: "#C9A84C", fontWeight: 800, fontSize: "17px", marginBottom: "16px" },
    actions: { display: "flex", gap: "10px" },
    btnView: { flex: 1, padding: "10px", background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)", color: "#fff", border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer" },
    btnRemove: { flex: 1, padding: "10px", background: "#FFEBEE", color: "#C62828", border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "13px", cursor: "pointer" },
    empty: { textAlign: "center", padding: "80px 40px", background: "#fff", borderRadius: "16px", boxShadow: "0 4px 16px rgba(27,58,107,0.06)" },
    emptyTitle: { fontSize: "22px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif", marginBottom: "10px" },
    emptyDesc: { color: "#8A8A8A", fontSize: "15px", marginBottom: "28px" },
    btnBrowse: { padding: "12px 28px", background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)", color: "#fff", border: "none", borderRadius: "10px", fontWeight: 700, fontSize: "14px", cursor: "pointer" },
};

export default Wishlist;