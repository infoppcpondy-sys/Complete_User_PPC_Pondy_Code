import React, { useState, useEffect, useRef } from "react";
import { FaRulerCombined, FaBed, FaUserAlt, FaCalendarAlt, FaRupeeSign } from "react-icons/fa";
import { MdLocationOn } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import NewProperty from "./NewProperty";
import axios from "axios";
import FeatureProperty from "./FeatureProperty";
import pic from '../Assets/default.png';  

const Carousel = () => {
  const navigate = useNavigate();
  const [Properties, setProperties] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef(null);
  const [isAnimating, setIsAnimating] = useState(true);

   useEffect(() => {
    const fetchFeaturedProperties = async () => {
      try {
        const response = await axios.get(`${process.env.REACT_APP_API_URL}/fetch-featured-properties`);
        if (response.status === 200 && response.data.properties) {
          setProperties(response.data.properties);
        }
      } catch (error) {
      }
    };
    fetchFeaturedProperties();
  }, []);

   const handleClick = () => {
    navigate("/login");
  };

   const nextSlide = () => {
    setIsAnimating(false);
    setCurrentIndex((prevIndex) => (prevIndex + 1) % Properties.length);
    setTimeout(() => setIsAnimating(true), 3000);
  };

   const prevSlide = () => {
    setIsAnimating(false);
    setCurrentIndex((prevIndex) => (prevIndex - 1 + Properties.length) % Properties.length);
    setTimeout(() => setIsAnimating(true), 3000);
  };

   useEffect(() => {
    if (carouselRef.current) {
      carouselRef.current.style.animation = isAnimating ? "scroll 20s linear infinite" : "none";
    }
  }, [isAnimating]);

  return (
    <>
      <div
        className="p-1 mt-3"
        style={{
          background: "linear-gradient(to right, #ee9ca7 , #ffdde1)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          height: "auto",
          width: "100%",
        }}
      >
        <h3 className="m-2" style={{ color: "#763A87" }}>FEATURE PROPERTY</h3>
        <div style={{ overflow: "hidden", width: "100%", position: "relative", fontFamily: "Inter, sans-serif" }}>
          <Link to={"/login"} style={{ textDecoration: "none" }}>
            <div
              className="carousel-track p-0"
              ref={carouselRef}
              style={{
                display: "flex",
                flexWrap: "nowrap",
                transform: `translateX(-${currentIndex * 100}%)`,
              }}
            >
              {Properties.length > 0 ? (
                Properties.map((property) => (
                  <div className="col-lg-4 col-md-6 col-sm-12 mb-4" key={property._id} style={{ flex: "0 0 auto", marginRight: "10px" }}>
                    <div className="card w-100 h-100" style={{ display: "flex", flexDirection: "column" }}>
               
                      <img
  src={
    property.photos && property.photos.length > 0
      ? `https://ppcpondy.com/PPC/${property.photos[0].replace(/\\/g, "/").replace(/^\/+/, "")}`
      : pic
  }
  alt={(
    `${property.ppcId || 'N/A'}-${property.propertyMode || 'N/A'}-${property.propertyType || 'N/A'}-rs-${property.price || '0'}
    -in-${property.city || ''}-${property.area || ''}-${property.state || ''}`
  )
    .replace(/\s+/g, "-")
    .replace(/,+/g, "-")
    .toLowerCase()
  }
 className="card-img-top"
                        style={{
                          objectFit: "cover",
                          width: "100%",
                          height: "250px",
                          objectPosition: "center",
                        }}
/>
                      <div className="card-body d-flex flex-column" style={{ flex: "1", justifyContent: "space-between" }}>
                        <p className="card-title m-0">{property.propertyMode || "N/A"}</p>
                        <p className="card-text text-muted m-0">
                          <MdLocationOn color="#2F747F" />             {property.city
  ? property.city.charAt(0).toUpperCase() + property.city.slice(1)
  : 'N/A'} , {property.district
  ? property.district.charAt(0).toUpperCase() + property.district.slice(1)
  : 'N/A'}
                        </p>
                        <p className="card-text mb-1">
                          <span style={{ color: "#06AAD4" }}>
                            <FaRupeeSign color="#06AAD4" />  
                                             {property.price ? property.price.toLocaleString('en-IN') : 'N/A'}

                          </span>
                        </p>
                        <div className="container p-0">
                          <div className="row">
                            <div className="col-md-6 col-6" style={{color:"grey"}}>
                              <p className="m-0">
                                <FaRulerCombined className="icon" color="#FFBCD9"/>{" "}
                                {property.totalArea || 'N/A'} {property.areaUnit
  ? property.areaUnit.charAt(0).toUpperCase() + property.areaUnit.slice(1)
  : 'N/A'}                              </p>
                            </div>
                            <div className="col-md-6 col-6" style={{color:"grey"}}>
                              <p className="m-0">
                                <FaBed className="icon ms-3" color="#FFBCD9"/> {property.bedrooms || "N/A"}
                              </p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6" style={{color:"grey"}}>
                              <p className="m-0">
                                <FaUserAlt className="icon" color="#FFBCD9"/>
                                {property.ownership
  ? property.ownership.charAt(0).toUpperCase() + property.ownership.slice(1)
  : 'N/A'}                              </p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="m-0" style={{color:"grey"}}>
                                <FaCalendarAlt className="icon ms-3" color="#FFBCD9"/>
                                {property.createdAt ? new Date(property.createdAt).toLocaleDateString('en-IN', {
                                                     year: 'numeric',
                                                     month: 'short',
                                                     day: 'numeric'
                                                   }) : 'N/A'}                              </p>
                            </div>
                          </div>
                        </div>
                        <button
                          className="btn mt-2"
                          style={{
                            width: "100%",
                            background: "#EE9DA8",
                            color: "#FFC631",
                            border: "none",
                            height: "50px",
                          }}
                          onClick={() => {}}
                        >
                          VIEW DETAILS
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="m-0">No properties found.</p>
              )}
            </div>
          </Link>

           <div style={{ textAlign: "center", marginTop: "10px", position: "absolute", top: "10px", right: "10px", zIndex: 1 }}>
            <button onClick={prevSlide} className="btn" style={{ background: "#FFBCD9", color: "#fff", border: "none", height: "50px", width: "100px" }}>Prev</button>
            <button onClick={nextSlide} className="btn btn-secondary" style={{ background: "#EE9DA8", color: "#fff", border: "none", height: "50px", width: "100px", marginLeft: "10px" }}>Next</button>
          </div>

          <button onClick={handleClick}
           style={{ float: "right", 
             marginRight: "10px",
             marginBottom:"10px",
            backgroundColor: "#BA2560", 
            color: "#F7F7F7",
            fontSize: "16px",
            fontWeight:"500",
            border: "none",
            borderRadius: "30px",
            boxShadow: `
            8px 8px 20px rgba(194, 122, 139, 0.3),
            -8px -8px 20px rgba(255, 255, 255, 0.6)
          `,
            cursor: "pointer",
}}>view more</button>
        </div>
      </div>
      <NewProperty />
    </>
  );
};

export default Carousel;







