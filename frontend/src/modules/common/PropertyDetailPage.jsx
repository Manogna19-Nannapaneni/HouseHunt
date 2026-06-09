import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import API from "../../utils/api";
import { useAuth } from "../../context/AuthContext";

const PropertyDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { userInfo } = useAuth();
    const [property, setProperty] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImg, setActiveImg] = useState(0);
    const [showBooking, setShowBooking] = useState(false);
    const [phone, setPhone] = useState("");
    const [preferredDate, setPreferredDate] = useState("");
    const [preferredTime, setPreferredTime] = useState("");
    const [message, setMessage] = useState("");
    const [booking, setBooking] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [bookedSlots, setBookedSlots] = useState([]);
    const [selectedDate, setSelectedDate] = useState("");
    useEffect(() => {
        const fetchProperty = async () => {
            try {
                const { data } = await API.get(`/properties/${id}`);
                setProperty(data);
            } catch (err) {
                toast.error("Property not found");
                navigate("/properties");
            } finally {
                setLoading(false);
            }
        };
        fetchProperty();
    }, [id]);

    useEffect(() => {
        const checkWishlist = async () => {
            if (!userInfo) return;
            try {
                const { data } = await API.get("/users/wishlist");
                const found = data.some((p) => p._id === id);
                setIsWishlisted(found);
            } catch (err) { }
        };
        checkWishlist();
    }, [id, userInfo]);
    useEffect(() => {
        const fetchBookedSlots = async () => {
            try {
                const { data } = await API.get(`/bookings/booked-slots/${id}`);
                setBookedSlots(data);
            } catch (err) { }
        };
        fetchBookedSlots();
    }, [id]);
    const handleBook = async () => {
        if (!userInfo) { navigate("/login"); return; }
        if (!phone) { toast.error("Please enter your phone number"); return; }
        if (!preferredDate) { toast.error("Please select a preferred date"); return; }
        if (!preferredTime) { toast.error("Please select a time slot"); return; }
        setBooking(true);
        try {
            await API.post("/bookings", {
                propertyId: id,
                phone,
                preferredDate,
                preferredTime,
                message,
            });
            toast.success("Appointment request submitted!");
            setShowBooking(false);
            setPhone("");
            setPreferredDate("");
            setPreferredTime("");
            setMessage("");
        } catch (err) {
            toast.error(err.response?.data?.message || "Booking failed");
        } finally {
            setBooking(false);
        }
    };

    const handleWishlist = async () => {
        if (!userInfo) { navigate("/login"); return; }
        try {
            await API.post(`/users/wishlist/${id}`);
            setIsWishlisted(!isWishlisted);
            toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist!");
        } catch (err) {
            toast.error("Failed to update wishlist");
        }
    };

    if (loading) return (
        <div style={{ fontFamily: "Inter, sans-serif" }}>
            <Navbar />
            <p style={{ textAlign: "center", marginTop: "80px", color: "#888" }}>Loading property...</p>
        </div>
    );

    if (!property) return null;

    return (
        <div style={{ fontFamily: "Inter, sans-serif", background: "#f0f4f8", minHeight: "100vh" }}>
            <Navbar />
            <div style={styles.container}>

                <button style={styles.backBtn} onClick={() => navigate("/properties")}>
                    ← Back to Properties
                </button>

                <div style={styles.layout}>
                    {/* Left - Images */}
                    <div style={styles.imageSection}>
                        <div style={styles.mainImgWrap}>
                            {property.images?.length > 0 ? (
                                <>
                                    <img
                                        src={property.images[activeImg]?.imageUrl}
                                        alt="property"
                                        style={styles.mainImg}
                                    />
                                    {property.images.length > 1 && (
                                        <button
                                            style={styles.arrowLeft}
                                            onClick={() => setActiveImg((prev) =>
                                                prev === 0 ? property.images.length - 1 : prev - 1
                                            )}
                                        >‹</button>
                                    )}
                                    {property.images.length > 1 && (
                                        <button
                                            style={styles.arrowRight}
                                            onClick={() => setActiveImg((prev) =>
                                                prev === property.images.length - 1 ? 0 : prev + 1
                                            )}
                                        >›</button>
                                    )}
                                    {property.images.length > 1 && (
                                        <div style={styles.imgCounter}>
                                            {activeImg + 1} / {property.images.length}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div style={styles.noImg}>🏠</div>
                            )}
                            <span style={{
                                ...styles.adBadge,
                                background: property.propertyAdType === "Rent" ? "#1a73e8" : "#2e7d32",
                            }}>
                                For {property.propertyAdType}
                            </span>
                        </div>

                        {property.images?.length > 1 && (
                            <div style={styles.thumbRow}>
                                {property.images.map((img, i) => (
                                    <img
                                        key={i}
                                        src={img.imageUrl}
                                        alt={`thumb-${i}`}
                                        style={{
                                            ...styles.thumb,
                                            border: i === activeImg ? "3px solid #1a73e8" : "3px solid transparent",
                                            opacity: i === activeImg ? 1 : 0.6,
                                        }}
                                        onClick={() => setActiveImg(i)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right - Details */}
                    <div style={styles.detailSection}>
                        <span style={styles.typeBadge}>{property.propertyType}</span>
                        <h2 style={styles.address}>{property.propertyAddress}</h2>
                        <p style={styles.price}>₹ {property.propertyAmt?.toLocaleString()}</p>

                        {property.additionalInfo && (
                            <div style={styles.infoBox}>
                                <h4 style={styles.infoTitle}>Description</h4>
                                <p style={styles.infoText}>{property.additionalInfo}</p>
                            </div>
                        )}

                        <div style={styles.infoBox}>
                            <h4 style={styles.infoTitle}>Contact Information</h4>
                            <p style={styles.infoText}>👤 Owner: <strong>{property.ownerName}</strong></p>
                            <p style={styles.infoText}>📞 Phone: <strong>{property.contactNumber}</strong></p>
                        </div>

                        <div style={styles.btnRow}>
                            <button style={styles.btnBook} onClick={() => {
                                if (!userInfo) { navigate("/login"); return; }
                                setShowBooking(!showBooking);
                            }}>
                                📅 Book Appointment
                            </button>
                            <a href={`tel:${property.contactNumber}`} style={styles.btnContact}>
                                📞 Call Owner
                            </a>
                            <button
                                style={{
                                    padding: "12px 16px",
                                    background: isWishlisted ? "#ffebee" : "#fff",
                                    color: isWishlisted ? "#c62828" : "#555",
                                    border: "2px solid #ddd",
                                    borderRadius: "8px", fontWeight: 600,
                                    fontSize: "15px", cursor: "pointer",
                                }}
                                onClick={handleWishlist}
                            >
                                {isWishlisted ? "❤️" : "🤍"}
                            </button>
                        </div>

                        {/* Booking Form */}
                        {showBooking && (
                            <div style={styles.bookingForm}>
                                <h4 style={styles.infoTitle}>📅 Book an Appointment</h4>
                                <p style={{ color: "#666", fontSize: "14px", marginBottom: "16px" }}>
                                    Select your preferred visit date and time
                                </p>

                                <div style={styles.formField}>
                                    <label style={styles.formLabel}>📞 Phone Number</label>
                                    <input
                                        style={styles.input}
                                        type="tel"
                                        placeholder="Your phone number"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                    />
                                </div>

                                <div style={styles.formField}>
                                    <label style={styles.formLabel}>📅 Preferred Date</label>
                                    <input
                                        style={styles.input}
                                        type="date"
                                        value={preferredDate}
                                        min={new Date().toISOString().split("T")[0]}
                                        onChange={(e) => {
                                            setPreferredDate(e.target.value);
                                            setSelectedDate(e.target.value);
                                            setPreferredTime("");
                                        }}
                                    />
                                </div>

                                <div style={styles.formField}>
                                    <label style={styles.formLabel}>⏰ Preferred Time Slot</label>
                                    {!selectedDate && (
                                        <p style={{ color: "#aaa", fontSize: "13px" }}>Please select a date first</p>
                                    )}
                                    {selectedDate && (
                                        <div style={styles.timeSlots}>
                                            {[
                                                { label: "🌅 Morning", value: "Morning (9AM - 12PM)" },
                                                { label: "☀️ Afternoon", value: "Afternoon (12PM - 4PM)" },
                                                { label: "🌆 Evening", value: "Evening (4PM - 7PM)" },
                                            ].map((slot) => {
                                                const isBooked = bookedSlots.some(
                                                    (b) => b.preferredDate === selectedDate && b.preferredTime === slot.value
                                                );
                                                return (
                                                    <div
                                                        key={slot.value}
                                                        style={{
                                                            ...styles.timeSlot,
                                                            background: isBooked ? "#f5f5f5" :
                                                                preferredTime === slot.value ? "#1a73e8" : "#fff",
                                                            color: isBooked ? "#bbb" :
                                                                preferredTime === slot.value ? "#fff" : "#333",
                                                            border: isBooked ? "2px solid #eee" :
                                                                preferredTime === slot.value ? "2px solid #1a73e8" : "2px solid #ddd",
                                                            cursor: isBooked ? "not-allowed" : "pointer",
                                                            position: "relative",
                                                        }}
                                                        onClick={() => !isBooked && setPreferredTime(slot.value)}
                                                    >
                                                        {slot.label}
                                                        {isBooked && (
                                                            <span style={{
                                                                display: "block", fontSize: "10px",
                                                                color: "#e53935", fontWeight: 700,
                                                            }}>Booked</span>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>

                                <div style={styles.formField}>
                                    <label style={styles.formLabel}>📝 Message to Owner (optional)</label>
                                    <textarea
                                        style={{ ...styles.input, height: "80px", resize: "vertical" }}
                                        placeholder="Any specific questions or requests..."
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                    />
                                </div>

                                <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
                                    <button style={styles.btnBook} onClick={handleBook} disabled={booking}>
                                        {booking ? "Submitting..." : "Confirm Appointment"}
                                    </button>
                                    <button style={styles.btnCancel} onClick={() => setShowBooking(false)}>
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" },
    backBtn: {
        background: "none", border: "none", color: "#1a73e8",
        fontWeight: 600, fontSize: "15px", cursor: "pointer", marginBottom: "24px", padding: 0,
    },
    layout: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px" },
    imageSection: {},
    mainImgWrap: { position: "relative", borderRadius: "12px", overflow: "hidden", height: "320px", background: "#f5f5f5" },
    mainImg: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "64px" },
    adBadge: {
        position: "absolute", top: "14px", left: "14px",
        color: "#fff", padding: "6px 16px", borderRadius: "20px",
        fontSize: "13px", fontWeight: 700,
    },
    arrowLeft: {
        position: "absolute", left: "12px", top: "50%",
        transform: "translateY(-50%)", background: "rgba(0,0,0,0.5)",
        color: "#fff", border: "none", borderRadius: "50%",
        width: "40px", height: "40px", fontSize: "24px",
        cursor: "pointer", display: "flex", alignItems: "center",
        justifyContent: "center", zIndex: 2,
    },
    arrowRight: {
        position: "absolute", right: "12px", top: "50%",
        transform: "translateY(-50%)", background: "rgba(0,0,0,0.5)",
        color: "#fff", border: "none", borderRadius: "50%",
        width: "40px", height: "40px", fontSize: "24px",
        cursor: "pointer", display: "flex", alignItems: "center",
        justifyContent: "center", zIndex: 2,
    },
    imgCounter: {
        position: "absolute", bottom: "12px", right: "12px",
        background: "rgba(0,0,0,0.6)", color: "#fff",
        padding: "4px 12px", borderRadius: "20px",
        fontSize: "13px", fontWeight: 600,
    },
    thumbRow: { display: "flex", gap: "10px", marginTop: "12px", flexWrap: "wrap" },
    thumb: { width: "72px", height: "72px", objectFit: "cover", borderRadius: "8px", cursor: "pointer" },
    detailSection: {},
    typeBadge: {
        display: "inline-block", background: "#e8f0fe", color: "#1a73e8",
        padding: "4px 14px", borderRadius: "20px", fontSize: "13px",
        fontWeight: 600, marginBottom: "12px",
    },
    address: { fontSize: "22px", fontWeight: 700, color: "#1a1a1a", marginBottom: "8px" },
    price: { fontSize: "26px", fontWeight: 800, color: "#2e7d32", marginBottom: "20px" },
    infoBox: {
        background: "#fff", borderRadius: "10px", padding: "16px 20px",
        marginBottom: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    },
    infoTitle: { fontWeight: 700, fontSize: "15px", color: "#1a1a1a", marginBottom: "8px" },
    infoText: { color: "#555", fontSize: "14px", marginBottom: "4px", lineHeight: 1.6 },
    btnRow: { display: "flex", gap: "12px", marginBottom: "16px" },
    btnBook: {
        flex: 1, padding: "12px", background: "#1a73e8", color: "#fff",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "15px", cursor: "pointer",
    },
    btnContact: {
        flex: 1, padding: "12px", background: "#e8f5e9", color: "#2e7d32",
        border: "2px solid #a5d6a7", borderRadius: "8px", fontWeight: 600,
        fontSize: "15px", cursor: "pointer", textDecoration: "none", textAlign: "center",
    },
    bookingForm: {
        background: "#fff", borderRadius: "10px", padding: "20px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    },
    formField: { marginBottom: "14px" },
    formLabel: {
        display: "block", fontSize: "13px", fontWeight: 600,
        color: "#555", marginBottom: "6px",
    },
    timeSlots: { display: "flex", gap: "10px", flexWrap: "wrap" },
    timeSlot: {
        padding: "10px 16px", borderRadius: "8px", cursor: "pointer",
        fontSize: "14px", fontWeight: 600, transition: "all 0.2s",
    },
    input: {
        width: "100%", padding: "10px 14px", border: "1px solid #ddd",
        borderRadius: "8px", fontSize: "14px", boxSizing: "border-box", outline: "none",
    },
    btnCancel: {
        flex: 1, padding: "12px", background: "#f5f5f5", color: "#555",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "15px", cursor: "pointer",
    },
};

export default PropertyDetailPage;