import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const AddProperty = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [images, setImages] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [docNames, setDocNames] = useState([]);
    const [formData, setFormData] = useState({
        propertyType: "House",
        propertyAdType: "Rent",
        propertyAddress: "",
        propertyAmt: "",
        contactNumber: "",
        additionalInfo: "",
    });
    const handleDocuments = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 5) { toast.error("Maximum 5 documents allowed"); return; }
        setDocuments(files);
        setDocNames(files.map((f) => f.name));
        toast.info(`${files.length} document(s) selected`);
    };

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleImages = (e) => {
        const newFiles = Array.from(e.target.files);
        const updated = [...images, ...newFiles];
        if (updated.length > 10) { toast.error("Maximum 10 images allowed"); return; }
        setImages(updated);
        setPreviews(updated.map((f) => URL.createObjectURL(f)));
        toast.info(`${updated.length} image(s) selected`);
    };

    const removeImage = (index) => {
        const updated = images.filter((_, i) => i !== index);
        setImages(updated);
        setPreviews(updated.map((f) => URL.createObjectURL(f)));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (images.length === 0) { toast.error("Please upload at least one image"); return; }
        setLoading(true);
        try {
            const form = new FormData();
            Object.keys(formData).forEach((key) => form.append(key, formData[key]));
            images.forEach((img) => form.append("images", img));
            const { data: newProperty } = await API.post("/properties", form, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            // Upload documents if any
            if (documents.length > 0) {
                const docForm = new FormData();
                documents.forEach((doc) => docForm.append("documents", doc));
                await API.post(`/properties/${newProperty._id}/documents`, docForm, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
            }

            toast.success("Property submitted for admin approval!");
            navigate("/my-properties");
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to add property");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />

            <div style={styles.banner}>
                <div style={styles.bannerInner}>
                    <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>← Dashboard</button>
                    <p style={styles.bannerTag}>LIST YOUR PROPERTY</p>
                    <h2 style={styles.bannerTitle}>Add New Property</h2>
                    <div style={styles.goldBar} />
                </div>
            </div>

            <div style={styles.container}>
                <div style={styles.notice}>
                    <span style={styles.noticeIcon}>ℹ️</span>
                    <span style={styles.noticeText}>
                        Your property will be reviewed by our admin team before going live on the platform.
                    </span>
                </div>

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
                                <select style={styles.input} name="propertyAdType" value={formData.propertyAdType} onChange={handleChange}>
                                    <option value="Rent">Rent</option>
                                    <option value="Sale">Sale</option>
                                    <option value="Lease">Lease</option>
                        
                                </select>
                            </div>

                            <div style={styles.field}>
                                <label style={styles.label}>PROPERTY ADDRESS</label>
                                <input style={styles.input} name="propertyAddress" placeholder="Full address including city and state" value={formData.propertyAddress} onChange={handleChange} required />
                            </div>

                            <div style={styles.grid2}>
                                <div style={styles.field}>
                                    <label style={styles.label}>PRICE (₹)</label>
                                    <input style={styles.input} name="propertyAmt" type="number" placeholder="e.g. 15000" value={formData.propertyAmt} onChange={handleChange} required />
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>CONTACT NUMBER</label>
                                    <input style={styles.input} name="contactNumber" type="tel" placeholder="Your phone number" value={formData.contactNumber} onChange={handleChange} required />
                                </div>
                            </div>

                            <div style={styles.field}>
                                <label style={styles.label}>DESCRIPTION</label>
                                <textarea style={{ ...styles.input, height: "120px", resize: "vertical" }} name="additionalInfo" placeholder="Describe the property — amenities, nearby locations, special features..." value={formData.additionalInfo} onChange={handleChange} />
                            </div>

                            <div style={styles.sectionLabel}>PROPERTY IMAGES</div>
                            <div style={styles.divider} />

                            <div style={styles.uploadArea}>
                                <input type="file" multiple accept="image/*" onChange={handleImages} id="imgUpload" style={{ display: "none" }} />
                                <label htmlFor="imgUpload" style={styles.uploadLabel}>
                                    <div style={styles.uploadIcon}>📸</div>
                                    <div style={styles.uploadText}>Click to upload images</div>
                                    <div style={styles.uploadSubtext}>JPG, PNG, WEBP — Max 10 images, 10MB each</div>
                                </label>
                            </div>
                            {/* Document Upload */}
                            <div style={styles.sectionLabel}>OWNERSHIP DOCUMENTS (OPTIONAL)</div>
                            <div style={styles.divider} />

                            <div style={{ ...styles.uploadArea, borderColor: "#1B3A6B" }}>
                                <input
                                    type="file"
                                    multiple
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={handleDocuments}
                                    id="docUpload"
                                    style={{ display: "none" }}
                                />
                                <label htmlFor="docUpload" style={styles.uploadLabel}>
                                    <div style={styles.uploadIcon}>📄</div>
                                    <div style={styles.uploadText}>Upload Ownership Proof</div>
                                    <div style={styles.uploadSubtext}>
                                        Property deed, rent agreement, or government ID — PDF or image, max 5 files
                                    </div>
                                </label>
                            </div>

                            {docNames.length > 0 && (
                                <div style={{ marginTop: "12px" }}>
                                    {docNames.map((name, i) => (
                                        <div key={i} style={styles.docItem}>
                                            <span>📄 {name}</span>
                                            <span style={{ color: "#2E7D32", fontWeight: 600 }}>✓ Ready</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {previews.length > 0 && (
                                <div style={styles.previewGrid}>
                                    {previews.map((src, i) => (
                                        <div key={i} style={styles.previewWrap}>
                                            <img src={src} alt={`preview-${i}`} style={styles.previewImg} />
                                            <button type="button" style={styles.removeBtn} onClick={() => removeImage(i)}>✕</button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {images.length > 0 && (
                                <p style={styles.imgCount}>✅ {images.length} image(s) selected</p>
                            )}

                            <button style={styles.btnSubmit} type="submit" disabled={loading}>
                                {loading ? "Uploading & Submitting..." : "Submit for Approval →"}
                            </button>
                            </div>
                            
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
    notice: {
        display: "flex", alignItems: "center", gap: "12px",
        background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.3)",
        borderLeft: "4px solid #C9A84C", borderRadius: "10px",
        padding: "14px 20px", marginBottom: "28px",
    },
    noticeIcon: { fontSize: "18px" },
    noticeText: { color: "#C9A84C", fontSize: "14px", fontWeight: 500 },
    formCard: { background: "#fff", borderRadius: "16px", padding: "40px", boxShadow: "0 4px 24px rgba(27,58,107,0.10)", border: "1px solid #F0EDE8" },
    sectionLabel: { fontSize: "11px", fontWeight: 700, color: "#1B3A6B", letterSpacing: "2px", marginBottom: "8px" },
    divider: { height: "2px", background: "linear-gradient(90deg, #C9A84C, transparent)", marginBottom: "24px" },
    grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" },
    field: { marginBottom: "20px" },
    label: { display: "block", fontSize: "11px", fontWeight: 700, color: "#1B3A6B", marginBottom: "8px", letterSpacing: "1px" },
    input: { width: "100%", padding: "13px 16px", border: "2px solid #E8E4DD", borderRadius: "10px", fontSize: "14px", outline: "none", color: "#2C2C2C", background: "#FAFAF8", boxSizing: "border-box" },
    uploadArea: { border: "2px dashed #C9A84C", borderRadius: "12px", padding: "40px", textAlign: "center", cursor: "pointer", background: "rgba(201,168,76,0.04)", marginBottom: "16px" },
    uploadLabel: { cursor: "pointer", display: "block" },
    uploadIcon: { fontSize: "40px", marginBottom: "12px" },
    uploadText: { color: "#1B3A6B", fontWeight: 700, fontSize: "16px", marginBottom: "6px" },
    uploadSubtext: { color: "#8A8A8A", fontSize: "13px" },
    previewGrid: { display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" },
    previewWrap: { position: "relative" },
    previewImg: { width: "96px", height: "96px", objectFit: "cover", borderRadius: "10px", border: "2px solid #E8E4DD" },
    removeBtn: { position: "absolute", top: "-8px", right: "-8px", background: "#C62828", color: "#fff", border: "none", borderRadius: "50%", width: "22px", height: "22px", fontSize: "12px", cursor: "pointer", fontWeight: 700 },
    imgCount: { color: "#2E7D32", fontSize: "14px", fontWeight: 600, marginBottom: "24px" },
    btnSubmit: { width: "100%", padding: "15px", background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)", color: "#fff", border: "none", borderRadius: "10px", fontSize: "16px", fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 16px rgba(27,58,107,0.3)" },
    docItem: {
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "10px 14px", background: "#F8F6F2", borderRadius: "8px",
        marginBottom: "8px", fontSize: "13px", color: "#1B3A6B",
        border: "1px solid #E8E4DD",
    },

};

export default AddProperty;