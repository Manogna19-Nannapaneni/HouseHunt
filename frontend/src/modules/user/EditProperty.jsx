import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const EditProperty = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [existingImages, setExistingImages] = useState([]);
    const [newImages, setNewImages] = useState([]);
    const [newPreviews, setNewPreviews] = useState([]);
    const [formData, setFormData] = useState({
        propertyType: "House", propertyAdType: "Rent",
        propertyAddress: "", propertyAmt: "",
        contactNumber: "", additionalInfo: "",
    });

    useEffect(() => {
        const fetchProperty = async () => {
            try {
                const { data } = await API.get(`/properties/${id}`);
                setFormData({
                    propertyType: data.propertyType, propertyAdType: data.propertyAdType,
                    propertyAddress: data.propertyAddress, propertyAmt: data.propertyAmt,
                    contactNumber: data.contactNumber, additionalInfo: data.additionalInfo || "",
                });
                setExistingImages(data.images || []);
            } catch (err) {
                toast.error("Property not found");
                navigate("/my-properties");
            } finally {
                setFetching(false);
            }
        };
        fetchProperty();
    }, [id]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleNewImages = (e) => {
        const files = Array.from(e.target.files);
        const updated = [...newImages, ...files];
        if (updated.length + existingImages.length > 10) { toast.error("Maximum 10 images allowed total"); return; }
        setNewImages(updated);
        setNewPreviews(updated.map((f) => URL.createObjectURL(f)));
        toast.info(`${updated.length} new image(s) selected`);
    };

    const removeNewImage = (index) => {
        const updated = newImages.filter((_, i) => i !== index);
        setNewImages(updated);
        setNewPreviews(updated.map((f) => URL.createObjectURL(f)));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await API.put(`/properties/${id}`, formData);
            if (newImages.length > 0) {
                const form = new FormData();
                Object.keys(formData).forEach((key) => form.append(key, formData[key]));
                newImages.forEach((img) => form.append("images", img));
                await API.put(`/properties/${id}/images`, form, { headers: { "Content-Type": "multipart/form-data" } });
            }
            toast.success("Property updated!");
            navigate("/my-properties");
        } catch (err) {
            toast.error(err.response?.data?.message || "Update failed");
        } finally {
            setLoading(false);
        }
    };

    if (fetching) return (
        <div style={{ fontFamily: "'Inter', sans-serif" }}>
            <Navbar />
            <p style={{ textAlign: "center", marginTop: "80px", color: "#8A8A8A" }}>Loading...</p>
        </div>
    );

    return (
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />

            <div style={styles.banner}>
                <div style={styles.bannerInner}>
                    <button style={styles.backBtn} onClick={() => navigate("/my-properties")}>← My Properties</button>
                    <p style={styles.bannerTag}>UPDATE LISTING</p>
                    <h2 style={styles.bannerTitle}>Edit Property</h2>
                    <div style={styles.goldBar} />
                </div>
            </div>

            <div style={styles.container}>
                <div style={styles.formCard}>
                    <form onSubmit={handleSubmit}>

                        <div style={styles.sectionLabel}>PROPERTY DETAILS</div>
                        <div style={styles.divider} />

                        <div style={styles.grid2}>
                            <div style={styles.field}>
                                <label style={styles.label}>PROPERTY TYPE</label>
                                <select style={styles.input} name="propertyType" value={formData.propertyType} onChange={handleChange}>
                                    <option>House</option>
                                    <option>Apartment</option>
                                    <option>Villa</option>
                                    <option>Commercial</option>
                                </select>
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>LISTING TYPE</label>
                                <select style={styles.input} name="propertyAdType" value={formData.propertyAdType} onChange={handleChange}>
                                    <option>Rent</option>
                                    <option>Sale</option>
                                </select>
                            </div>
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>PROPERTY ADDRESS</label>
                            <input style={styles.input} name="propertyAddress" value={formData.propertyAddress} onChange={handleChange} required />
                        </div>

                        <div style={styles.grid2}>
                            <div style={styles.field}>
                                <label style={styles.label}>PRICE (₹)</label>
                                <input style={styles.input} name="propertyAmt" type="number" value={formData.propertyAmt} onChange={handleChange} required />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>CONTACT NUMBER</label>
                                <input style={styles.input} name="contactNumber" type="tel" value={formData.contactNumber} onChange={handleChange} required />
                            </div>
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>DESCRIPTION</label>
                            <textarea style={{ ...styles.input, height: "120px", resize: "vertical" }} name="additionalInfo" value={formData.additionalInfo} onChange={handleChange} />
                        </div>

                        {/* Existing Images */}
                        <div style={styles.sectionLabel}>CURRENT IMAGES ({existingImages.length})</div>
                        <div style={styles.divider} />

                        {existingImages.length > 0 ? (
                            <div style={styles.previewGrid}>
                                {existingImages.map((img, i) => (
                                    <div key={i} style={styles.previewWrap}>
                                        <img src={img.imageUrl} alt={`existing-${i}`} style={styles.previewImg} />
                                        <div style={styles.savedLabel}>Saved</div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p style={{ color: "#8A8A8A", fontSize: "14px", marginBottom: "20px" }}>No existing images</p>
                        )}

                        {/* Add New Images */}
                        <div style={styles.sectionLabel}>ADD NEW IMAGES</div>
                        <div style={styles.divider} />

                        <div style={styles.uploadArea}>
                            <input type="file" multiple accept="image/*" onChange={handleNewImages} id="newImgUpload" style={{ display: "none" }} />
                            <label htmlFor="newImgUpload" style={styles.uploadLabel}>
                                <div style={styles.uploadIcon}>📸</div>
                                <div style={styles.uploadText}>Click to add more images</div>
                                <div style={styles.uploadSubtext}>Max {10 - existingImages.length} more images allowed</div>
                            </label>
                        </div>

                        {newImages.length > 0 && (
                            <>
                                <p style={styles.imgCount}>✅ {newImages.length} new image(s) selected</p>
                                <div style={styles.previewGrid}>
                                    {newPreviews.map((src, i) => (
                                        <div key={i} style={styles.previewWrap}>
                                            <img src={src} alt={`new-${i}`} style={styles.previewImg} />
                                            <button type="button" style={styles.removeBtn} onClick={() => removeNewImage(i)}>✕</button>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}

                        <button style={styles.btnSubmit} type="submit" disabled={loading}>
                            {loading ? "Saving..." : "Save Changes →"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

const styles = {
    banner: { background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)", padding: "40px 60px" },
    bannerInner: { maxWidth: "860px", margin: "0 auto" },
    backBtn: { background: "none", border: "none", color: "rgba(255,255,255,0.6)", fontSize: "14px", cursor: "pointer", padding: 0, marginBottom: "12px", display: "block" },
    bannerTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    bannerTitle: { fontSize: "28px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    goldBar: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)" },
    container: { maxWidth: "860px", margin: "0 auto", padding: "40px 20px" },
    formCard: { background: "#fff", borderRadius: "16px", padding: "40px", boxShadow: "0 4px 24px rgba(27,58,107,0.10)", border: "1px solid #F0EDE8" },
    sectionLabel: { fontSize: "11px", fontWeight: 700, color: "#1B3A6B", letterSpacing: "2px", marginBottom: "8px" },
    divider: { height: "2px", background: "linear-gradient(90deg, #C9A84C, transparent)", marginBottom: "24px" },
    grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" },
    field: { marginBottom: "20px" },
    label: { display: "block", fontSize: "11px", fontWeight: 700, color: "#1B3A6B", marginBottom: "8px", letterSpacing: "1px" },
    input: { width: "100%", padding: "13px 16px", border: "2px solid #E8E4DD", borderRadius: "10px", fontSize: "14px", outline: "none", color: "#2C2C2C", background: "#FAFAF8", boxSizing: "border-box" },
    uploadArea: { border: "2px dashed #C9A84C", borderRadius: "12px", padding: "32px", textAlign: "center", background: "rgba(201,168,76,0.04)", marginBottom: "16px" },
    uploadLabel: { cursor: "pointer", display: "block" },
    uploadIcon: { fontSize: "36px", marginBottom: "10px" },
    uploadText: { color: "#1B3A6B", fontWeight: 700, fontSize: "15px", marginBottom: "4px" },
    uploadSubtext: { color: "#8A8A8A", fontSize: "13px" },
    previewGrid: { display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "20px" },
    previewWrap: { position: "relative" },
    previewImg: { width: "96px", height: "96px", objectFit: "cover", borderRadius: "10px", border: "2px solid #E8E4DD" },
    savedLabel: { position: "absolute", bottom: "4px", left: 0, right: 0, textAlign: "center", background: "rgba(27,58,107,0.7)", color: "#C9A84C", fontSize: "10px", fontWeight: 700, borderRadius: "0 0 8px 8px", padding: "2px 0" },
    removeBtn: { position: "absolute", top: "-8px", right: "-8px", background: "#C62828", color: "#fff", border: "none", borderRadius: "50%", width: "22px", height: "22px", fontSize: "12px", cursor: "pointer", fontWeight: 700 },
    imgCount: { color: "#2E7D32", fontSize: "14px", fontWeight: 600, marginBottom: "12px" },
    btnSubmit: { width: "100%", padding: "15px", background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)", color: "#fff", border: "none", borderRadius: "10px", fontSize: "16px", fontWeight: 700, cursor: "pointer", marginTop: "8px", boxShadow: "0 4px 16px rgba(27,58,107,0.3)" },
};

export default EditProperty;