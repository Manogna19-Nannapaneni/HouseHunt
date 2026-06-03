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
        propertyType: "House",
        propertyAdType: "Rent",
        propertyAddress: "",
        propertyAmt: "",
        contactNumber: "",
        additionalInfo: "",
    });

    useEffect(() => {
        const fetchProperty = async () => {
            try {
                const { data } = await API.get(`/properties/${id}`);
                setFormData({
                    propertyType: data.propertyType,
                    propertyAdType: data.propertyAdType,
                    propertyAddress: data.propertyAddress,
                    propertyAmt: data.propertyAmt,
                    contactNumber: data.contactNumber,
                    additionalInfo: data.additionalInfo || "",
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

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleNewImages = (e) => {
        const files = Array.from(e.target.files);
        const updated = [...newImages, ...files];
        if (updated.length + existingImages.length > 10) {
            toast.error("Maximum 10 images allowed total");
            return;
        }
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
            // First update the text fields
            await API.put(`/properties/${id}`, formData);

            // If new images selected, upload them too
            if (newImages.length > 0) {
                const form = new FormData();
                Object.keys(formData).forEach((key) => form.append(key, formData[key]));
                newImages.forEach((img) => form.append("images", img));
                await API.put(`/properties/${id}/images`, form, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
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
        <div style={{ fontFamily: "Inter, sans-serif" }}>
            <Navbar />
            <p style={{ textAlign: "center", marginTop: "80px", color: "#888" }}>Loading...</p>
        </div>
    );

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>
                <button style={styles.backBtn} onClick={() => navigate("/my-properties")}>
                    ← Back to My Properties
                </button>
                <h2 style={styles.pageTitle}>Edit Property</h2>

                <div style={styles.formCard}>
                    <form onSubmit={handleSubmit}>
                        <div style={styles.grid}>
                            <div style={styles.field}>
                                <label style={styles.label}>Property Type</label>
                                <select style={styles.input} name="propertyType" value={formData.propertyType} onChange={handleChange}>
                                    <option>House</option>
                                    <option>Apartment</option>
                                    <option>Villa</option>
                                    <option>Commercial</option>
                                </select>
                            </div>

                            <div style={styles.field}>
                                <label style={styles.label}>Listing Type</label>
                                <select style={styles.input} name="propertyAdType" value={formData.propertyAdType} onChange={handleChange}>
                                    <option>Rent</option>
                                    <option>Sale</option>
                                </select>
                            </div>

                            <div style={{ ...styles.field, gridColumn: "1 / -1" }}>
                                <label style={styles.label}>Property Address</label>
                                <input
                                    style={styles.input}
                                    name="propertyAddress"
                                    value={formData.propertyAddress}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div style={styles.field}>
                                <label style={styles.label}>Price (₹)</label>
                                <input
                                    style={styles.input}
                                    name="propertyAmt"
                                    type="number"
                                    value={formData.propertyAmt}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div style={styles.field}>
                                <label style={styles.label}>Contact Number</label>
                                <input
                                    style={styles.input}
                                    name="contactNumber"
                                    type="tel"
                                    value={formData.contactNumber}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div style={{ ...styles.field, gridColumn: "1 / -1" }}>
                                <label style={styles.label}>Description</label>
                                <textarea
                                    style={{ ...styles.input, height: "100px", resize: "vertical" }}
                                    name="additionalInfo"
                                    value={formData.additionalInfo}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Existing Images */}
                            <div style={{ ...styles.field, gridColumn: "1 / -1" }}>
                                <label style={styles.label}>
                                    Current Images ({existingImages.length})
                                </label>
                                {existingImages.length > 0 ? (
                                    <div style={styles.previews}>
                                        {existingImages.map((img, i) => (
                                            <div key={i} style={styles.previewWrap}>
                                                <img
                                                    src={img.imageUrl}
                                                    alt={`existing-${i}`}
                                                    style={styles.previewImg}
                                                />
                                                <div style={styles.existingLabel}>Saved</div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{ color: "#888", fontSize: "14px" }}>No existing images</p>
                                )}
                            </div>

                            {/* Add New Images */}
                            <div style={{ ...styles.field, gridColumn: "1 / -1" }}>
                                <label style={styles.label}>Add New Images</label>
                                <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handleNewImages}
                                    style={styles.fileInput}
                                />
                                {newImages.length > 0 && (
                                    <>
                                        <p style={{ color: "#2e7d32", fontWeight: 600, fontSize: "14px", marginTop: "8px" }}>
                                            ✅ {newImages.length} new image(s) selected
                                        </p>
                                        <div style={styles.previews}>
                                            {newPreviews.map((src, i) => (
                                                <div key={i} style={styles.previewWrap}>
                                                    <img src={src} alt={`new-${i}`} style={styles.previewImg} />
                                                    <button
                                                        type="button"
                                                        style={styles.removeBtn}
                                                        onClick={() => removeNewImage(i)}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        <button style={styles.btnSubmit} type="submit" disabled={loading}>
                            {loading ? "Saving..." : "Save Changes"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: "800px", margin: "0 auto", padding: "40px 20px" },
    backBtn: {
        background: "none", border: "none", color: "#1a73e8",
        fontWeight: 600, fontSize: "15px", cursor: "pointer", marginBottom: "16px", padding: 0,
    },
    pageTitle: { fontSize: "26px", fontWeight: 700, color: "#1a1a1a", marginBottom: "24px" },
    formCard: {
        background: "#fff", borderRadius: "12px", padding: "32px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    },
    grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "24px" },
    field: { display: "flex", flexDirection: "column" },
    label: { fontSize: "13px", fontWeight: 600, color: "#555", marginBottom: "6px" },
    input: {
        padding: "10px 14px", border: "1px solid #ddd", borderRadius: "8px",
        fontSize: "14px", outline: "none", color: "#333",
    },
    fileInput: { padding: "10px 0", fontSize: "14px" },
    previews: { display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "12px" },
    previewWrap: { position: "relative" },
    previewImg: {
        width: "90px", height: "90px", objectFit: "cover",
        borderRadius: "8px", border: "2px solid #ddd",
    },
    existingLabel: {
        position: "absolute", bottom: "4px", left: "0", right: "0",
        textAlign: "center", background: "rgba(0,0,0,0.5)", color: "#fff",
        fontSize: "10px", fontWeight: 600, borderRadius: "0 0 6px 6px",
        padding: "2px 0",
    },
    removeBtn: {
        position: "absolute", top: "-6px", right: "-6px",
        background: "#ff4d4f", color: "#fff", border: "none",
        borderRadius: "50%", width: "20px", height: "20px",
        fontSize: "11px", cursor: "pointer", fontWeight: 700,
    },
    btnSubmit: {
        width: "100%", padding: "14px", background: "#1a73e8", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 700,
        fontSize: "16px", cursor: "pointer",
    },
};

export default EditProperty;