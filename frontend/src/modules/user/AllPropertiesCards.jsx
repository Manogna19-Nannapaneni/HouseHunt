import { FaHeart, FaRegHeart } from "react-icons/fa";
import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { Button, Card, Modal, Carousel, Col, Form, InputGroup, Row, Spinner } from 'react-bootstrap';
// import { Col, Form, Input, Row, message } from 'antd';
import { Link } from 'react-router-dom';
import { message } from 'antd';

const AllPropertiesCards = ({ loggedIn }) => {
   const [index, setIndex] = useState(0);
   const [show, setShow] = useState(false);
   const [allProperties, setAllProperties] = useState([]);
   const [loading, setLoading] = useState(true);
   const [filterPropertyType, setPropertyType] = useState('');
   const [filterPropertyAdType, setPropertyAdType] = useState('');
   const [filterPropertyAddress, setPropertyAddress] = useState('');
   const [maxPrice, setMaxPrice] = useState('');
   const [sortOrder, setSortOrder] = useState('');
   const [propertyOpen] = useState(null)
   const [userDetails, setUserDetails] = useState({
      fullName: '',
      phone: 0,
   })
   const [favorites, setFavorites] = useState(
      JSON.parse(localStorage.getItem("favorites")) || []
   );
   const handleChange = (e) => {
      const { name, value } = e.target;
      setUserDetails({ ...userDetails, [name]: value });
   };

   const handleClose = () => setShow(false);



   const getAllProperties = async () => {
      try {
         setLoading(true);

         const res = await axios.get('http://localhost:8001/api/user/getAllProperties');
         setAllProperties(res.data.data);
         setLoading(false);
      } catch (error) {
         console.log(error);
         setLoading(false);
      }
   };

   const handleBooking = async (status, propertyId, ownerId) => {
      try {
         await axios.post(`http://localhost:8001/api/user/bookinghandle/${propertyId}`, { userDetails, status, ownerId }, {
            headers: {
               Authorization: `Bearer ${localStorage.getItem('token')}`
            }
         })
            .then((res) => {
               if (res.data.success) {
                  message.success(res.data.message)
                  handleClose()
               }
               else {
                  message.error(res.data.message)
               }
            })
      } catch (error) {
         console.log(error);
      }
   }
   const toggleFavorite = (property) => {
      let updatedFavorites;

      if (favorites.some((item) => item._id === property._id)) {
         updatedFavorites = favorites.filter(
            (item) => item._id !== property._id
         );
         message.info("Removed from Favorites");
      } else {
         updatedFavorites = [...favorites, property];
         message.success("Added to Favorites");
      }

      setFavorites(updatedFavorites);
      localStorage.setItem(
         "favorites",
         JSON.stringify(updatedFavorites)
      );
   };

   useEffect(() => {
      getAllProperties();
   }, []);



   const handleSelect = (selectedIndex) => {
      setIndex(selectedIndex);
   };

   const filteredProperties = allProperties
      .filter(
         (property) =>
            filterPropertyAddress === '' ||
            property.propertyAddress
               .toLowerCase()
               .includes(filterPropertyAddress.toLowerCase())
      )
      .filter(
         (property) =>
            filterPropertyAdType === '' ||
            property.propertyAdType.toLowerCase().includes(filterPropertyAdType.toLowerCase())
      )
      .filter(
         (property) =>
            filterPropertyType === '' ||
            property.propertyType.toLowerCase().includes(filterPropertyType.toLowerCase())
      )
      .filter(
         (property) =>
            maxPrice === '' ||
            Number(property.propertyAmt) <= Number(maxPrice)
      )
      .sort((a, b) => {
         if (sortOrder === "lowToHigh") {
            return a.propertyAmt - b.propertyAmt;
         }

         if (sortOrder === "highToLow") {
            return b.propertyAmt - a.propertyAmt;
         }

         return 0;
      });
   return (
      <>
         <div
            className="mt-4 text-center"
            style={{
               background: "#f8f9fa",
               padding: "20px",
               borderRadius: "15px",
               boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
               width: "90%",
               margin: "auto"
            }}
         >
            <p className="mt-3">Filter By: </p>
            <input
               type="text"
               placeholder=": Address"
               value={filterPropertyAddress}
               onChange={(e) => setPropertyAddress(e.target.value)}
               style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                  margin: "10px",
                  width: "220px"
               }}
            />
            <select
               value={filterPropertyAdType}
               onChange={(e) => setPropertyAdType(e.target.value)}
               style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                  margin: "10px",
                  width: "180px"
               }}
            >
               <option value="">All Ad Types</option>
               <option value="sale">Sale</option>
               <option value="rent">Rent</option>
            </select>
            <select
               value={filterPropertyType}
               onChange={(e) => setPropertyType(e.target.value)}
               style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                  margin: "10px",
                  width: "180px"
               }}
            >
               <option value="">All Types</option>
               <option value="commercial">Commercial</option>
               <option value="land/plot">land/Plot</option>
               <option value="residential">Residential</option>
            </select>
            <input
               type="number"
               placeholder="Max Price"
               value={maxPrice}
               onChange={(e) => setMaxPrice(e.target.value)}
               style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                  margin: "10px",
                  width: "180px"
               }}
            />
            <select
               value={sortOrder}
               onChange={(e) => setSortOrder(e.target.value)}
               style={{
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                  margin: "10px",
                  width: "200px"
               }}
            >
               <option value="">Sort By Price</option>
               <option value="lowToHigh">Low to High</option>
               <option value="highToLow">High to Low</option>
            </select>
         </div>
         {
            loading ? (
               <div className="text-center mt-5">
                  <Spinner animation="border" variant="dark" />
                  <h5 className="mt-3">Loading Properties...</h5>
               </div>
            ) : (
               <div className="d-flex flex-wrap justify-content-center mt-5">
                  {filteredProperties && filteredProperties.length > 0 ? (
                     filteredProperties.map((property) => (
                        <Card
                           key={property._id}
                           style={{
                              width: '20rem',
                              margin: '15px',
                              borderRadius: '15px',
                              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                              cursor: 'pointer'
                           }}
                           onMouseEnter={(e) => {
                              e.currentTarget.style.transform = "scale(1.03)";
                              e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,0,0,0.25)";
                           }}
                           onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "scale(1)";
                              e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                           }}
                        >
                           <Card.Body>
                              <Card.Title style={{ position: "relative" }}>
                                 <img
                                    src={`http://localhost:8001${property.propertyImage[0].path}`}
                                    alt='house'
                                    style={{
                                       width: "100%",
                                       height: "220px",
                                       objectFit: "cover",
                                       borderRadius: "10px"
                                    }}
                                 />

                                 <button
                                    onClick={() => toggleFavorite(property)}
                                    style={{
                                       position: "absolute",
                                       top: "10px",
                                       right: "10px",
                                       background: "white",
                                       border: "none",
                                       borderRadius: "50%",
                                       width: "40px",
                                       height: "40px",
                                       cursor: "pointer",
                                       boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                                       display: "flex",
                                       alignItems: "center",
                                       justifyContent: "center"
                                    }}
                                 >
                                    {
                                       favorites.some(item => item._id === property._id)
                                          ? <FaHeart color="red" size={22} />
                                          : <FaRegHeart color="black" size={22} />
                                    }
                                 </button>
                              </Card.Title>
                              <Card.Text>
                                 <p style={{ fontWeight: 600 }} className='my-1'>Location:</p> {property.propertyAddress} <br />
                                 <p style={{ fontWeight: 600 }} className='my-1'>Property Type:</p> {property.propertyType} <br />
                                 <p style={{ fontWeight: 600 }} className='my-1'>Ad Type:</p> {property.propertyAdType} <br />
                                 {!loggedIn ? (
                                    <>
                                    </>
                                 ) : (
                                    <>
                                       <p style={{ fontWeight: 600 }} className='my-1'>Owner Contact:</p> {property.ownerContact} <br />
                                       <p style={{ fontWeight: 600 }} className='my-1'>Availabilty:</p> {property.isAvailable} <br />
                                       <p style={{ fontWeight: 600 }} className='my-1'>Property Amount:</p> Rs.{property.propertyAmt}<br />
                                    </>
                                 )}
                              </Card.Text>
                              {
                                 !loggedIn ? (<>
                                    <p style={{ fontSize: 12, color: 'orange', marginTop: 20 }}>For more details, click on get info</p>
                                    <Link to={'/login'}>
                                       <Button style={{ float: 'left' }} variant="outline-dark">
                                          Get Info
                                       </Button>
                                    </Link></>
                                 ) : (
                                    <div>
                                       {
                                          property.isAvailable === "Available" ? <><p style={{ float: 'left', fontSize: 12, color: 'orange' }}>Get More Info of the Property</p>

                                             <Link to={`/property/${property._id}`}>
                                                <Button style={{ float: 'right' }} variant="outline-dark">
                                                   Get Info
                                                </Button>
                                             </Link>
                                             <Modal show={show && propertyOpen === property._id} onHide={handleClose}>
                                                <Modal.Header closeButton>
                                                   <Modal.Title>Property Info</Modal.Title>
                                                </Modal.Header>
                                                <Modal.Body>
                                                   {property.propertyImage && property.propertyImage.length > 0 && (
                                                      <Carousel activeIndex={index} onSelect={handleSelect}>
                                                         {property.propertyImage.map((image, idx) => (
                                                            <Carousel.Item key={idx}>
                                                               <img
                                                                  src={`http://localhost:8001${image.path}`}
                                                                  alt={`house-${idx + 1}`}
                                                                  className="d-block w-100"
                                                               />
                                                            </Carousel.Item>
                                                         ))}
                                                      </Carousel>
                                                   )}
                                                   <div>
                                                      <div className="d-flex my-3">
                                                         <div>
                                                            <p className='my-1'><b>Owner Contact:</b> {property.ownerContact} </p>
                                                            <p className='my-1'><b>Availabilty:</b> {property.isAvailable} </p>
                                                            <p className='my-1'><b>Property Amount: </b>Rs.{property.propertyAmt}</p>
                                                         </div>
                                                         <div className="mx-4">
                                                            <p className='my-1'><b>Location:</b> {property.propertyAddress} </p>
                                                            <p className='my-1'><b>Property Type:</b> {property.propertyType} </p>
                                                            <p className='my-1'><b>Ad Type: </b>{property.propertyAdType}</p>
                                                         </div>
                                                      </div>
                                                      <p className='my-1'><b>Additional Info: </b>{property.additionalInfo}</p>
                                                   </div>
                                                   <hr />
                                                   <div>
                                                      <span className='w-100'><h4><b>Your Details to confirm booking</b></h4></span>
                                                      <Form onSubmit={(e) => {
                                                         e.preventDefault();
                                                         handleBooking('pending', property._id, property.ownerId)
                                                      }}>
                                                         <Row className="mb-3">
                                                            <Form.Group as={Col} md="6">
                                                               <Form.Label>Full Name</Form.Label>
                                                               <InputGroup hasValidation>
                                                                  <Form.Control
                                                                     type="text"
                                                                     placeholder="Full Name"
                                                                     aria-describedby="inputGroupPrepend"
                                                                     required
                                                                     name='fullName'
                                                                     value={userDetails.fullName}
                                                                     onChange={handleChange}
                                                                  />
                                                               </InputGroup>
                                                            </Form.Group>
                                                            <Form.Group as={Col} md="6">
                                                               <Form.Label>Phone Number</Form.Label>
                                                               <InputGroup hasValidation>
                                                                  <Form.Control
                                                                     type="number"
                                                                     placeholder="Phone Number"
                                                                     aria-describedby="inputGroupPrepend"
                                                                     required
                                                                     name='phone'
                                                                     value={userDetails.phone}
                                                                     onChange={handleChange}
                                                                  />
                                                               </InputGroup>
                                                            </Form.Group>
                                                         </Row>
                                                         <Button type='submit' variant="secondary">
                                                            Book Property
                                                         </Button>
                                                      </Form>
                                                   </div>


                                                </Modal.Body>
                                             </Modal></> : <p>Not Available</p>
                                       }
                                    </div>
                                 )
                              }
                           </Card.Body>
                        </Card>
                     ))
                  ) : (
                     <p>No Properties available at the moment.</p>
                  )}
               </div>
            )
         }
      </>
   );
};


export default AllPropertiesCards;



