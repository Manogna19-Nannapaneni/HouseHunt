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
    const [errors, setErrors] = useState({});

    // Separate document uploads for each type
    const [uploadedDocs, setUploadedDocs] = useState({
        saleDeed: null,
        aadhaar: null,
        taxReceipt: null,
        encumbrance: null,
        noc: null,
    });

    const [formData, setFormData] = useState({
        propertyType: "House",
        propertyAdType: "Rent",
        propertyAddress: "",
        propertyAmt: "",
        contactNumber: "",
        additionalInfo: "",
        area: "",
        furnishing: "Unfurnished",
        facing: "",
        floorNumber: "",
        totalFloors: "",
        parking: "No",
        availableFrom: "",
        amenities: [],
    });

    const amenitiesList = [
        "Lift", "Security", "Power Backup", "Swimming Pool",
        "Gym", "Club House", "Park", "CCTV", "Internet",
        "Gas Pipeline", "Water Supply 24/7", "Covered Parking",
        "Visitor Parking", "Rainwater Harvesting", "Maintenance Staff",
        "Modular Kitchen", "Wooden Flooring", "Air Conditioning",
        "Geyser / Water Heater", "Intercom", "Fire Safety",
        "Children Play Area", "Jogging Track", "Terrace Access",
        "Solar Power", "Bore Well", "Vastu Compliant", "Servant Room",
    ];

    // Documents required based on listing type
    const getRequiredDocs = (adType, propType) => {
        const common = [
            {
                key: "saleDeed",
                icon: "📜",
                label: "Sale Deed / Title Deed",
                desc: "Legal document proving ownership of the property",
                required: true,
            },
            {
                key: "aadhaar",
                icon: "🪪",
                label: "Aadhaar Card of Owner",
                desc: "Identity proof — name must match the Sale Deed",
                required: true,
            },
        ];

        const taxReceipt = {
            key: "taxReceipt",
            icon: "🧾",
            label: "Property Tax Receipt",
            desc: "Latest property tax receipt from municipal corporation",
            required: true,
        };

        const encumbrance = {
            key: "encumbrance",
            icon: "📋",
            label: "Encumbrance Certificate",
            desc: "Proves no legal disputes or loans on property",
            required: true,
        };

        const noc = {
            key: "noc",
            icon: "🏢",
            label: "NOC from Housing Society",
            desc: "Society approval required for apartments",
            required: propType === "Apartment",
        };

        if (adType === "Sale") {
            return [...common, taxReceipt, encumbrance];
        }
        if (adType === "Rent") {
            return [...common, taxReceipt, ...(propType === "Apartment" ? [noc] : [])];
        }
        if (adType === "Lease") {
            return [...common, taxReceipt, encumbrance, ...(propType === "Apartment" ? [noc] : [])];
        }
        return common;
    };

    const requiredDocs = getRequiredDocs(formData.propertyAdType, formData.propertyType);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
    };

    const handleAmenityToggle = (amenity) => {
        const current = formData.amenities;
        if (current.includes(amenity)) {
            setFormData({ ...formData, amenities: current.filter((a) => a !== amenity) });
        } else {
            setFormData({ ...formData, amenities: [...current, amenity] });
        }
    };

    const handleImages = (e) => {
        const newFiles = Array.from(e.target.files);
        const updated = [...images, ...newFiles];
        if (updated.length > 10) { toast.error("Maximum 10 images allowed"); return; }
        setImages(updated);
        setPreviews(updated.map((f) => URL.createObjectURL(f)));
        setErrors({ ...errors, images: "" });
        toast.info(`${updated.length} image(s) selected`);
    };

    const removeImage = (index) => {
        const updated = images.filter((_, i) => i !== index);
        setImages(updated);
        setPreviews(updated.map((f) => URL.createObjectURL(f)));
    };

    const handleDocUpload = (key, e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploadedDocs({ ...uploadedDocs, [key]: file });
        setErrors({ ...errors, [key]: "" });
        toast.info(`${file.name} selected`);
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.propertyAddress.trim()) newErrors.propertyAddress = "Property address is required";
        if (!formData.propertyAmt) newErrors.propertyAmt = "Price is required";
        if (!formData.contactNumber.trim()) newErrors.contactNumber = "Contact number is required";
        if (!formData.area) newErrors.area = "Area is required";
        if (!formData.availableFrom) newErrors.availableFrom = "Available from date is required";
        if (images.length === 0) newErrors.images = "At least one image is required";

        // Validate each required document
        requiredDocs.forEach((doc) => {
            if (doc.required && !uploadedDocs[doc.key]) {
                newErrors[doc.key] = `${doc.label} is required`;
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) {
            toast.error("Please fill all required fields and upload all documents");
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }
        setLoading(true);
        try {
            const form = new FormData();
            Object.keys(formData).forEach((key) => {
                if (key === "amenities") {
                    form.append(key, JSON.stringify(formData[key]));
                } else {
                    form.append(key, formData[key]);
                }
            });
            images.forEach((img) => form.append("images", img));
            const { data: newProperty } = await API.post("/properties", form, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            // Upload documents
            const docForm = new FormData();
            let hasDoc = false;
            Object.entries(uploadedDocs).forEach(([key, file]) => {
                if (file) {
                    docForm.append("documents", file);
                    hasDoc = true;
                }
            });
            if (hasDoc) {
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
                        Fields marked with <span style={{ color: "#C62828", fontWeight: 700 }}>*</span> are mandatory. Documents required will change based on your listing type.
                    </span>
                </div>

                <div style={styles.formCard}>
                    <form onSubmit={handleSubmit}>

                        {/* Section 1 - Basic Info */}
                        <div style={styles.sectionLabel}>BASIC INFORMATION</div>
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
                                    <option value="Rent">Rent</option>
                                    <option value="Sale">Sale</option>
                                    <option value="Lease">Lease</option>
                                </select>
                            </div>
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>PROPERTY ADDRESS <span style={styles.required}>*</span></label>
                            <input
                                style={{ ...styles.input, borderColor: errors.propertyAddress ? "#C62828" : "#E8E4DD" }}
                                name="propertyAddress"
                                placeholder="Full address including city, area and state"
                                value={formData.propertyAddress}
                                onChange={handleChange}
                            />
                            {errors.propertyAddress && <p style={styles.errorMsg}>⚠ {errors.propertyAddress}</p>}
                        </div>

                        <div style={styles.grid2}>
                            <div style={styles.field}>
                                <label style={styles.label}>PRICE (₹) <span style={styles.required}>*</span></label>
                                <input
                                    style={{ ...styles.input, borderColor: errors.propertyAmt ? "#C62828" : "#E8E4DD" }}
                                    name="propertyAmt" type="number" placeholder="e.g. 15000"
                                    value={formData.propertyAmt} onChange={handleChange}
                                />
                                {errors.propertyAmt && <p style={styles.errorMsg}>⚠ {errors.propertyAmt}</p>}
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>CONTACT NUMBER <span style={styles.required}>*</span></label>
                                <input
                                    style={{ ...styles.input, borderColor: errors.contactNumber ? "#C62828" : "#E8E4DD" }}
                                    name="contactNumber" type="tel" placeholder="Your phone number"
                                    value={formData.contactNumber} onChange={handleChange}
                                />
                                {errors.contactNumber && <p style={styles.errorMsg}>⚠ {errors.contactNumber}</p>}
                            </div>
                        </div>

                        {/* Section 2 - Property Details */}
                        <div style={styles.sectionLabel}>PROPERTY DETAILS</div>
                        <div style={styles.divider} />

                        <div style={styles.grid3}>
                            <div style={styles.field}>
                                <label style={styles.label}>AREA (SQ FT) <span style={styles.required}>*</span></label>
                                <input
                                    style={{ ...styles.input, borderColor: errors.area ? "#C62828" : "#E8E4DD" }}
                                    name="area" type="number" placeholder="e.g. 1200"
                                    value={formData.area} onChange={handleChange}
                                />
                                {errors.area && <p style={styles.errorMsg}>⚠ {errors.area}</p>}
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>FURNISHING STATUS</label>
                                <select style={styles.input} name="furnishing" value={formData.furnishing} onChange={handleChange}>
                                    <option value="Unfurnished">Unfurnished</option>
                                    <option value="Semi Furnished">Semi Furnished</option>
                                    <option value="Fully Furnished">Fully Furnished</option>
                                </select>
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>FACING</label>
                                <select style={styles.input} name="facing" value={formData.facing} onChange={handleChange}>
                                    <option value="">Select Facing</option>
                                    <option value="North">North</option>
                                    <option value="South">South</option>
                                    <option value="East">East</option>
                                    <option value="West">West</option>
                                    <option value="North-East">North-East</option>
                                    <option value="North-West">North-West</option>
                                    <option value="South-East">South-East</option>
                                    <option value="South-West">South-West</option>
                                </select>
                            </div>
                        </div>

                        <div style={styles.grid3}>
                            <div style={styles.field}>
                                <label style={styles.label}>FLOOR NUMBER</label>
                                <input style={styles.input} name="floorNumber" type="number" placeholder="e.g. 3" value={formData.floorNumber} onChange={handleChange} />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>TOTAL FLOORS</label>
                                <input style={styles.input} name="totalFloors" type="number" placeholder="e.g. 10" value={formData.totalFloors} onChange={handleChange} />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>PARKING</label>
                                <select style={styles.input} name="parking" value={formData.parking} onChange={handleChange}>
                                    <option value="No">No Parking</option>
                                    <option value="Two Wheeler">Two Wheeler</option>
                                    <option value="Four Wheeler">Four Wheeler</option>
                                    <option value="Both">Both</option>
                                </select>
                            </div>
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>AVAILABLE FROM <span style={styles.required}>*</span></label>
                            <input
                                style={{ ...styles.input, borderColor: errors.availableFrom ? "#C62828" : "#E8E4DD" }}
                                name="availableFrom" type="date"
                                min={new Date().toISOString().split("T")[0]}
                                value={formData.availableFrom} onChange={handleChange}
                            />
                            {errors.availableFrom && <p style={styles.errorMsg}>⚠ {errors.availableFrom}</p>}
                        </div>

                        {/* Section 3 - Amenities */}
                        <div style={styles.sectionLabel}>AMENITIES</div>
                        <div style={styles.divider} />

                        <div style={styles.amenitiesGrid}>
                            {amenitiesList.map((amenity) => (
                                <div
                                    key={amenity}
                                    style={{
                                        ...styles.amenityItem,
                                        background: formData.amenities.includes(amenity) ? "#1B3A6B" : "#fff",
                                        color: formData.amenities.includes(amenity) ? "#fff" : "#2C2C2C",
                                        border: formData.amenities.includes(amenity) ? "2px solid #1B3A6B" : "2px solid #E8E4DD",
                                    }}
                                    onClick={() => handleAmenityToggle(amenity)}
                                >
                                    {formData.amenities.includes(amenity) ? "✓ " : ""}{amenity}
                                </div>
                            ))}
                        </div>
                        {formData.amenities.length > 0 && (
                            <p style={styles.amenityCount}>✅ {formData.amenities.length} amenit{formData.amenities.length > 1 ? "ies" : "y"} selected</p>
                        )}

                        {/* Section 4 - Description */}
                        <div style={styles.sectionLabel}>DESCRIPTION</div>
                        <div style={styles.divider} />
                        <div style={styles.field}>
                            <textarea
                                style={{ ...styles.input, height: "120px", resize: "vertical" }}
                                name="additionalInfo"
                                placeholder="Describe the property — nearby landmarks, special features, any additional details..."
                                value={formData.additionalInfo}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Section 5 - Images */}
                        <div style={styles.sectionLabel}>PROPERTY IMAGES <span style={styles.required}>*</span></div>
                        <div style={styles.divider} />

                        <div style={{
                            ...styles.uploadArea,
                            borderColor: errors.images ? "#C62828" : images.length > 0 ? "#2E7D32" : "#C9A84C",
                        }}>
                            <input type="file" multiple accept="image/*" onChange={handleImages} id="imgUpload" style={{ display: "none" }} />
                            <label htmlFor="imgUpload" style={styles.uploadLabel}>
                                <div style={styles.uploadIcon}>📸</div>
                                <div style={styles.uploadText}>Click to upload images</div>
                                <div style={styles.uploadSubtext}>JPG, PNG, WEBP — Max 10 images, 10MB each</div>
                            </label>
                        </div>
                        {errors.images && <p style={styles.errorMsg}>⚠ {errors.images}</p>}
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
                        {images.length > 0 && <p style={styles.imgCount}>✅ {images.length} image(s) selected</p>}

                        {/* Section 6 - Documents */}
                        <div style={styles.sectionLabel}>
                            OWNERSHIP DOCUMENTS <span style={styles.required}>*</span>
                        </div>
                        <div style={styles.divider} />

                        {/* Dynamic document info based on listing type */}
                        <div style={styles.docInfoBox}>
                            <p style={styles.docInfoTitle}>
                                Required documents for <strong>{formData.propertyAdType}</strong>
                                {formData.propertyType === "Apartment" ? " (Apartment)" : ""}:
                            </p>
                            <p style={styles.docInfoSubtitle}>
                                Upload each document separately in the boxes below.
                            </p>
                        </div>

                        <div style={styles.docGrid}>
                            {requiredDocs.map((doc) => (
                                <div
                                    key={doc.key}
                                    style={{
                                        ...styles.docCard,
                                        borderColor: errors[doc.key] ? "#C62828" :
                                            uploadedDocs[doc.key] ? "#2E7D32" : "#E8E4DD",
                                        background: uploadedDocs[doc.key] ? "#F0FFF4" : "#FAFAF8",
                                    }}
                                >
                                    <div style={styles.docCardTop}>
                                        <span style={styles.docCardIcon}>{doc.icon}</span>
                                        <div style={{ flex: 1 }}>
                                            <div style={styles.docCardLabel}>
                                                {doc.label}
                                                {doc.required && <span style={styles.required}> *</span>}
                                            </div>
                                            <div style={styles.docCardDesc}>{doc.desc}</div>
                                        </div>
                                    </div>

                                    {uploadedDocs[doc.key] ? (
                                        <div style={styles.docUploaded}>
                                            <span style={styles.docUploadedName}>
                                                ✅ {uploadedDocs[doc.key].name}
                                            </span>
                                            <button
                                                type="button"
                                                style={styles.docRemoveBtn}
                                                onClick={() => setUploadedDocs({ ...uploadedDocs, [doc.key]: null })}
                                            >
                                                Change
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <input
                                                type="file"
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                onChange={(e) => handleDocUpload(doc.key, e)}
                                                id={`doc_${doc.key}`}
                                                style={{ display: "none" }}
                                            />
                                            <label htmlFor={`doc_${doc.key}`} style={styles.docUploadBtn}>
                                                📎 Upload {doc.label}
                                            </label>
                                        </>
                                    )}
                                    {errors[doc.key] && <p style={styles.errorMsg}>⚠ {errors[doc.key]}</p>}
                                </div>
                            ))}
                        </div>

                        <button style={styles.btnSubmit} type="submit" disabled={loading}>
                            {loading ? "Uploading & Submitting..." : "Submit for Approval →"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

const styles = {
    banner: { background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)", padding: "40px 60px" },
    bannerInner: { maxWidth: "900px", margin: "0 auto" },
    backBtn: { background: "none", border: "none", color: "rgba(255,255,255,0.6)", fontSize: "14px", cursor: "pointer", padding: 0, marginBottom: "12px", display: "block" },
    bannerTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    bannerTitle: { fontSize: "28px", fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: "12px" },
    goldBar: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)" },
    container: { maxWidth: "900px", margin: "0 auto", padding: "40px 20px" },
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
    required: { color: "#C62828", fontSize: "14px" },
    divider: { height: "2px", background: "linear-gradient(90deg, #C9A84C, transparent)", marginBottom: "24px" },
    grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" },
    grid3: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px" },
    field: { marginBottom: "20px" },
    label: { display: "block", fontSize: "11px", fontWeight: 700, color: "#1B3A6B", marginBottom: "8px", letterSpacing: "1px" },
    input: { width: "100%", padding: "13px 16px", border: "2px solid #E8E4DD", borderRadius: "10px", fontSize: "14px", outline: "none", color: "#2C2C2C", background: "#FAFAF8", boxSizing: "border-box" },
    errorMsg: { color: "#C62828", fontSize: "12px", fontWeight: 600, marginTop: "6px" },
    amenitiesGrid: { display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "12px" },
    amenityItem: { padding: "8px 16px", borderRadius: "100px", cursor: "pointer", fontSize: "13px", fontWeight: 600, transition: "all 0.2s", userSelect: "none" },
    amenityCount: { color: "#2E7D32", fontSize: "13px", fontWeight: 600, marginBottom: "24px" },
    uploadArea: { border: "2px dashed", borderRadius: "12px", padding: "36px", textAlign: "center", background: "rgba(201,168,76,0.04)", marginBottom: "8px" },
    uploadLabel: { cursor: "pointer", display: "block" },
    uploadIcon: { fontSize: "40px", marginBottom: "12px" },
    uploadText: { color: "#1B3A6B", fontWeight: 700, fontSize: "16px", marginBottom: "6px" },
    uploadSubtext: { color: "#8A8A8A", fontSize: "13px" },
    previewGrid: { display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px", marginTop: "12px" },
    previewWrap: { position: "relative" },
    previewImg: { width: "96px", height: "96px", objectFit: "cover", borderRadius: "10px", border: "2px solid #E8E4DD" },
    removeBtn: { position: "absolute", top: "-8px", right: "-8px", background: "#C62828", color: "#fff", border: "none", borderRadius: "50%", width: "22px", height: "22px", fontSize: "12px", cursor: "pointer", fontWeight: 700 },
    imgCount: { color: "#2E7D32", fontSize: "14px", fontWeight: 600, marginBottom: "24px" },
    docInfoBox: { background: "#EEF2FF", borderRadius: "10px", padding: "14px 20px", marginBottom: "20px", border: "1px solid #C5D0E8" },
    docInfoTitle: { color: "#1B3A6B", fontSize: "14px", fontWeight: 600, marginBottom: "4px" },
    docInfoSubtitle: { color: "#6B6B6B", fontSize: "13px" },
    docGrid: { display: "flex", flexDirection: "column", gap: "14px", marginBottom: "24px" },
    docCard: {
        border: "2px solid", borderRadius: "12px", padding: "16px 20px",
        transition: "all 0.2s",
    },
    docCardTop: { display: "flex", alignItems: "flex-start", gap: "14px", marginBottom: "12px" },
    docCardIcon: { fontSize: "28px", flexShrink: 0 },
    docCardLabel: { fontWeight: 700, fontSize: "14px", color: "#1B3A6B", marginBottom: "4px" },
    docCardDesc: { color: "#6B6B6B", fontSize: "12px", lineHeight: 1.5 },
    docUploaded: { display: "flex", alignItems: "center", justifyContent: "space-between", background: "#E8F5E9", borderRadius: "8px", padding: "10px 14px" },
    docUploadedName: { color: "#2E7D32", fontSize: "13px", fontWeight: 600 },
    docRemoveBtn: { background: "none", border: "1px solid #2E7D32", color: "#2E7D32", borderRadius: "6px", padding: "4px 10px", fontSize: "12px", cursor: "pointer", fontWeight: 600 },
    docUploadBtn: {
        display: "inline-block", padding: "10px 20px",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        color: "#fff", borderRadius: "8px", cursor: "pointer",
        fontSize: "13px", fontWeight: 600,
    },
    btnSubmit: { width: "100%", padding: "15px", background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)", color: "#fff", border: "none", borderRadius: "10px", fontSize: "16px", fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 16px rgba(27,58,107,0.3)" },
};

export default AddProperty;