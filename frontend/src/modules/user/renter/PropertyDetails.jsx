import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { message } from 'antd';
import { useParams } from 'react-router-dom';

const PropertyDetails = () => {

    const { id } = useParams();

    const [property, setProperty] = useState(null);



    const getProperty = React.useCallback(async () => {
        try {

            const res = await axios.get(
                `http://localhost:8001/api/user/get-property/${id}`
            );

            if (res.data.success) {
                setProperty(res.data.data);
            }

        } catch (error) {
            console.log(error);
        }
    }, [id]);
    useEffect(() => {
        getProperty();
    }, [getProperty]);

    if (!property) {
        return <h3 className='text-center mt-5'>Loading...</h3>;
    }
    const handleBooking = async () => {

        try {

            const user = JSON.parse(localStorage.getItem("user"));

            const res = await axios.post(
                `http://localhost:8001/api/user/bookinghandle/${property._id}`,
                {
                    userDetails: {
                        fullName: user.fullName || user.name,
                        phone: "9876543210"
                    },
                    status: "pending",
                    userId: user._id,
                    ownerId: property.ownerId
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            if (res.data.success) {
                message.success("Property booked successfully");
            } else {
                message.error(res.data.message);
            }

        } catch (error) {
            console.log(error);
            message.error("Booking failed");
        }
    };

    return (
        <div
            className="container mt-5"
            style={{
                maxWidth: "1100px"
            }}
        >

            <div
                className="card p-4"
                style={{
                    borderRadius: "20px",
                    border: "none",
                    boxShadow: "0 8px 20px rgba(0,0,0,0.15)"
                }}
            >

                {
                    property.propertyImage &&
                    property.propertyImage.length > 0 && (

                        <img
                            src={`http://localhost:8001${property.propertyImage[0].path}`}
                            alt="property"
                            className="img-fluid rounded"
                            style={{
                                width: "100%",
                                height: '500px',
                                objectFit: 'cover',
                                borderRadius: "15px"
                            }}
                        />
                    )
                }

                <h2
                    className="mt-4"
                    style={{
                        fontWeight: "700",
                        color: "#222"
                    }}
                >
                    {property.propertyType}
                </h2>

                <h4
                    style={{
                        color: "#198754",
                        fontWeight: "bold",
                        marginTop: "15px",
                        fontSize: "28px"
                    }}
                >
                    ₹ {property.propertyAmt}
                </h4>

                <p>
                    <strong>Ad Type:</strong> {property.propertyAdType}
                </p>

                <p>
                    <strong>Address:</strong> {property.propertyAddress}
                </p>

                <p>
                    <strong>Owner Name:</strong> {property.ownerName}
                </p>

                <p>
                    <strong>Owner Contact:</strong> {property.ownerContact}
                </p>

                <p>
                    <strong>Availability:</strong>{" "}
                    <span
                        style={{
                            background:
                                property.isAvailable === "Available"
                                    ? "#198754"
                                    : "#dc3545",
                            color: "white",
                            padding: "6px 12px",
                            borderRadius: "20px",
                            fontSize: "14px"
                        }}
                    >
                        {property.isAvailable}
                    </span>
                </p>

                <p>
                    <strong>Description:</strong> {property.additionalInfo}
                </p>

                <button
                    className="btn btn-dark"
                    onClick={handleBooking}
                    style={{
                        marginTop: "20px",
                        padding: "10px 25px",
                        borderRadius: "10px",
                        fontWeight: "600"
                    }}
                    disabled={property.isAvailable === "Unavailable"}
                >
                    Book Property
                </button>

            </div>

        </div>
    );
};

export default PropertyDetails;