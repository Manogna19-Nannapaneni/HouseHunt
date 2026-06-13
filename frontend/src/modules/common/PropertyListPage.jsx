import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const PropertyListPage = () => {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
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
        fetchProperties(filters, 1);
    }, []);

    const fetchProperties = async (f = filters, page = currentPage) => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (f.propertyType) params.append("propertyType", f.propertyType);
            if (f.propertyAdType) params.append("propertyAdType", f.propertyAdType);
            if (f.location) params.append("location", f.location);
            if (f.minPrice) params.append("minPrice", f.minPrice);
            if (f.maxPrice) params.append("maxPrice", f.maxPrice);
            params.append("page", page);
            params.append("limit", 9);
            const { data } = await API.get(`/properties?${params.toString()}`);
            setProperties(data.properties || []);
            setCurrentPage(data.currentPage || 1);
            setTotalPages(data.totalPages || 1);
            setTotal(data.total || 0);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) =>
        setFilters({ ...filters, [e.target.name]: e.target.value });

    const handleSearch = () => {
        setCurrentPage(1);
        fetchProperties(filters, 1);
    };

    const handleReset = () => {
        const reset = { propertyType: "", propertyAdType: "", location: "", minPrice: "", maxPrice: "" };
        setFilters(reset);
        setCurrentPage(1);
        fetchProperties(reset, 1);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        fetchProperties(filters, page);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>

                {/* Page Header */}
                <div style={{ marginBottom: "28px" }}>
                    <p style={{ fontSize: "12px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" }}>EXPLORE</p>
                    <h2 style={styles.pageTitle}>Browse Properties</h2>
                    <div style={{ width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", marginTop: "12px" }} />
                </div>

                {/* Filters */}
                <div style={styles.filterBox}>
                    <div style={styles.filterGrid}>
                        <div style={styles.filterField}>
                            <label style={styles.label}>LOCATION</label>
                            <input
                                style={styles.input}
                                name="location"
                                placeholder="City or area..."
                                value={filters.location}
                                onChange={handleFilterChange}
                            />
                        </div>
                        <div style={styles.filterField}>
                            <label style={styles.label}>PROPERTY TYPE</label>
                            <select style={styles.input} name="propertyType" value={filters.propertyType} onChange={handleFilterChange}>
                                <option value="">All Types</option>
                                <option>House</option>
                                <option>Apartment</option>
                                <option>Villa</option>
                                <option>Commercial</option>
                            </select>
                        </div>
                        <div style={styles.filterField}>
                            <label style={styles.label}>LISTING TYPE</label>
                            <select style={styles.input} name="propertyAdType" value={filters.propertyAdType} onChange={handleFilterChange}>
                                <option value="">Rent & Sale</option>
                                <option>Rent</option>
                                <option>Sale</option>
                            </select>
                        </div>
                        <div style={styles.filterField}>
                            <label style={styles.label}>MIN PRICE (₹)</label>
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
                            <label style={styles.label}>MAX PRICE (₹)</label>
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
                        <button style={styles.btnSearch} onClick={handleSearch}>Search Properties</button>
                        <button style={styles.btnReset} onClick={handleReset}>Reset</button>
                    </div>
                </div>

                {/* Results Count */}
                <p style={styles.resultCount}>
                    {loading ? "Searching..." : `${total} properties found`}
                </p>

                {/* Property Grid */}
                {loading ? (
                    <div style={styles.grid}>
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} style={styles.skeleton}>
                                <div style={styles.skeletonImg} />
                                <div style={styles.skeletonBody}>
                                    <div style={styles.skeletonLine} />
                                    <div style={{ ...styles.skeletonLine, width: "60%" }} />
                                    <div style={{ ...styles.skeletonLine, width: "40%" }} />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : properties.length === 0 ? (
                    <div style={styles.empty}>
                        <div style={{ fontSize: "48px", marginBottom: "16px" }}>🏠</div>
                        <h3 style={{ color: "#1B3A6B", fontFamily: "'Playfair Display', serif", marginBottom: "8px" }}>No Properties Found</h3>
                        <p style={{ color: "#8A8A8A" }}>Try adjusting your filters to find more properties.</p>
                    </div>
                ) : (
                    <>
                        <div style={styles.grid}>
                            {properties.map((p) => (
                                <div
                                    key={p._id}
                                    style={styles.card}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = "translateY(-4px)";
                                        e.currentTarget.style.boxShadow = "0 12px 32px rgba(27,58,107,0.15)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = "translateY(0)";
                                        e.currentTarget.style.boxShadow = "0 4px 16px rgba(27,58,107,0.08)";
                                    }}
                                >
                                    <div style={styles.imgWrap}>
                                        {p.images?.length > 0 ? (
                                            <img src={p.images[0].imageUrl} alt="property" style={styles.img} />
                                        ) : (
                                            <div style={styles.noImg}>🏠</div>
                                        )}
                                        <span style={{
                                            ...styles.adBadge,
                                            background: p.propertyAdType === "Rent" ? "#1B3A6B" : "#2E7D32",
                                        }}>
                                            {p.propertyAdType}
                                        </span>
                                    </div>
                                    <div style={styles.cardBody}>
                                        <span style={styles.typeBadge}>{p.propertyType}</span>
                                        <h4 style={styles.address}>{p.propertyAddress}</h4>
                                        <p style={styles.price}>₹ {p.propertyAmt?.toLocaleString()}</p>
                                        <button
                                            style={styles.btnView}
                                            onClick={() => navigate(`/properties/${p._id}`)}
                                        >
                                            View Details →
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div style={styles.pagination}>
                                <button
                                    style={{
                                        ...styles.pageBtn,
                                        opacity: currentPage === 1 ? 0.4 : 1,
                                        cursor: currentPage === 1 ? "not-allowed" : "pointer",
                                    }}
                                    onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                >
                                    ← Prev
                                </button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        style={{
                                            ...styles.pageBtn,
                                            background: page === currentPage ? "#1B3A6B" : "#fff",
                                            color: page === currentPage ? "#fff" : "#1B3A6B",
                                            border: page === currentPage ? "2px solid #1B3A6B" : "2px solid #E8E4DD",
                                            fontWeight: page === currentPage ? 700 : 500,
                                        }}
                                        onClick={() => handlePageChange(page)}
                                    >
                                        {page}
                                    </button>
                                ))}
                                <button
                                    style={{
                                        ...styles.pageBtn,
                                        opacity: currentPage === totalPages ? 0.4 : 1,
                                        cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                                    }}
                                    onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                >
                                    Next →
                                </button>
                            </div>
                        )}

                        {totalPages > 1 && (
                            <p style={styles.pageInfo}>
                                Page {currentPage} of {totalPages} — showing {properties.length} of {total} properties
                            </p>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: "1200px", margin: "0 auto", padding: "40px 20px" },
    pageTitle: { fontSize: "32px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif" },
    filterBox: {
        background: "#fff", borderRadius: "14px", padding: "28px",
        boxShadow: "0 4px 16px rgba(27,58,107,0.08)", marginBottom: "28px",
        border: "1px solid #F0EDE8",
    },
    filterGrid: {
        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
        gap: "16px", marginBottom: "16px",
    },
    filterField: { display: "flex", flexDirection: "column" },
    label: { fontSize: "11px", fontWeight: 700, color: "#1B3A6B", marginBottom: "6px", letterSpacing: "1px" },
    input: {
        padding: "11px 14px", border: "2px solid #E8E4DD", borderRadius: "8px",
        fontSize: "14px", outline: "none", color: "#2C2C2C", background: "#FAFAF8",
    },
    filterActions: { display: "flex", gap: "12px" },
    btnSearch: {
        padding: "11px 28px",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        color: "#fff", border: "none", borderRadius: "8px",
        fontWeight: 700, fontSize: "14px", cursor: "pointer",
    },
    btnReset: {
        padding: "11px 28px", background: "#F8F6F2", color: "#6B6B6B",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
    resultCount: { color: "#8A8A8A", fontSize: "14px", marginBottom: "20px" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "28px" },
    skeleton: { background: "#fff", borderRadius: "14px", boxShadow: "0 4px 16px rgba(27,58,107,0.06)", overflow: "hidden" },
    skeletonImg: { height: "200px", background: "linear-gradient(90deg, #F0EDE8 25%, #E8E4DD 50%, #F0EDE8 75%)", backgroundSize: "200% 100%" },
    skeletonBody: { padding: "16px" },
    skeletonLine: { height: "14px", borderRadius: "4px", marginBottom: "10px", width: "100%", background: "linear-gradient(90deg, #F0EDE8 25%, #E8E4DD 50%, #F0EDE8 75%)" },
    card: {
        background: "#fff", borderRadius: "14px",
        boxShadow: "0 4px 16px rgba(27,58,107,0.08)", overflow: "hidden",
        border: "1px solid #F0EDE8", transition: "all 0.3s ease",
    },
    imgWrap: { position: "relative", height: "200px", background: "#F0EDE8" },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "52px" },
    adBadge: {
        position: "absolute", top: "14px", right: "14px",
        color: "#fff", padding: "5px 14px", borderRadius: "100px",
        fontSize: "12px", fontWeight: 700,
    },
    cardBody: { padding: "20px 22px" },
    typeBadge: {
        display: "inline-block", background: "#EEF2FF", color: "#1B3A6B",
        padding: "4px 12px", borderRadius: "100px", fontSize: "12px",
        fontWeight: 600, marginBottom: "10px",
    },
    address: { fontWeight: 700, fontSize: "15px", color: "#1A1A2E", marginBottom: "8px", lineHeight: 1.4 },
    price: { color: "#C9A84C", fontWeight: 800, fontSize: "18px", marginBottom: "16px" },
    btnView: {
        width: "100%", padding: "11px",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        color: "#fff", border: "none", borderRadius: "8px",
        fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
    pagination: {
        display: "flex", justifyContent: "center", alignItems: "center",
        gap: "8px", marginTop: "40px", flexWrap: "wrap",
    },
    pageBtn: {
        padding: "10px 16px", background: "#fff", color: "#1B3A6B",
        border: "2px solid #E8E4DD", borderRadius: "8px",
        fontWeight: 500, fontSize: "14px", cursor: "pointer", minWidth: "44px",
    },
    pageInfo: { textAlign: "center", color: "#8A8A8A", fontSize: "13px", marginTop: "12px" },
    empty: {
        textAlign: "center", padding: "80px 40px",
        background: "#fff", borderRadius: "14px",
        boxShadow: "0 4px 16px rgba(27,58,107,0.06)",
    },
};

export default PropertyListPage;