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
    const [showFilters, setShowFilters] = useState(true);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [filters, setFilters] = useState({
        propertyType: searchParams.get("propertyType") || "",
        propertyAdType: searchParams.get("type") || "",
        location: searchParams.get("location") || "",
        minPrice: "",
        maxPrice: "",
        furnishing: "",
        bedrooms: "",
        sortBy: "newest",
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
            if (f.sortBy) params.append("sortBy", f.sortBy);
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
        const reset = {
            propertyType: "", propertyAdType: "", location: "",
            minPrice: "", maxPrice: "", furnishing: "", bedrooms: "", sortBy: "newest",
        };
        setFilters(reset);
        setCurrentPage(1);
        fetchProperties(reset, 1);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        fetchProperties(filters, page);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const activeFilterCount = Object.entries(filters).filter(
        ([key, val]) => val && key !== "sortBy" && val !== "newest"
    ).length;

    return (
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>

                {/* Page Header */}
                <div style={styles.pageHeader}>
                    <div>
                        <p style={styles.pageTag}>EXPLORE</p>
                        <h2 style={styles.pageTitle}>Browse Properties</h2>
                        <div style={styles.goldLine} />
                    </div>
                    <div style={styles.headerRight}>
                        <p style={styles.resultCount}>
                            {loading ? "Searching..." : `${total} properties found`}
                        </p>
                        <button
                            style={styles.toggleFiltersBtn}
                            onClick={() => setShowFilters(!showFilters)}
                        >
                            {showFilters ? "Hide Filters" : `Show Filters${activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}`}
                        </button>
                    </div>
                </div>

                {/* Filters */}
                {showFilters && (
                    <div style={styles.filterBox}>
                        <div style={styles.filterGrid}>

                            {/* Location */}
                            <div style={styles.filterField}>
                                <label style={styles.label}>📍 LOCATION</label>
                                <input
                                    style={styles.input}
                                    name="location"
                                    placeholder="City, area or locality..."
                                    value={filters.location}
                                    onChange={handleFilterChange}
                                />
                            </div>

                            {/* Property Type */}
                            <div style={styles.filterField}>
                                <label style={styles.label}>🏠 PROPERTY TYPE</label>
                                <select style={styles.input} name="propertyType" value={filters.propertyType} onChange={handleFilterChange}>
                                    <option value="">All Types</option>
                                    <option value="House">House</option>
                                    <option value="Apartment">Apartment</option>
                                    <option value="Villa">Villa</option>
                                    <option value="Commercial">Commercial</option>
                                </select>
                            </div>

                            {/* Listing Type */}
                            <div style={styles.filterField}>
                                <label style={styles.label}>📋 LISTING TYPE</label>
                                <select style={styles.input} name="propertyAdType" value={filters.propertyAdType} onChange={handleFilterChange}>
                                    <option value="">All Listings</option>
                                    <option value="Sale">Sale</option>
                                    <option value="Rent">Rent</option>
                                    <option value="Lease">Lease</option>

                                </select>
                            </div>

                            {/* Furnishing */}
                            <div style={styles.filterField}>
                                <label style={styles.label}>🛋️ FURNISHING</label>
                                <select style={styles.input} name="furnishing" value={filters.furnishing} onChange={handleFilterChange}>
                                    <option value="">Any Furnishing</option>
                                    <option value="Fully Furnished">Fully Furnished</option>
                                    <option value="Semi Furnished">Semi Furnished</option>
                                    <option value="Unfurnished">Unfurnished</option>
                                </select>
                            </div>

                            {/* Bedrooms */}
                            <div style={styles.filterField}>
                                <label style={styles.label}>🛏️ BEDROOMS</label>
                                <select style={styles.input} name="bedrooms" value={filters.bedrooms} onChange={handleFilterChange}>
                                    <option value="">Any</option>
                                    <option value="1">1 BHK</option>
                                    <option value="2">2 BHK</option>
                                    <option value="3">3 BHK</option>
                                    <option value="4">4 BHK</option>
                                    <option value="5">5+ BHK</option>
                                </select>
                            </div>

                            {/* Sort By */}
                            <div style={styles.filterField}>
                                <label style={styles.label}>↕️ SORT BY</label>
                                <select style={styles.input} name="sortBy" value={filters.sortBy} onChange={handleFilterChange}>
                                    <option value="newest">Newest First</option>
                                    <option value="oldest">Oldest First</option>
                                    <option value="price_low">Price: Low to High</option>
                                    <option value="price_high">Price: High to Low</option>
                                </select>
                            </div>

                        </div>

                        {/* Price Range */}
                        <div style={styles.priceRow}>
                            <div style={styles.priceLabel}>💰 PRICE RANGE (₹)</div>
                            <div style={styles.priceInputs}>
                                <input
                                    style={styles.priceInput}
                                    name="minPrice"
                                    type="number"
                                    placeholder="Min Price"
                                    value={filters.minPrice}
                                    onChange={handleFilterChange}
                                />
                                <span style={styles.priceSep}>—</span>
                                <input
                                    style={styles.priceInput}
                                    name="maxPrice"
                                    type="number"
                                    placeholder="Max Price"
                                    value={filters.maxPrice}
                                    onChange={handleFilterChange}
                                />
                            </div>

                            {/* Quick Price Tags */}
                            <div style={styles.priceTags}>
                                {[
                                    { label: "Under ₹10K", min: "", max: "10000" },
                                    { label: "₹10K–₹50K", min: "10000", max: "50000" },
                                    { label: "₹50K–₹1L", min: "50000", max: "100000" },
                                    { label: "₹1L–₹5L", min: "100000", max: "500000" },
                                    { label: "Above ₹5L", min: "500000", max: "" },
                                ].map((tag) => (
                                    <button
                                        key={tag.label}
                                        style={{
                                            ...styles.priceTag,
                                            background: filters.minPrice === tag.min && filters.maxPrice === tag.max
                                                ? "#1B3A6B" : "#fff",
                                            color: filters.minPrice === tag.min && filters.maxPrice === tag.max
                                                ? "#fff" : "#1B3A6B",
                                        }}
                                        onClick={() => setFilters({ ...filters, minPrice: tag.min, maxPrice: tag.max })}
                                    >
                                        {tag.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={styles.filterActions}>
                            <button style={styles.btnSearch} onClick={handleSearch}>
                                🔍 Search Properties
                            </button>
                            <button style={styles.btnReset} onClick={handleReset}>
                                Reset All
                            </button>
                            {activeFilterCount > 0 && (
                                <span style={styles.activeFilters}>
                                    {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""} active
                                </span>
                            )}
                        </div>
                    </div>
                )}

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
                        <div style={{ fontSize: "52px", marginBottom: "16px" }}>🏠</div>
                        <h3 style={styles.emptyTitle}>No Properties Found</h3>
                        <p style={styles.emptyDesc}>Try adjusting your filters to find more properties.</p>
                        <button style={styles.btnReset} onClick={handleReset}>Clear All Filters</button>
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
                                            background: p.propertyAdType === "Rent" ? "#1B3A6B" :
                                                p.propertyAdType === "Lease" ? "#6A1B9A" : "#2E7D32",
                                        }}>
                                            {p.propertyAdType}
                                        </span>
                                        {p.images?.length > 1 && (
                                            <span style={styles.imgCountBadge}>
                                                📷 {p.images.length}
                                            </span>
                                        )}
                                    </div>
                                    <div style={styles.cardBody}>
                                        <span style={styles.typeBadge}>{p.propertyType}</span>
                                        <h4 style={styles.address}>{p.propertyAddress}</h4>
                                        <p style={styles.price}>₹ {p.propertyAmt?.toLocaleString()}</p>
                                        <div style={styles.cardFooter}>
                                            <span style={styles.ownerName}>👤 {p.ownerName}</span>
                                            <button
                                                style={styles.btnView}
                                                onClick={() => navigate(`/properties/${p._id}`)}
                                            >
                                                View →
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div style={styles.pagination}>
                                <button
                                    style={{ ...styles.pageBtn, opacity: currentPage === 1 ? 0.4 : 1 }}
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
                                    style={{ ...styles.pageBtn, opacity: currentPage === totalPages ? 0.4 : 1 }}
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
    pageHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "28px", flexWrap: "wrap", gap: "16px" },
    pageTag: { fontSize: "11px", color: "#C9A84C", fontWeight: 700, letterSpacing: "3px", marginBottom: "8px" },
    pageTitle: { fontSize: "32px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif" },
    goldLine: { width: "40px", height: "2px", background: "linear-gradient(90deg, #C9A84C, #E8C96A)", marginTop: "10px" },
    headerRight: { display: "flex", alignItems: "center", gap: "16px" },
    resultCount: { color: "#8A8A8A", fontSize: "14px" },
    toggleFiltersBtn: {
        padding: "10px 20px", background: "#1B3A6B", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "13px", cursor: "pointer",
    },
    filterBox: {
        background: "#fff", borderRadius: "14px", padding: "28px",
        boxShadow: "0 4px 16px rgba(27,58,107,0.08)", marginBottom: "28px",
        border: "1px solid #F0EDE8",
    },
    filterGrid: {
        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
        gap: "16px", marginBottom: "20px",
    },
    filterField: { display: "flex", flexDirection: "column" },
    label: { fontSize: "11px", fontWeight: 700, color: "#1B3A6B", marginBottom: "6px", letterSpacing: "1px" },
    input: {
        padding: "11px 14px", border: "2px solid #E8E4DD", borderRadius: "8px",
        fontSize: "14px", outline: "none", color: "#2C2C2C", background: "#FAFAF8",
    },
    priceRow: { background: "#F8F6F2", borderRadius: "10px", padding: "16px 20px", marginBottom: "20px" },
    priceLabel: { fontSize: "11px", fontWeight: 700, color: "#1B3A6B", letterSpacing: "1px", marginBottom: "12px" },
    priceInputs: { display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px", flexWrap: "wrap" },
    priceInput: {
        padding: "10px 14px", border: "2px solid #E8E4DD", borderRadius: "8px",
        fontSize: "14px", outline: "none", color: "#2C2C2C", background: "#fff",
        width: "160px",
    },
    priceSep: { color: "#C9A84C", fontWeight: 700 },
    priceTags: { display: "flex", gap: "8px", flexWrap: "wrap" },
    priceTag: {
        padding: "7px 14px", border: "1px solid #1B3A6B", borderRadius: "100px",
        fontSize: "12px", fontWeight: 600, cursor: "pointer",
    },
    filterActions: { display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" },
    btnSearch: {
        padding: "12px 28px",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        color: "#fff", border: "none", borderRadius: "8px",
        fontWeight: 700, fontSize: "14px", cursor: "pointer",
    },
    btnReset: {
        padding: "12px 20px", background: "#F8F6F2", color: "#6B6B6B",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer",
    },
    activeFilters: {
        background: "rgba(201,168,76,0.15)", color: "#C9A84C",
        padding: "6px 14px", borderRadius: "100px", fontSize: "13px", fontWeight: 600,
        border: "1px solid rgba(201,168,76,0.3)",
    },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "28px" },
    skeleton: { background: "#fff", borderRadius: "14px", boxShadow: "0 4px 16px rgba(27,58,107,0.06)", overflow: "hidden" },
    skeletonImg: { height: "200px", background: "linear-gradient(90deg, #F0EDE8 25%, #E8E4DD 50%, #F0EDE8 75%)" },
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
    imgCountBadge: {
        position: "absolute", bottom: "14px", left: "14px",
        background: "rgba(27,58,107,0.8)", color: "#fff",
        padding: "4px 10px", borderRadius: "100px", fontSize: "11px", fontWeight: 600,
    },
    cardBody: { padding: "20px 22px" },
    typeBadge: {
        display: "inline-block", background: "#EEF2FF", color: "#1B3A6B",
        padding: "4px 12px", borderRadius: "100px", fontSize: "12px",
        fontWeight: 600, marginBottom: "10px",
    },
    address: { fontWeight: 700, fontSize: "15px", color: "#1A1A2E", marginBottom: "8px", lineHeight: 1.4 },
    price: { color: "#C9A84C", fontWeight: 800, fontSize: "18px", marginBottom: "14px" },
    cardFooter: { display: "flex", justifyContent: "space-between", alignItems: "center" },
    ownerName: { color: "#8A8A8A", fontSize: "12px", fontWeight: 500 },
    btnView: {
        padding: "9px 18px",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        color: "#fff", border: "none", borderRadius: "8px",
        fontWeight: 600, fontSize: "13px", cursor: "pointer",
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
    emptyTitle: { fontSize: "22px", fontWeight: 700, color: "#1B3A6B", fontFamily: "'Playfair Display', serif", marginBottom: "10px" },
    emptyDesc: { color: "#8A8A8A", fontSize: "15px", marginBottom: "24px" },
};

export default PropertyListPage;