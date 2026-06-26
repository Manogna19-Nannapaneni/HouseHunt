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
    const [reviews, setReviews] = useState([]);
    const [avgRating, setAvgRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);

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
                setIsWishlisted(data.some((p) => p._id === id));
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

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const { data } = await API.get(`/reviews/${id}`);
                setReviews(data.reviews);
                setAvgRating(data.avgRating);
                setTotalReviews(data.total);
            } catch (err) { }
        };
        fetchReviews();
    }, [id]);

    const handleBook = async () => {
        if (!userInfo) { navigate("/login"); return; }
        if (!phone) { toast.error("Please enter your phone number"); return; }
        if (!preferredDate) { toast.error("Please select a preferred date"); return; }
        if (!preferredTime) { toast.error("Please select a time slot"); return; }
        setBooking(true);
        try {
            await API.post("/bookings", { propertyId: id, phone, preferredDate, preferredTime, message });
            toast.success("Appointment request submitted!");
            setShowBooking(false);
            setPhone(""); setPreferredDate(""); setPreferredTime(""); setMessage("");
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

    const handleReviewSubmit = async () => {
        if (!reviewComment.trim()) { toast.error("Please write a comment"); return; }
        setSubmittingReview(true);
        try {
            const { data } = await API.post(`/reviews/${id}`, {
                rating: reviewRating,
                comment: reviewComment,
            });
            setReviews([data, ...reviews]);
            setTotalReviews(totalReviews + 1);
            setShowReviewForm(false);
            setReviewComment("");
            setReviewRating(5);
            toast.success("Review submitted!");
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to submit review");
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleDeleteReview = async (reviewId) => {
        try {
            await API.delete(`/reviews/${reviewId}`);
            setReviews(reviews.filter((r) => r._id !== reviewId));
            setTotalReviews(totalReviews - 1);
            toast.success("Review deleted");
        } catch (err) {
            toast.error("Failed to delete review");
        }
    };

    const renderStars = (rating, interactive = false, onSelect = null) => (
        <div style={{ display: "flex", gap: "4px" }}>
            {[1, 2, 3, 4, 5].map((star) => (
                <span
                    key={star}
                    style={{
                        fontSize: interactive ? "32px" : "16px",
                        cursor: interactive ? "pointer" : "default",
                        color: star <= rating ? "#C9A84C" : "#E0D9CC",
                    }}
                    onClick={() => interactive && onSelect && onSelect(star)}
                >
                    ★
                </span>
            ))}
        </div>
    );

    if (loading) return (
        <div style={{ fontFamily: "'Inter', sans-serif" }}>
            <Navbar />
            <div style={{ textAlign: "center", marginTop: "80px", color: "#8A8A8A" }}>
                Loading property...
            </div>
        </div>
    );

    if (!property) return null;

    const timeSlots = [
        { label: "9:00 AM - 11:00 AM", value: "9:00 AM - 11:00 AM" },
        { label: "11:00 AM - 1:00 PM", value: "11:00 AM - 1:00 PM" },
        { label: "1:00 PM - 3:00 PM", value: "1:00 PM - 3:00 PM" },
        { label: "3:00 PM - 5:00 PM", value: "3:00 PM - 5:00 PM" },
        { label: "5:00 PM - 6:00 PM", value: "5:00 PM - 6:00 PM" },
    ];
    return (
        <div style={{ fontFamily: "'Inter', sans-serif", background: "#F8F6F2", minHeight: "100vh" }}>
            <Navbar />

            {/* Breadcrumb */}
            <div style={styles.breadcrumb}>
                <button style={styles.breadcrumbBtn} onClick={() => navigate("/properties")}>
                    ← Back to Properties
                </button>
                <span style={styles.breadcrumbSep}>/</span>
                <span style={styles.breadcrumbCurrent}>{property.propertyType}</span>
            </div>

            <div style={styles.container}>
                <div style={styles.layout}>

                    {/* Left - Images */}
                    <div>
                        <div style={styles.mainImgWrap}>
                            {property.images?.length > 0 ? (
                                <>
                                    <img
                                        src={property.images[activeImg]?.imageUrl}
                                        alt="property"
                                        style={styles.mainImg}
                                    />
                                    {property.images.length > 1 && (
                                        <>
                                            <button style={styles.arrowLeft} onClick={() => setActiveImg((p) => p === 0 ? property.images.length - 1 : p - 1)}>‹</button>
                                            <button style={styles.arrowRight} onClick={() => setActiveImg((p) => p === property.images.length - 1 ? 0 : p + 1)}>›</button>
                                            <div style={styles.imgCounter}>{activeImg + 1} / {property.images.length}</div>
                                        </>
                                    )}
                                </>
                            ) : (
                                <div style={styles.noImg}>🏠</div>
                            )}
                            <div style={{
                                ...styles.adBadge,
                                background: property.propertyAdType === "Rent" ? "#1B3A6B" :
                                    property.propertyAdType === "Lease" ? "#6A1B9A" : "#2E7D32",
                            }}>
                                For {property.propertyAdType}
                            </div>
                        </div>

                        {property.images?.length > 1 && (
                            <div style={styles.thumbRow}>
                                {property.images.map((img, i) => (
                                    <img
                                        key={i} src={img.imageUrl} alt={`thumb-${i}`}
                                        style={{
                                            ...styles.thumb,
                                            border: i === activeImg ? "3px solid #C9A84C" : "3px solid transparent",
                                            opacity: i === activeImg ? 1 : 0.6,
                                        }}
                                        onClick={() => setActiveImg(i)}
                                    />
                                ))}
                            </div>
                        )}

                        {/* Reviews Section - LEFT COLUMN BOTTOM */}
                        <div style={styles.reviewsSection}>
                            <div style={styles.ratingHeader}>
                                <div>
                                    <p style={styles.sectionTag}>GUEST REVIEWS</p>
                                    <h3 style={styles.reviewTitle}>Ratings & Reviews</h3>
                                    <div style={styles.goldBarSmall} />
                                </div>
                                {userInfo && (
                                    <button
                                        style={styles.btnWriteReview}
                                        onClick={() => setShowReviewForm(!showReviewForm)}
                                    >
                                        ✍️ Write Review
                                    </button>
                                )}
                            </div>

                            {/* Average Rating */}
                            {totalReviews > 0 && (
                                <div style={styles.avgRatingBox}>
                                    <div style={styles.avgNumber}>{avgRating}</div>
                                    <div>
                                        {renderStars(Math.round(avgRating))}
                                        <p style={styles.avgLabel}>
                                            {totalReviews} review{totalReviews !== 1 ? "s" : ""}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Review Form */}
                            {showReviewForm && (
                                <div style={styles.reviewForm}>
                                    <p style={styles.reviewFormTitle}>Share Your Experience</p>
                                    <div style={styles.formField}>
                                        <label style={styles.formLabel}>YOUR RATING</label>
                                        {renderStars(reviewRating, true, setReviewRating)}
                                    </div>
                                    <div style={styles.formField}>
                                        <label style={styles.formLabel}>YOUR REVIEW</label>
                                        <textarea
                                            style={{ ...styles.formInput, height: "90px", resize: "vertical" }}
                                            placeholder="Share your experience with this property..."
                                            value={reviewComment}
                                            onChange={(e) => setReviewComment(e.target.value)}
                                        />
                                    </div>
                                    <div style={{ display: "flex", gap: "10px" }}>
                                        <button
                                            style={styles.btnConfirm}
                                            onClick={handleReviewSubmit}
                                            disabled={submittingReview}
                                        >
                                            {submittingReview ? "Submitting..." : "Submit Review"}
                                        </button>
                                        <button
                                            style={styles.btnCancelBook}
                                            onClick={() => setShowReviewForm(false)}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Reviews List */}
                            {reviews.length === 0 ? (
                                <div style={styles.noReviews}>
                                    <p>⭐ No reviews yet. Be the first to review!</p>
                                </div>
                            ) : (
                                <div style={styles.reviewsList}>
                                    {reviews.map((review) => (
                                        <div key={review._id} style={styles.reviewCard}>
                                            <div style={styles.reviewTop}>
                                                <div style={styles.reviewAvatar}>
                                                    {review.userName?.charAt(0).toUpperCase()}
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={styles.reviewName}>{review.userName}</div>
                                                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                        {renderStars(review.rating)}
                                                        <span style={styles.reviewDate}>
                                                            {new Date(review.createdAt).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>
                                                {(userInfo?._id === review.userId || userInfo?.role === "admin") && (
                                                    <button
                                                        style={styles.reviewDeleteBtn}
                                                        onClick={() => handleDeleteReview(review._id)}
                                                    >
                                                        ✕
                                                    </button>
                                                )}
                                            </div>
                                            <p style={styles.reviewComment}>{review.comment}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right - Details */}
                    <div>
                        <div style={styles.detailCard}>
                            <div style={styles.typeBadgeWrap}>
                                <span style={styles.typeBadge}>{property.propertyType}</span>
                                <button style={{
                                    ...styles.wishlistBtn,
                                    background: isWishlisted ? "#FFF0F0" : "#F8F6F2",
                                    color: isWishlisted ? "#C62828" : "#8A8A8A",
                                }} onClick={handleWishlist}>
                                    {isWishlisted ? "❤️ Saved" : "🤍 Save"}
                                </button>
                            </div>

                            <h2 style={styles.address}>{property.propertyAddress}</h2>
                            <div style={styles.goldBar} />
                            <p style={styles.price}>₹ {property.propertyAmt?.toLocaleString()}</p>

                            {/* Rating Summary on right side */}
                            {totalReviews > 0 && (
                                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
                                    {renderStars(Math.round(avgRating))}
                                    <span style={{ color: "#C9A84C", fontWeight: 700, fontSize: "15px" }}>
                                        {avgRating}
                                    </span>
                                    <span style={{ color: "#8A8A8A", fontSize: "13px" }}>
                                        ({totalReviews} reviews)
                                    </span>
                                </div>
                            )}

                            {property.additionalInfo && (
                                <div style={styles.infoSection}>
                                    <h4 style={styles.infoTitle}>About this Property</h4>
                                    <p style={styles.infoText}>{property.additionalInfo}</p>
                                </div>
                            )}

                            <div style={styles.contactSection}>
                                <h4 style={styles.infoTitle}>Contact Information</h4>
                                <div style={styles.contactRow}>
                                    <div style={styles.contactItem}>
                                        <span style={styles.contactIcon}>👤</span>
                                        <div>
                                            <div style={styles.contactLabel}>Owner</div>
                                            <div style={styles.contactValue}>{property.ownerName}</div>
                                        </div>
                                    </div>
                                    <div style={styles.contactItem}>
                                        <span style={styles.contactIcon}>📞</span>
                                        <div>
                                            <div style={styles.contactLabel}>Phone</div>
                                            <div style={styles.contactValue}>{property.contactNumber}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={styles.actionBtns}>
                                <button style={styles.btnBook} onClick={() => {
                                    if (!userInfo) { navigate("/login"); return; }
                                    setShowBooking(!showBooking);
                                }}>
                                    📅 Book Appointment
                                </button>
                                <a href={`tel:${property.contactNumber}`} style={styles.btnCall}>
                                    📞 Call Owner
                                </a>
                            </div>
                        </div>

                        {/* Booking Form */}
                        {showBooking && (
                            <div style={styles.bookingCard}>
                                <h4 style={styles.bookingTitle}>📅 Schedule a Visit</h4>
                                <div style={styles.goldBarSmall} />
                                <p style={styles.bookingSubtitle}>
                                    Choose your preferred date and time for a property visit
                                </p>

                                <div style={styles.formField}>
                                    <label style={styles.formLabel}>PHONE NUMBER</label>
                                    <input
                                        style={styles.formInput}
                                        type="tel"
                                        placeholder="Your phone number"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                    />
                                </div>

                                <div style={styles.formField}>
                                    <label style={styles.formLabel}>PREFERRED DATE</label>
                                    <input
                                        style={styles.formInput}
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
                                    <label style={styles.formLabel}>TIME SLOT</label>
                                    {!selectedDate ? (
                                        <p style={{ color: "#8A8A8A", fontSize: "13px" }}>
                                            Please select a date first
                                        </p>
                                    ) : (
                                        <div style={styles.timeSlots}>
                                            {timeSlots.map((slot) => {
                                                const isBooked = bookedSlots.some(
                                                    (b) => b.preferredDate === selectedDate &&
                                                        b.preferredTime === slot.value
                                                );
                                                return (
                                                    <div
                                                        key={slot.value}
                                                        style={{
                                                            ...styles.timeSlot,
                                                            background: isBooked ? "#F5F5F5" :
                                                                preferredTime === slot.value ? "#1B3A6B" : "#fff",
                                                            color: isBooked ? "#ccc" :
                                                                preferredTime === slot.value ? "#fff" : "#2C2C2C",
                                                            border: isBooked ? "2px solid #eee" :
                                                                preferredTime === slot.value ?
                                                                    "2px solid #1B3A6B" : "2px solid #E8E4DD",
                                                            cursor: isBooked ? "not-allowed" : "pointer",
                                                        }}
                                                        onClick={() => !isBooked && setPreferredTime(slot.value)}
                                                    >
                                                        {slot.label}
                                                        {isBooked && (
                                                            <div style={{ fontSize: "10px", color: "#e53935", fontWeight: 700 }}>
                                                                Booked
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>

                                <div style={styles.formField}>
                                    <label style={styles.formLabel}>MESSAGE (OPTIONAL)</label>
                                    <textarea
                                        style={{ ...styles.formInput, height: "80px", resize: "vertical" }}
                                        placeholder="Any specific questions..."
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                    />
                                </div>

                                <div style={{ display: "flex", gap: "12px" }}>
                                    <button style={styles.btnConfirm} onClick={handleBook} disabled={booking}>
                                        {booking ? "Submitting..." : "Confirm Appointment"}
                                    </button>
                                    <button style={styles.btnCancelBook} onClick={() => setShowBooking(false)}>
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
    breadcrumb: {
        background: "#fff", padding: "14px 40px",
        display: "flex", alignItems: "center", gap: "10px",
        borderBottom: "1px solid #F0EDE8",
    },
    breadcrumbBtn: {
        background: "none", border: "none", color: "#1B3A6B",
        fontWeight: 600, fontSize: "14px", cursor: "pointer", padding: 0,
    },
    breadcrumbSep: { color: "#C9A84C" },
    breadcrumbCurrent: { color: "#8A8A8A", fontSize: "14px" },
    container: { maxWidth: "1200px", margin: "0 auto", padding: "40px 20px" },
    layout: { display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "40px" },
    mainImgWrap: {
        position: "relative", borderRadius: "16px", overflow: "hidden",
        height: "380px", background: "#F0EDE8", marginBottom: "12px",
    },
    mainImg: { width: "100%", height: "100%", objectFit: "cover" },
    noImg: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "64px" },
    arrowLeft: {
        position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)",
        background: "rgba(27,58,107,0.7)", color: "#fff", border: "none",
        borderRadius: "50%", width: "44px", height: "44px", fontSize: "24px",
        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2,
    },
    arrowRight: {
        position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)",
        background: "rgba(27,58,107,0.7)", color: "#fff", border: "none",
        borderRadius: "50%", width: "44px", height: "44px", fontSize: "24px",
        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2,
    },
    imgCounter: {
        position: "absolute", bottom: "14px", right: "14px",
        background: "rgba(27,58,107,0.8)", color: "#fff",
        padding: "4px 14px", borderRadius: "100px", fontSize: "13px", fontWeight: 600,
    },
    adBadge: {
        position: "absolute", top: "16px", left: "16px",
        color: "#fff", padding: "6px 16px", borderRadius: "100px",
        fontSize: "13px", fontWeight: 700,
    },
    thumbRow: { display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "24px" },
    thumb: { width: "76px", height: "76px", objectFit: "cover", borderRadius: "10px", cursor: "pointer" },
    reviewsSection: {
        background: "#fff", borderRadius: "16px", padding: "28px 32px",
        boxShadow: "0 4px 24px rgba(27,58,107,0.10)", border: "1px solid #F0EDE8",
    },
    sectionTag: {
        fontSize: "11px", color: "#C9A84C", fontWeight: 700,
        letterSpacing: "3px", marginBottom: "6px",
    },
    reviewTitle: {
        fontSize: "20px", fontWeight: 700, color: "#1B3A6B",
        fontFamily: "'Playfair Display', serif", marginBottom: "8px",
    },
    ratingHeader: {
        display: "flex", justifyContent: "space-between",
        alignItems: "flex-start", marginBottom: "20px",
    },
    btnWriteReview: {
        padding: "10px 18px",
        background: "linear-gradient(135deg, #C9A84C, #E8C96A)",
        color: "#1B3A6B", border: "none", borderRadius: "8px",
        fontWeight: 700, fontSize: "13px", cursor: "pointer",
    },
    avgRatingBox: {
        display: "flex", alignItems: "center", gap: "16px",
        background: "#F8F6F2", borderRadius: "10px", padding: "16px 20px",
        marginBottom: "20px",
    },
    avgNumber: {
        fontSize: "48px", fontWeight: 800, color: "#C9A84C",
        fontFamily: "'Playfair Display', serif", lineHeight: 1,
    },
    avgLabel: { color: "#8A8A8A", fontSize: "13px", marginTop: "4px" },
    reviewForm: {
        background: "#F8F6F2", borderRadius: "12px", padding: "20px",
        marginBottom: "20px", border: "1px solid #F0EDE8",
    },
    reviewFormTitle: {
        fontWeight: 700, fontSize: "15px", color: "#1B3A6B",
        marginBottom: "14px",
    },
    noReviews: {
        textAlign: "center", padding: "32px", color: "#8A8A8A",
        fontSize: "14px", background: "#F8F6F2", borderRadius: "10px",
    },
    reviewsList: { display: "flex", flexDirection: "column", gap: "16px" },
    reviewCard: {
        background: "#F8F6F2", borderRadius: "12px", padding: "16px 20px",
        border: "1px solid #F0EDE8",
    },
    reviewTop: {
        display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px",
    },
    reviewAvatar: {
        width: "38px", height: "38px", borderRadius: "50%",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        color: "#C9A84C", fontWeight: 700, fontSize: "16px",
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    },
    reviewName: { fontWeight: 700, fontSize: "14px", color: "#1B3A6B", marginBottom: "4px" },
    reviewDate: { color: "#8A8A8A", fontSize: "12px" },
    reviewComment: { color: "#2C2C2C", fontSize: "14px", lineHeight: 1.6 },
    reviewDeleteBtn: {
        background: "none", border: "none", color: "#8A8A8A",
        cursor: "pointer", fontSize: "14px", padding: "4px",
    },
    detailCard: {
        background: "#fff", borderRadius: "16px", padding: "32px",
        boxShadow: "0 4px 24px rgba(27,58,107,0.10)", marginBottom: "20px",
        border: "1px solid #F0EDE8",
    },
    typeBadgeWrap: {
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginBottom: "14px",
    },
    typeBadge: {
        background: "#EEF2FF", color: "#1B3A6B",
        padding: "5px 14px", borderRadius: "100px", fontSize: "13px", fontWeight: 600,
    },
    wishlistBtn: {
        padding: "8px 16px", border: "1px solid #E8E4DD",
        borderRadius: "100px", fontWeight: 600, fontSize: "13px", cursor: "pointer",
    },
    address: {
        fontSize: "22px", fontWeight: 700, color: "#1B3A6B",
        fontFamily: "'Playfair Display', serif", marginBottom: "12px",
    },
    goldBar: {
        width: "40px", height: "2px",
        background: "linear-gradient(90deg, #C9A84C, #E8C96A)", marginBottom: "16px",
    },
    goldBarSmall: {
        width: "30px", height: "2px",
        background: "linear-gradient(90deg, #C9A84C, #E8C96A)", marginBottom: "12px",
    },
    price: {
        fontSize: "28px", fontWeight: 800, color: "#C9A84C",
        marginBottom: "20px", fontFamily: "'Playfair Display', serif",
    },
    infoSection: {
        background: "#F8F6F2", borderRadius: "10px",
        padding: "16px 20px", marginBottom: "20px",
    },
    infoTitle: {
        fontWeight: 700, fontSize: "14px", color: "#1B3A6B",
        marginBottom: "10px", letterSpacing: "0.5px",
    },
    infoText: { color: "#6B6B6B", fontSize: "14px", lineHeight: 1.7 },
    contactSection: { marginBottom: "24px" },
    contactRow: { display: "flex", gap: "20px", flexWrap: "wrap" },
    contactItem: { display: "flex", alignItems: "center", gap: "12px", flex: 1 },
    contactIcon: { fontSize: "24px" },
    contactLabel: { fontSize: "11px", color: "#8A8A8A", fontWeight: 600, letterSpacing: "0.5px" },
    contactValue: { fontSize: "15px", fontWeight: 700, color: "#1B3A6B" },
    actionBtns: { display: "flex", gap: "12px" },
    btnBook: {
        flex: 1, padding: "14px",
        background: "linear-gradient(135deg, #1B3A6B, #2D5AA0)",
        color: "#fff", border: "none", borderRadius: "10px",
        fontWeight: 700, fontSize: "15px", cursor: "pointer",
        boxShadow: "0 4px 16px rgba(27,58,107,0.25)",
    },
    btnCall: {
        flex: 1, padding: "14px",
        background: "linear-gradient(135deg, #C9A84C, #E8C96A)",
        color: "#1B3A6B", border: "none", borderRadius: "10px",
        fontWeight: 700, fontSize: "15px", cursor: "pointer",
        textDecoration: "none", textAlign: "center",
        boxShadow: "0 4px 16px rgba(201,168,76,0.25)",
    },
    bookingCard: {
        background: "#fff", borderRadius: "16px", padding: "28px 32px",
        boxShadow: "0 4px 24px rgba(27,58,107,0.10)",
        border: "1px solid #F0EDE8", borderTop: "3px solid #C9A84C",
        marginBottom: "20px",
    },
    bookingTitle: {
        fontSize: "18px", fontWeight: 700, color: "#1B3A6B",
        fontFamily: "'Playfair Display', serif", marginBottom: "8px",
    },
    bookingSubtitle: { color: "#8A8A8A", fontSize: "13px", marginBottom: "20px" },
    formField: { marginBottom: "16px" },
    formLabel: {
        display: "block", fontSize: "11px", fontWeight: 700,
        color: "#1B3A6B", marginBottom: "6px", letterSpacing: "1px",
    },
    formInput: {
        width: "100%", padding: "12px 14px", border: "2px solid #E8E4DD",
        borderRadius: "8px", fontSize: "14px", outline: "none",
        color: "#2C2C2C", background: "#FAFAF8", boxSizing: "border-box",
    },
    timeSlots: { display: "flex", gap: "10px", flexWrap: "wrap" },
    timeSlot: {
        padding: "10px 18px", borderRadius: "8px", cursor: "pointer",
        fontSize: "13px", fontWeight: 600, transition: "all 0.2s",
        whiteSpace: "nowrap",
    },
    btnConfirm: {
        flex: 1, padding: "13px",
        background: "linear-gradient(135deg, #C9A84C, #E8C96A)",
        color: "#1B3A6B", border: "none", borderRadius: "8px",
        fontWeight: 700, fontSize: "14px", cursor: "pointer",
    },
    btnCancelBook: {
        flex: 1, padding: "13px", background: "#F8F6F2", color: "#6B6B6B",
        border: "none", borderRadius: "8px", fontWeight: 600,
        fontSize: "14px", cursor: "pointer",
    },
};

export default PropertyDetailPage;