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
    const [formData, setFormData] = useState({
        propertyType: "House",
        propertyAdType: "Rent",
        propertyAddress: "",
        propertyAmt: "",
        contactNumber: "",
        additionalInfo: "",
    });

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleImages = (e) => {
        const newFiles = Array.from(e.target.files);
        const updatedFiles = [...images, ...newFiles];

        if (updatedFiles.length > 10) {
            toast.error("Maximum 10 images allowed");
            return;
        }

        setImages(updatedFiles);
        setPreviews(updatedFiles.map((f) => URL.createObjectURL(f)));
        toast.info(`${updatedFiles.length} image(s) selected`);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (images.length === 0) { toast.error("Please upload at least one image"); return; }

        setLoading(true);
        try {
            const form = new FormData();
            form.append("propertyType", formData.propertyType);
            form.append("propertyAdType", formData.propertyAdType);
            form.append("propertyAddress", formData.propertyAddress);
            form.append("propertyAmt", formData.propertyAmt);
            form.append("contactNumber", formData.contactNumber);
            form.append("additionalInfo", formData.additionalInfo);

            // Append each image individually
            images.forEach((img) => {
                form.append("images", img);
            });

            // Debug - check what's being sent
            console.log("Total images being sent:", images.length);
            for (let pair of form.entries()) {
                console.log(pair[0], pair[1]);
            }

            await API.post("/properties", form, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            toast.success("Property submitted! Waiting for admin approval.");
            navigate("/my-properties");
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to add property");
        } finally {
            setLoading(false);
        }
    };
    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>
                <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>
                    ← Back to Dashboard
                </button>
                <h2 style={styles.pageTitle}>Add New Property</h2>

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
                                    placeholder="Full address..."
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
                                    placeholder="e.g. 15000"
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
                                    placeholder="Your phone number"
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
                                    placeholder="Describe the property..."
                                    value={formData.additionalInfo}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Image Upload */}
                            <div style={{ ...styles.field, gridColumn: "1 / -1" }}>
                                <label style={styles.label}>Property Images</label>
                                <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handleImages}
                                    style={styles.fileInput}
                                />

                                {/* Show count and clear button */}
                                {images.length > 0 && (
                                    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "8px" }}>
                                        <span style={{ color: "#2e7d32", fontWeight: 600, fontSize: "14px" }}>
                                            ✅ {images.length} image(s) selected
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => { setImages([]); setPreviews([]); }}
                                            style={{
                                                background: "#ffebee", color: "#c62828", border: "none",
                                                borderRadius: "6px", padding: "4px 12px", fontSize: "13px",
                                                fontWeight: 600, cursor: "pointer",
                                            }}
                                        >
                                            Clear All
                                        </button>
                                    </div>
                                )}
                                {previews.length > 0 && (
                                    <div style={styles.previews}>
                                        {previews.map((src, i) => (
                                            <img key={i} src={src} alt={`preview-${i}`} style={styles.previewImg} />
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div style={{
                            background: "#fff8e1", border: "1px solid #ffe082",
                            borderRadius: "8px", padding: "12px 16px",
                            marginBottom: "16px", fontSize: "14px", color: "#f57c00",
                        }}>
                            ⚠️ Your property will be reviewed by admin before it goes live on the listing page.
                        </div>
                        <button style={styles.btnSubmit} type="submit" disabled={loading}>
                            {loading ? "Uploading..." : "Submit for Approval"}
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
    previewImg: { width: "90px", height: "90px", objectFit: "cover", borderRadius: "8px", border: "2px solid #ddd" },
    btnSubmit: {
        width: "100%", padding: "14px", background: "#1a73e8", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 700,
        fontSize: "16px", cursor: "pointer",
    },
};

export default AddProperty;