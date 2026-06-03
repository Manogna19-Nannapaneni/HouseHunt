import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";

const HomePage = () => {
    const navigate = useNavigate();

    const categories = [
        { icon: "🏠", label: "House" },
        { icon: "🏢", label: "Apartment" },
        { icon: "🏖️", label: "Villa" },
        { icon: "🏪", label: "Commercial" },
    ];

    return (
        <div style={{ fontFamily: "Inter, sans-serif" }}>
            <Navbar />

            {/* Hero Section */}
            <div style={styles.hero}>
                <h1 style={styles.heroTitle}>Find Your Dream Home</h1>
                <p style={styles.heroSubtitle}>
                    Browse thousands of properties for rent and sale across India
                </p>
                <div style={styles.heroButtons}>
                    <button
                        style={styles.btnPrimary}
                        onClick={() => navigate("/properties?type=Sale")}
                    >
                        🏠 Buy Properties
                    </button>
                    <button
                        style={styles.btnSecondary}
                        onClick={() => navigate("/properties?type=Rent")}
                    >
                        🔑 Rent Properties
                    </button>
                </div>

                {/* Search Box */}
                <div style={styles.searchBox}>
                    <input
                        style={styles.searchInput}
                        type="text"
                        placeholder="Search by city, area or locality..."
                        onKeyDown={(e) => {
                            if (e.key === "Enter") navigate(`/properties?location=${e.target.value}`);
                        }}
                    />
                    <button
                        style={styles.searchBtn}
                        onClick={() => navigate("/properties")}
                    >
                        Search
                    </button>
                </div>
            </div>

            {/* Categories */}
            <div style={styles.section}>
                <h2 style={styles.sectionTitle}>Browse by Category</h2>
                <div style={styles.categoryGrid}>
                    {categories.map((cat) => (
                        <div
                            key={cat.label}
                            style={styles.categoryCard}
                            onClick={() => navigate(`/properties?propertyType=${cat.label}`)}
                        >
                            <div style={styles.categoryIcon}>{cat.icon}</div>
                            <p style={styles.categoryLabel}>{cat.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Why HouseHunt */}
            <div style={{ ...styles.section, background: "#f0f4f8" }}>
                <h2 style={styles.sectionTitle}>Why HouseHunt?</h2>
                <div style={styles.featuresGrid}>
                    {[
                        { icon: "✅", title: "Verified Listings", desc: "All properties are reviewed before publishing" },
                        { icon: "⚡", title: "Fast Booking", desc: "Book a property visit in just a few clicks" },
                        { icon: "🔒", title: "Secure Platform", desc: "Your data and transactions are always safe" },
                        { icon: "💬", title: "Direct Contact", desc: "Contact property owners directly" },
                    ].map((f) => (
                        <div key={f.title} style={styles.featureCard}>
                            <div style={styles.featureIcon}>{f.icon}</div>
                            <h4 style={styles.featureTitle}>{f.title}</h4>
                            <p style={styles.featureDesc}>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* CTA */}
            <div style={styles.cta}>
                <h2 style={styles.ctaTitle}>Have a property to list?</h2>
                <p style={styles.ctaDesc}>Register and request access to post your property on HouseHunt</p>
                <button style={styles.btnPrimary} onClick={() => navigate("/register")}>
                    Get Started
                </button>
            </div>

            {/* Footer */}
            <footer style={styles.footer}>
                <p>© 2025 HouseHunt. All rights reserved.</p>
            </footer>
        </div>
    );
};

const styles = {
    hero: {
        background: "linear-gradient(135deg, #1a73e8 0%, #0d47a1 100%)",
        color: "#fff", textAlign: "center", padding: "80px 20px 60px",
    },
    heroTitle: { fontSize: "48px", fontWeight: 700, marginBottom: "16px" },
    heroSubtitle: { fontSize: "18px", opacity: 0.9, marginBottom: "32px" },
    heroButtons: { display: "flex", justifyContent: "center", gap: "16px", marginBottom: "32px", flexWrap: "wrap" },
    btnPrimary: {
        padding: "14px 32px", background: "#fff", color: "#1a73e8",
        border: "none", borderRadius: "8px", fontWeight: 700,
        fontSize: "16px", cursor: "pointer",
    },
    btnSecondary: {
        padding: "14px 32px", background: "transparent", color: "#fff",
        border: "2px solid #fff", borderRadius: "8px", fontWeight: 700,
        fontSize: "16px", cursor: "pointer",
    },
    searchBox: {
        display: "flex", maxWidth: "560px", margin: "0 auto",
        background: "#fff", borderRadius: "10px", overflow: "hidden",
        boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
    },
    searchInput: {
        flex: 1, padding: "14px 20px", border: "none",
        fontSize: "15px", outline: "none", color: "#333",
    },
    searchBtn: {
        padding: "14px 24px", background: "#1a73e8", color: "#fff",
        border: "none", fontWeight: 700, fontSize: "15px", cursor: "pointer",
    },
    section: { padding: "60px 40px", textAlign: "center" },
    sectionTitle: { fontSize: "30px", fontWeight: 700, color: "#1a1a1a", marginBottom: "36px" },
    categoryGrid: { display: "flex", justifyContent: "center", gap: "20px", flexWrap: "wrap" },
    categoryCard: {
        background: "#fff", border: "2px solid #e8f0fe", borderRadius: "12px",
        padding: "28px 36px", cursor: "pointer", transition: "all 0.2s",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    },
    categoryIcon: { fontSize: "40px", marginBottom: "10px" },
    categoryLabel: { fontWeight: 600, color: "#333", margin: 0, fontSize: "16px" },
    featuresGrid: { display: "flex", justifyContent: "center", gap: "24px", flexWrap: "wrap" },
    featureCard: {
        background: "#fff", borderRadius: "12px", padding: "28px 24px",
        width: "220px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    },
    featureIcon: { fontSize: "36px", marginBottom: "12px" },
    featureTitle: { fontWeight: 700, marginBottom: "8px", color: "#1a1a1a" },
    featureDesc: { color: "#666", fontSize: "14px", lineHeight: 1.5 },
    cta: {
        background: "#1a73e8", color: "#fff",
        textAlign: "center", padding: "60px 20px",
    },
    ctaTitle: { fontSize: "32px", fontWeight: 700, marginBottom: "12px" },
    ctaDesc: { fontSize: "16px", opacity: 0.9, marginBottom: "28px" },
    footer: {
        background: "#1a1a1a", color: "#aaa",
        textAlign: "center", padding: "20px",
    },
};

export default HomePage;