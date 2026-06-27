import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";

const HomePage = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState("");
    const [featuredProperties, setFeaturedProperties] = useState([]);
    const [stats, setStats] = useState({
        properties: 0,
        cities: 0,
        satisfactionRate: 0,
        totalReviews: 0,
    });
    useEffect(() => {
        const fetchFeatured = async () => {
            try {
                const { data } = await API.get("/properties?limit=3&page=1");
                setFeaturedProperties(data.properties || []);
            } catch (err) { }
        };
        fetchFeatured();
    }, []);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [propsRes, reviewsRes] = await Promise.all([
                    API.get("/properties?limit=1000&page=1"),
                    API.get("/reviews/stats"),
                ]);

                const properties = propsRes.data.properties || [];
                const cities = new Set(
                    properties.map((p) => {
                        const parts = p.propertyAddress?.split(",");
                        return parts?.[parts.length - 2]?.trim();
                    }).filter(Boolean)
                );

                setStats({
                    properties: propsRes.data.total || 0,
                    cities: cities.size || 0,
                    satisfactionRate: reviewsRes.data.satisfactionRate || 0,
                    totalReviews: reviewsRes.data.total || 0,
                });
            } catch (err) { }
        };
        fetchStats();
    }, []);

    const categories = [
        { icon: "🏠", label: "House", count: "listings available" },
        { icon: "🏢", label: "Apartment", count: "listings available" },
        { icon: "🏖️", label: "Villa", count: "listings available" },
        { icon: "🏪", label: "Commercial", count: "listings available" },
    ];

    const features = [
        {
            icon: "✦",
            title: "Verified Listings",
            desc: "Every property is personally verified by our team before going live on the platform.",
        },
        {
            icon: "✦",
            title: "Expert Guidance",
            desc: "Get professional advice from our real estate experts throughout your journey.",
        },
        {
            icon: "✦",
            title: "Seamless Booking",
            desc: "Book property visits instantly with our streamlined appointment system.",
        },
        {
            icon: "✦",
            title: "Secure Transactions",
            desc: "Your data and personal information are protected with enterprise-grade security.",
        },
    ];

    return (
        <div style={{ fontFamily: "'Times New Roman', Times, serif", background: "#F8F6F2" }}>
            <Navbar />

            {/* Hero Section */}
            <div style={styles.hero}>
                <div style={styles.heroOverlay} />
                <div style={styles.heroContent}>
                    <h1 style={styles.heroTitle}>
                        Find Your Perfect<br />
                        <span style={styles.heroTitleGold}>Dream Home</span>
                    </h1>
                    <p style={styles.heroSubtitle}>
                        Discover thousands of properties for rent and sale.<br />
                        Your journey to the perfect home starts here.
                    </p>

                    {/* Search Box */}
                    <div style={styles.searchBox}>
                        <div style={styles.searchInner}>
                            <span style={styles.searchIcon}>🔍</span>
                            <input
                                style={styles.searchInput}
                                type="text"
                                placeholder="Search by city, area or locality..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") navigate(`/properties?location=${searchQuery}`);
                                }}
                            />
                            <button
                                style={styles.searchBtn}
                                onClick={() => navigate(`/properties?location=${searchQuery}`)}
                            >
                                Search
                            </button>
                        </div>
                        <div style={styles.searchTags}>
                            {["Hyderabad", "Mumbai", "Bangalore", "Delhi"].map((city) => (
                                <button
                                    key={city}
                                    style={styles.searchTag}
                                    onClick={() => navigate(`/properties?location=${city}`)}
                                >
                                    {city}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* CTA Buttons */}
                    <div style={styles.heroBtns}>
                        <button style={styles.btnHeroGold} onClick={() => navigate("/properties?type=Sale")}>
                            🏠 Buy Property
                        </button>
                        <button style={styles.btnHeroOutline} onClick={() => navigate("/properties?type=Rent")}>
                            🔑 Rent Property
                        </button>
                        <button style={styles.btnHeroOutline} onClick={() => navigate("/properties?type=Lease")}>
                            📝 Lease Property
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats Bar — Real Numbers */}
            <div style={styles.statsBar}>
                <div style={styles.statItem}>
                    <div style={styles.statNumber}>{stats.properties}</div>
                    <div style={styles.statLabel}>Properties Listed</div>
                </div>
                <div style={styles.statDivider} />
                <div style={styles.statItem}>
                    <div style={styles.statNumber}>{stats.cities}</div>
                    <div style={styles.statLabel}>Cities Covered</div>
                </div>
                {stats.totalReviews > 0 && (
                    <>
                        <div style={styles.statDivider} />
                        <div style={styles.statItem}>
                            <div style={styles.statNumber}>{stats.satisfactionRate}%</div>
                            <div style={styles.statLabel}>Satisfaction Rate</div>
                        </div>
                    </>
                )}
            </div>

            {/* Categories */}
            <div style={styles.section}>
                <div style={styles.sectionHeader}>
                    <p style={styles.sectionTag}>EXPLORE</p>
                    <h2 style={styles.sectionTitle}>Browse by Property Type</h2>
                    <div style={styles.goldDivider} />
                </div>
                <div style={styles.categoryGrid}>
                    {categories.map((cat) => (
                        <div
                            key={cat.label}
                            style={styles.categoryCard}
                            onClick={() => navigate(`/properties?propertyType=${cat.label}`)}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = "translateY(-6px)";
                                e.currentTarget.style.boxShadow = "0 12px 40px rgba(27,58,107,0.15)";
                                e.currentTarget.style.borderColor = "#C9A84C";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = "translateY(0)";
                                e.currentTarget.style.boxShadow = "0 4px 16px rgba(27,58,107,0.08)";
                                e.currentTarget.style.borderColor = "#F0EDE8";
                            }}
                        >
                            <div style={styles.categoryIcon}>{cat.icon}</div>
                            <h3 style={styles.categoryLabel}>{cat.label}</h3>
                            <p style={styles.categoryCount}>{cat.count}</p>
                            <div style={styles.categoryArrow}>→</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Featured Properties */}
            {featuredProperties.length > 0 && (
                <div style={{ ...styles.section, background: "#F0EDE8", maxWidth: "100%", padding: "80px 40px" }}>
                    <div style={styles.sectionHeader}>
                        <p style={styles.sectionTag}>HANDPICKED</p>
                        <h2 style={styles.sectionTitle}>Featured Properties</h2>
                        <div style={styles.goldDivider} />
                    </div>
                    <div style={{ ...styles.propertyGrid, maxWidth: "1200px", margin: "0 auto" }}>
                        {featuredProperties.map((p) => (
                            <div key={p._id} style={styles.propertyCard}>
                                <div style={styles.propertyImgWrap}>
                                    {p.images?.length > 0 ? (
                                        <img src={p.images[0].imageUrl} alt="property" style={styles.propertyImg} />
                                    ) : (
                                        <div style={styles.propertyNoImg}>🏠</div>
                                    )}
                                    <div style={{
                                        ...styles.propertyBadge,
                                        background: p.propertyAdType === "Rent" ? "#1B3A6B" :
                                            p.propertyAdType === "Lease" ? "#6A1B9A" : "#2E7D32",
                                    }}>
                                        For {p.propertyAdType}
                                    </div>
                                </div>
                                <div style={styles.propertyBody}>
                                    <span style={styles.propertyType}>{p.propertyType}</span>
                                    <h4 style={styles.propertyAddress}>{p.propertyAddress}</h4>
                                    <p style={styles.propertyPrice}>₹ {p.propertyAmt?.toLocaleString()}</p>
                                    <button
                                        style={styles.propertyBtn}
                                        onClick={() => navigate(`/properties/${p._id}`)}
                                    >
                                        View Details →
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div style={{ textAlign: "center", marginTop: "40px" }}>
                        <button style={styles.btnViewAll} onClick={() => navigate("/properties")}>
                            View All Properties →
                        </button>
                    </div>
                </div>
            )}

            {/* Why HouseHunt */}
            <div style={styles.section}>
                <div style={styles.sectionHeader}>
                    <p style={styles.sectionTag}>WHY CHOOSE US</p>
                    <h2 style={styles.sectionTitle}>The HouseHunt Advantage</h2>
                    <div style={styles.goldDivider} />
                </div>
                <div style={styles.featuresGrid}>
                    {features.map((f) => (
                        <div key={f.title} style={styles.featureCard}>
                            <div style={styles.featureIconWrap}>
                                <span style={styles.featureIcon}>{f.icon}</span>
                            </div>
                            <h4 style={styles.featureTitle}>{f.title}</h4>
                            <p style={styles.featureDesc}>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* CTA Section */}
            <div style={styles.ctaSection}>
                <div style={styles.ctaContent}>
                    <p style={styles.ctaTag}>GET STARTED TODAY</p>
                    <h2 style={styles.ctaTitle}>Ready to Find Your Dream Home?</h2>
                    <div style={styles.goldDivider} />
                    <p style={styles.ctaDesc}>
                        Join homeowners who found their perfect property through HouseHunt.
                    </p>
                    <div style={styles.ctaBtns}>
                        <button style={styles.btnCtaGold} onClick={() => navigate("/register")}>
                            Create Free Account
                        </button>
                        <button style={styles.btnCtaOutline} onClick={() => navigate("/properties")}>
                            Browse Properties
                        </button>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer style={styles.footer}>
                <div style={styles.footerTop}>
                    <div style={styles.footerBrand}>
                        <div style={styles.logoText}>🏛️ HouseHunt</div>
                        <div style={styles.goldLine} />
                        <p style={styles.footerDesc}>
                            A trusted platform connecting buyers, sellers and renters across India.
                        </p>
                    </div>
                    <div style={styles.footerLinks}>
                        <h4 style={styles.footerHeading}>Quick Links</h4>
                        <a href="/properties" style={styles.footerLink}>Browse Properties</a>
                        <a href="/register" style={styles.footerLink}>Register</a>
                        <a href="/login" style={styles.footerLink}>Sign In</a>
                    </div>
                    <div style={styles.footerLinks}>
                        <h4 style={styles.footerHeading}>Property Types</h4>
                        <a href="/properties?propertyType=House" style={styles.footerLink}>Houses</a>
                        <a href="/properties?propertyType=Apartment" style={styles.footerLink}>Apartments</a>
                        <a href="/properties?propertyType=Villa" style={styles.footerLink}>Villas</a>
                        <a href="/properties?propertyType=Commercial" style={styles.footerLink}>Commercial</a>
                    </div>
                </div>
                <div style={styles.footerBottom}>
                    <p style={styles.footerCopy}>© 2025 HouseHunt. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

const styles = {
    hero: {
        position: "relative", minHeight: "90vh",
        background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 50%, #2D5AA0 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        overflow: "hidden",
    },
    heroOverlay: {
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at 70% 50%, rgba(201,168,76,0.1) 0%, transparent 60%)",
        pointerEvents: "none",
    },
    heroContent: {
        textAlign: "center", color: "#fff",
        padding: "60px 20px", maxWidth: "800px",
        position: "relative", zIndex: 1,
    },
    heroTitle: {
        fontSize: "64px", fontWeight: 700, lineHeight: 1.15,
        marginBottom: "20px",
    },
    heroTitleGold: {
        color: "#C9A84C",
        textShadow: "0 0 40px rgba(201,168,76,0.3)",
    },
    heroSubtitle: {
        fontSize: "18px", opacity: 0.85, lineHeight: 1.7,
        marginBottom: "40px", fontWeight: 300,
    },
    searchBox: {
        background: "#fff", borderRadius: "16px",
        padding: "8px", maxWidth: "620px", margin: "0 auto 32px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
    },
    searchInner: { display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" },
    searchIcon: { fontSize: "18px", padding: "0 8px 0 12px" },
    searchInput: {
        flex: 1, border: "none", outline: "none",
        fontSize: "15px", color: "#2C2C2C", padding: "10px 0",
        background: "transparent", fontFamily: "'Times New Roman', Times, serif",
    },
    searchBtn: {
        padding: "12px 28px",
        background: "linear-gradient(135deg, #C9A84C, #E8C96A)",
        color: "#1B3A6B", border: "none", borderRadius: "10px",
        fontWeight: 700, fontSize: "15px", cursor: "pointer",
        whiteSpace: "nowrap", fontFamily: "'Times New Roman', Times, serif",
    },
    searchTags: { display: "flex", gap: "8px", padding: "0 8px 8px", flexWrap: "wrap" },
    searchTag: {
        padding: "6px 14px", background: "#F8F6F2", color: "#1B3A6B",
        border: "1px solid #E0D9CC", borderRadius: "100px",
        fontSize: "13px", fontWeight: 500, cursor: "pointer",
        fontFamily: "'Times New Roman', Times, serif",
    },
    heroBtns: { display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" },
    btnHeroGold: {
        padding: "16px 36px",
        background: "linear-gradient(135deg, #C9A84C, #E8C96A)",
        color: "#1B3A6B", border: "none", borderRadius: "10px",
        fontWeight: 700, fontSize: "16px", cursor: "pointer",
        boxShadow: "0 8px 24px rgba(201,168,76,0.4)",
        fontFamily: "'Times New Roman', Times, serif",
    },
    btnHeroOutline: {
        padding: "16px 36px", background: "transparent",
        color: "#fff", border: "2px solid rgba(255,255,255,0.5)",
        borderRadius: "10px", fontWeight: 600, fontSize: "16px", cursor: "pointer",
        fontFamily: "'Times New Roman', Times, serif",
    },
    statsBar: {
        background: "#1B3A6B", padding: "28px 40px",
        display: "flex", justifyContent: "center", alignItems: "center",
        gap: "0", flexWrap: "wrap",
    },
    statItem: { textAlign: "center", padding: "8px 48px" },
    statNumber: {
        fontSize: "40px", fontWeight: 800, color: "#C9A84C",
    },
    statLabel: { fontSize: "13px", color: "rgba(255,255,255,0.7)", fontWeight: 500, marginTop: "4px" },
    statDivider: { width: "1px", height: "50px", background: "rgba(201,168,76,0.3)" },
    section: { padding: "80px 40px", maxWidth: "1200px", margin: "0 auto" },
    sectionHeader: { textAlign: "center", marginBottom: "52px" },
    sectionTag: {
        fontSize: "12px", fontWeight: 700, color: "#C9A84C",
        letterSpacing: "3px", textTransform: "uppercase", marginBottom: "12px",
    },
    sectionTitle: {
        fontSize: "38px", fontWeight: 700, color: "#1B3A6B",
        marginBottom: "12px",
    },
    goldDivider: {
        width: "60px", height: "3px",
        background: "linear-gradient(90deg, #C9A84C, #E8C96A)",
        borderRadius: "2px", margin: "0 auto",
    },
    categoryGrid: {
        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
        gap: "24px",
    },
    categoryCard: {
        background: "#fff", borderRadius: "16px", padding: "36px 28px",
        cursor: "pointer", transition: "all 0.3s ease",
        border: "2px solid #F0EDE8",
        boxShadow: "0 4px 16px rgba(27,58,107,0.08)",
        position: "relative",
    },
    categoryIcon: { fontSize: "44px", marginBottom: "16px" },
    categoryLabel: {
        fontSize: "20px", fontWeight: 700, color: "#1B3A6B",
        marginBottom: "6px",
    },
    categoryCount: { color: "#C9A84C", fontSize: "13px", fontWeight: 600, marginBottom: "16px" },
    categoryArrow: {
        position: "absolute", bottom: "24px", right: "24px",
        color: "#C9A84C", fontSize: "20px", fontWeight: 700,
    },
    propertyGrid: {
        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
        gap: "28px",
    },
    propertyCard: {
        background: "#fff", borderRadius: "16px",
        boxShadow: "0 4px 20px rgba(27,58,107,0.1)", overflow: "hidden",
    },
    propertyImgWrap: { position: "relative", height: "220px", background: "#F0EDE8" },
    propertyImg: { width: "100%", height: "100%", objectFit: "cover" },
    propertyNoImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "52px" },
    propertyBadge: {
        position: "absolute", top: "16px", left: "16px",
        color: "#fff", padding: "6px 14px", borderRadius: "100px",
        fontSize: "12px", fontWeight: 700, letterSpacing: "0.5px",
    },
    propertyBody: { padding: "20px 24px" },
    propertyType: {
        display: "inline-block", background: "#EEF2FF", color: "#1B3A6B",
        padding: "4px 12px", borderRadius: "100px", fontSize: "12px",
        fontWeight: 600, marginBottom: "10px",
    },
    propertyAddress: {
        fontSize: "16px", fontWeight: 700, color: "#1A1A2E",
        marginBottom: "8px", lineHeight: 1.4,
    },
    propertyPrice: { fontSize: "20px", fontWeight: 800, color: "#C9A84C", marginBottom: "16px" },
    propertyBtn: {
        width: "100%", padding: "12px",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        color: "#fff", border: "none", borderRadius: "8px",
        fontWeight: 600, fontSize: "14px", cursor: "pointer",
        fontFamily: "'Times New Roman', Times, serif",
    },
    btnViewAll: {
        padding: "14px 36px",
        background: "transparent", color: "#1B3A6B",
        border: "2px solid #1B3A6B", borderRadius: "10px",
        fontWeight: 700, fontSize: "15px", cursor: "pointer",
        fontFamily: "'Times New Roman', Times, serif",
    },
    featuresGrid: {
        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
        gap: "28px",
    },
    featureCard: {
        background: "#fff", borderRadius: "16px", padding: "36px 28px",
        boxShadow: "0 4px 16px rgba(27,58,107,0.08)",
        borderTop: "3px solid #C9A84C",
    },
    featureIconWrap: {
        width: "48px", height: "48px", borderRadius: "12px",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: "20px",
    },
    featureIcon: { color: "#C9A84C", fontSize: "20px", fontWeight: 700 },
    featureTitle: {
        fontSize: "18px", fontWeight: 700, color: "#1B3A6B",
        marginBottom: "12px",
    },
    featureDesc: { color: "#6B6B6B", fontSize: "14px", lineHeight: 1.7 },
    ctaSection: {
        background: "linear-gradient(135deg, #0F2240 0%, #1B3A6B 100%)",
        padding: "100px 40px", textAlign: "center",
    },
    ctaContent: { maxWidth: "680px", margin: "0 auto" },
    ctaTag: {
        fontSize: "12px", fontWeight: 700, color: "#C9A84C",
        letterSpacing: "3px", textTransform: "uppercase", marginBottom: "16px",
    },
    ctaTitle: {
        fontSize: "42px", fontWeight: 700, color: "#fff",
        marginBottom: "16px",
    },
    ctaDesc: {
        color: "rgba(255,255,255,0.75)", fontSize: "16px",
        lineHeight: 1.7, marginTop: "20px", marginBottom: "40px",
    },
    ctaBtns: { display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" },
    btnCtaGold: {
        padding: "16px 36px",
        background: "linear-gradient(135deg, #C9A84C, #E8C96A)",
        color: "#1B3A6B", border: "none", borderRadius: "10px",
        fontWeight: 700, fontSize: "16px", cursor: "pointer",
        boxShadow: "0 8px 24px rgba(201,168,76,0.3)",
        fontFamily: "'Times New Roman', Times, serif",
    },
    btnCtaOutline: {
        padding: "16px 36px", background: "transparent",
        color: "#fff", border: "2px solid rgba(255,255,255,0.4)",
        borderRadius: "10px", fontWeight: 600, fontSize: "16px", cursor: "pointer",
        fontFamily: "'Times New Roman', Times, serif",
    },
    footer: { background: "#0F2240" },
    footerTop: {
        display: "grid", gridTemplateColumns: "2fr 1fr 1fr",
        gap: "48px", padding: "60px 80px 40px", maxWidth: "1200px", margin: "0 auto",
    },
    footerBrand: {},
    logoText: {
        fontSize: "22px", fontWeight: 700, color: "#fff",
        marginBottom: "12px",
    },
    goldLine: {
        width: "40px", height: "2px",
        background: "linear-gradient(90deg, #C9A84C, #E8C96A)",
        marginBottom: "16px",
    },
    footerDesc: { color: "rgba(255,255,255,0.5)", fontSize: "14px", lineHeight: 1.7 },
    footerLinks: { display: "flex", flexDirection: "column", gap: "12px" },
    footerHeading: {
        color: "#C9A84C", fontSize: "13px", fontWeight: 700,
        letterSpacing: "2px", textTransform: "uppercase", marginBottom: "8px",
    },
    footerLink: { color: "rgba(255,255,255,0.6)", textDecoration: "none", fontSize: "14px" },
    footerBottom: {
        borderTop: "1px solid rgba(255,255,255,0.1)",
        padding: "20px 80px",
        display: "flex", justifyContent: "center",
        maxWidth: "1200px", margin: "0 auto",
    },
    footerCopy: { color: "rgba(255,255,255,0.4)", fontSize: "13px" },
};

export default HomePage;