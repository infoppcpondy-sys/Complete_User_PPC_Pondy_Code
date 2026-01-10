

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { FaRulerCombined, FaBed, FaUserAlt, FaCalendarAlt, FaRupeeSign } from "react-icons/fa";
import { MdLocationOn } from "react-icons/md";
import { Link, useLocation, useNavigate } from "react-router-dom";
import calendar from '../Assets/Calender-01.png'
import pic from '../Assets/default.png'; // Correct path


const NewProperty = () => {
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const location = useLocation();
  const storedPhoneNumber = location.state?.phoneNumber || localStorage.getItem("phoneNumber") || "";

  const [phoneNumber, setPhoneNumber] = useState(storedPhoneNumber);
useEffect(() => {
    const recordDashboardView = async () => {
      try {
        await axios.post(`${process.env.REACT_APP_API_URL}/record-views`, {
          phoneNumber: phoneNumber,
          viewedFile: "New Property",
          viewTime: new Date().toISOString(),
        });
      } catch (err) {
      }
    };
  
    if (phoneNumber) {
      recordDashboardView();
    }
  }, [phoneNumber]);
  const handleClick = () => {
    navigate("/login"); // Navigate to the "About" page
  };
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef(null);
  const [isAnimating, setIsAnimating] = useState(true);

 
  useEffect(() => {
  const fetchProperties = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/fetch-active-users-datas`);
      const fetchedProperties = response.data.users;

      const twentyDaysAgo = new Date();
      twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);

      const recentProperties = fetchedProperties.filter((property) => {
        const propertyDate = new Date(property.createdAt);
        return propertyDate >= twentyDaysAgo;
      });

      setFilteredProperties(recentProperties);
    } catch (error) {
      // Optionally handle error
    }
  };

  fetchProperties();
}, []);



  const nextSlide = () => {
    setIsAnimating(false);
    setCurrentIndex((prevIndex) => (prevIndex + 1) % filteredProperties.length);
    setTimeout(() => {
      setIsAnimating(true);
    }, 3000);
  };

  const prevSlide = () => {
    setIsAnimating(false);
    setCurrentIndex((prevIndex) => (prevIndex - 1 + filteredProperties.length) % filteredProperties.length);
    setTimeout(() => {
      setIsAnimating(true);
    }, 3000);
  };

  useEffect(() => {
    const track = carouselRef.current;
    if (track) {
      track.style.animation = isAnimating ? "scroll 20s linear infinite" : "none";
    }
  }, [isAnimating]);

const formatIndianNumber = (x) => {
  x = x.toString();
  const lastThree = x.slice(-3);
  const otherNumbers = x.slice(0, -3);
  return otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + (otherNumbers ? "," : "") + lastThree;
};

const formatPrice = (price) => {
  price = Number(price);
  if (isNaN(price)) return 'N/A';

  if (price >= 10000000) {
    return (price / 10000000).toFixed(2) + ' Cr';
  } else if (price >= 100000) {
    return (price / 100000).toFixed(2) + ' Lakhs';
  } else {
    return formatIndianNumber(price);
  }
};
  return (
    <>
    <div
      className="p-1 mt-5"
      style={{
        background: "linear-gradient(to right, #2193b0 , #6dd5ed)", 
              backgroundSize: "cover", // Ensures the image covers the entire div
      backgroundPosition: "center", // Centers the image
      height: "auto", // Example height
      width: "100%", // Example width
    }}>
      <h3 className="m-2" style={{color:'#ffffff '}}>RECENT PROPERTY</h3>
      <div style={{ overflow: "hidden", width: "100%", position: "relative", fontFamily: "Inter, sans-serif" }}>
                        <Link to={'/login'} style={{textDecoration:"none"}} >
        
        <div
          className="carousel-track"
          ref={carouselRef}
          style={{
            display: "flex",
            flexWrap: "nowrap",
            transform: `translateX(-${currentIndex * 100}%)`,
          }}
        >
          {filteredProperties.length > 0 ? (
            filteredProperties.map((property, index) => (
             
              <div
              className="col-lg-4 col-md-6 col-sm-12 mb-4"
              key={property._id}
              style={{ flex: "0 0 auto", marginRight: "10px" }}
            >
              <div
                className="card w-100 h-100"
                style={{
                  display: "flex",
                  flexDirection: "column",
                }}
              >
     

                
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
  className="img-fluid"
  style={{
    objectFit: "cover",
    objectPosition: "center",
    width: "100%",
    height: "100%",
    borderRadius: "15px",
  }}
/>

                <div
                  className="card-body d-flex flex-column"
                  style={{
                    flex: "1", // Ensures consistent height for card body
                    justifyContent: "space-between", // Space out the content
                  }}
                >
                  {/* Display default placeholders when data is missing */}
                  <p className="card-title m-0">{property.propertyMode || "N/A"}</p>
                  <p className="card-text text-muted m-0">
                    <MdLocationOn color="#2F747F" />
                    {property.city
  ? property.city.charAt(0).toUpperCase() + property.city.slice(1)
  : 'N/A'} , {property.district
  ? property.district.charAt(0).toUpperCase() + property.district.slice(1)
  : 'N/A'}                  </p>
                        <p className="card-text mb-1">
                        <span style={{color:"#06AAD4"}}>
                      <FaRupeeSign color="#06AAD4" /> 
    {property.price
          ? formatPrice(property.price)
          : 'N/A'}                       </span>
                  </p>
                  <div className="container p-0">
                    <div className="row">
                      <div className="col-md-6 col-6">
                        <p className="m-0">
                          <FaRulerCombined className="icon" color="#63CCE4"/>{" "}
                          {property.totalArea || 'N/A'} {property.areaUnit
  ? property.areaUnit.charAt(0).toUpperCase() + property.areaUnit.slice(1)
  : 'N/A'}                                                </p>
                      </div>
                      <div className="col-md-6 col-6" style={{color:"grey"}}>
                        <p className="m-0">
                          <FaBed className="icon ms-3" color="#63CCE4" /> {property.bedrooms || "N/A"} Bhk
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 col-6" style={{color:"grey"}}>
                        <p className="m-0">
                          <FaUserAlt className="icon" color="#63CCE4"/> {property.ownership || "N/A"}
                        </p>
                      </div>
              

                            <div className="col-6 d-flex align-items-center mt-1 mb-1 ps-1 pe-1">
  <img src={calendar} alt="" width={12} className="me-2" />
  <span style={{ fontSize:'13px', color:'#5E5E5E', fontWeight: 500 }}>
    {
      property.updatedAt && property.updatedAt !== property.createdAt
        ? ` ${new Date(property.updatedAt).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          })}`
        : ` ${new Date(property.createdAt).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          })}`
    }
  </span>
</div>
                    </div>
                  </div>
                  <button
                    className="btn mt-2"
                    style={{
                      width: "100%",
                      background: "#2294B1",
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
          <button
            onClick={prevSlide}
            className="btn btn-secondary"
            style={{
              background: "#31DEF1",
              color: "#ffffff",
              border: "none",
              height: "50px",
              width: "100px",
            }}
          >
            Prev
          </button>
          <button
            onClick={nextSlide}
            className="btn btn-secondary"
            style={{
              background: "#63CCE4",
              color: "#ffffff",
              border: "none",
              height: "50px",
              width: "100px",
              marginLeft: "10px",
            }}
          >
            Next
          </button>
        </div>

        <style>
          {`
            .carousel-track {
              display: flex;
              flex-wrap: nowrap;
              transition: transform 1s ease-in-out;
            }

            @keyframes scroll {
              0% { transform: translateX(0); }
              100% { transform: translateX(-100%); }
            }
          `}
        </style>
        <button onClick={handleClick} style={{float:'right',    marginRight: "10px",marginBottom:"10px",
            backgroundColor: "#2294B1", // Light blue-gray button
            color: "#fff",
            fontSize: "16px",
            fontWeight:"500",
            border: "none",
            borderRadius: "30px",
            boxShadow: `
            8px 8px 20px rgba(194, 122, 139, 0.3),
            -8px -8px 20px rgba(255, 255, 255, 0.6)
          `,
            cursor: "pointer",}}> view more</button>
      </div>
      </div>
    </>
  );
};

export default NewProperty;









