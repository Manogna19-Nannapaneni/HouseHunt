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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await API.put(`/properties/${id}`, formData);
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
    btnSubmit: {
        width: "100%", padding: "14px", background: "#1a73e8", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 700,
        fontSize: "16px", cursor: "pointer",
    },
};

export default EditProperty;