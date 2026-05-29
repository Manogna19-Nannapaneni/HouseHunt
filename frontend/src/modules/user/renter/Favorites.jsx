import React, { useState, useEffect } from "react";
import { Card, Button } from "react-bootstrap";

const Favorites = () => {
    const [favorites, setFavorites] = useState([]);

    useEffect(() => {
        const storedFavorites =
            JSON.parse(localStorage.getItem("favorites")) || [];
        setFavorites(storedFavorites);
    }, []);

    const removeFavorite = (id) => {
        const updatedFavorites = favorites.filter(
            (item) => item._id !== id
        );

        setFavorites(updatedFavorites);

        localStorage.setItem(
            "favorites",
            JSON.stringify(updatedFavorites)
        );
    };

    return (
        <div className="container mt-4">
            <h2 className="text-center mb-4">My Favorite Properties</h2>

            <div className="d-flex flex-wrap justify-content-center">
                {favorites.length > 0 ? (
                    favorites.map((property) => (
                        <Card
                            key={property._id}
                            style={{
                                width: "20rem",
                                margin: "15px",
                                borderRadius: "15px"
                            }}
                        >
                            <Card.Img
                                variant="top"
                                src={`http://localhost:8001${property.propertyImage[0].path}`}
                                style={{
                                    height: "220px",
                                    objectFit: "cover"
                                }}
                            />

                            <Card.Body>
                                <Card.Title>
                                    {property.propertyType}
                                </Card.Title>

                                <Card.Text>
                                    <strong>Location:</strong>{" "}
                                    {property.propertyAddress}
                                    <br />

                                    <strong>Price:</strong> ₹
                                    {property.propertyAmt}
                                </Card.Text>

                                <Button
                                    variant="danger"
                                    onClick={() =>
                                        removeFavorite(property._id)
                                    }
                                >
                                    Remove
                                </Button>
                            </Card.Body>
                        </Card>
                    ))
                ) : (
                    <h4>No Favorite Properties Yet</h4>
                )}
            </div>
        </div>
    );
};

export default Favorites;