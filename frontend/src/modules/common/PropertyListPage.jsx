import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const PropertyListPage = () => {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [filters, setFilters] = useState({
        propertyType: searchParams.get("propertyType") || "",
        propertyAdType: searchParams.get("type") || "",
        location: searchParams.get("location") || "",
        minPrice: "",
        maxPrice: "",
    });

    useEffect(() => {
        fetchProperties();
    }, []);

    const fetchProperties = async (f = filters) => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (f.propertyType) params.append("propertyType", f.propertyType);
            if (f.propertyAdType) params.append("propertyAdType", f.propertyAdType);
            if (f.location) params.append("location", f.location);
            if (f.minPrice) params.append("minPrice", f.minPrice);
            if (f.maxPrice) params.append("maxPrice", f.maxPrice);
            const { data } = await API.get(`/properties?${params.toString()}`);
            setProperties(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) =>
        setFilters({ ...filters, [e.target.name]: e.target.value });

    const handleSearch = () => fetchProperties(filters);

    const handleReset = () => {
        const reset = { propertyType: "", propertyAdType: "", location: "", minPrice: "", maxPrice: "" };
        setFilters(reset);
        fetchProperties(reset);
    };

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />

            <div style={styles.container}>
                <h2 style={styles.pageTitle}>Browse Properties</h2>

                {/* Filters */}
                <div style={styles.filterBox}>
                    <div style={styles.filterGrid}>
                        <div style={styles.filterField}>
                            <label style={styles.label}>Location</label>
                            <input
                                style={styles.input}
                                name="location"
                                placeholder="City or area..."
                                value={filters.location}
                                onChange={handleFilterChange}
                            />
                        </div>
                        <div style={styles.filterField}>
                            <label style={styles.label}>Property Type</label>
                            <select style={styles.input} name="propertyType" value={filters.propertyType} onChange={handleFilterChange}>
                                <option value="">All Types</option>
                                <option>House</option>
                                <option>Apartment</option>
                                <option>Villa</option>
                                <option>Commercial</option>
                            </select>
                        </div>
                        <div style={styles.filterField}>
                            <label style={styles.label}>Listing Type</label>
                            <select style={styles.input} name="propertyAdType" value={filters.propertyAdType} onChange={handleFilterChange}>
                                <option value="">Rent & Sale</option>
                                <option>Rent</option>
                                <option>Sale</option>
                            </select>
                        </div>
                        <div style={styles.filterField}>
                            <label style={styles.label}>Min Price (₹)</label>
                            <input
                                style={styles.input}
                                name="minPrice"
                                type="number"
                                placeholder="0"
                                value={filters.minPrice}
                                onChange={handleFilterChange}
                            />
                        </div>
                        <div style={styles.filterField}>
                            <label style={styles.label}>Max Price (₹)</label>
                            <input
                                style={styles.input}
                                name="maxPrice"
                                type="number"
                                placeholder="Any"
                                value={filters.maxPrice}
                                onChange={handleFilterChange}
                            />
                        </div>
                    </div>
                    <div style={styles.filterActions}>
                        <button style={styles.btnSearch} onClick={handleSearch}>Search</button>
                        <button style={styles.btnReset} onClick={handleReset}>Reset</button>
                    </div>
                </div>

                {/* Results Count */}
                <p style={styles.resultCount}>
                    {loading ? "Searching..." : `${properties.length} properties found`}
                </p>

                {/* Property Grid */}
                {loading ? (
                    <p style={{ textAlign: "center", color: "#888", marginTop: "40px" }}>Loading properties...</p>
                ) : properties.length === 0 ? (
                    <div style={styles.empty}>
                        <div style={{ fontSize: "48px", marginBottom: "16px" }}>🏠</div>
                        <p>No properties found. Try adjusting your filters.</p>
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
                                    <span style={styles.typeBadge}>{p.propertyType}</span>
                                    <h4 style={styles.address}>{p.propertyAddress}</h4>
                                    <p style={styles.price}>₹ {p.propertyAmt?.toLocaleString()}</p>
                                    <button style={styles.btnView} onClick={() => navigate(`/properties/${p._id}`)}>
                                        View Details →
                                    </button>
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
    pageTitle: { fontSize: "26px", fontWeight: 700, color: "#1a1a1a", marginBottom: "24px" },
    filterBox: {
        background: "#fff", borderRadius: "12px", padding: "24px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: "28px",
    },
    filterGrid: {
        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
        gap: "16px", marginBottom: "16px",
    },
    filterField: { display: "flex", flexDirection: "column" },
    label: { fontSize: "13px", fontWeight: 600, color: "#555", marginBottom: "6px" },
    input: {
        padding: "10px 12px", border: "1px solid #ddd", borderRadius: "8px",
        fontSize: "14px", outline: "none", color: "#333",
    },
    filterActions: { display: "flex", gap: "12px" },
    btnSearch: {
        padding: "10px 28px", background: "#1a73e8", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
    btnReset: {
        padding: "10px 28px", background: "#f5f5f5", color: "#555",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
    resultCount: { color: "#666", fontSize: "14px", marginBottom: "20px" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "24px" },
    card: {
        background: "#fff", borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)", overflow: "hidden",
    },
    imgWrap: { position: "relative", height: "190px", background: "#f5f5f5" },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "52px" },
    adBadge: {
        position: "absolute", top: "12px", right: "12px",
        color: "#fff", padding: "4px 12px", borderRadius: "20px",
        fontSize: "12px", fontWeight: 700,
    },
    cardBody: { padding: "16px" },
    typeBadge: {
        display: "inline-block", background: "#e8f0fe", color: "#1a73e8",
        padding: "3px 10px", borderRadius: "20px", fontSize: "12px",
        fontWeight: 600, marginBottom: "8px",
    },
    address: { fontWeight: 700, fontSize: "15px", color: "#1a1a1a", marginBottom: "6px" },
    price: { color: "#2e7d32", fontWeight: 700, fontSize: "17px", marginBottom: "14px" },
    btnView: {
        width: "100%", padding: "10px", background: "#1a73e8", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
    empty: {
        textAlign: "center", padding: "60px", color: "#888",
        background: "#fff", borderRadius: "12px",
    },
};

export default PropertyListPage;