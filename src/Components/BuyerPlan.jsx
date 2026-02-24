 



import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './PricingPlans.css';
import { Button, Modal } from 'react-bootstrap';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import hom from "../Assets/addcarimg.png";
import paymentVdo from "../Assets/payment vdo.mp4";
import { FaArrowLeft } from 'react-icons/fa';

export default function BuyerPlan({ phoneNumber: propPhoneNumber, baId: propBaId, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [hoverIndex, setHoverIndex] = useState(null);
  const [loadingIndex, setLoadingIndex] = useState(null);
  const [cardData, setCardData] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [message, setMessage] = useState(null);
 
  const baId = propBaId || location.state?.baId || "";
const phoneNumber = propPhoneNumber || location.state?.phoneNumber || localStorage.getItem("phoneNumber") || "";


  const [isScrolling, setIsScrolling] = useState(false);

  useEffect(() => {
    let scrollTimeout;

    const handleScroll = () => {
      setIsScrolling(true);

      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        setIsScrolling(false);
      }, 150);  
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      clearTimeout(scrollTimeout);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
   useEffect(() => {
    if (phoneNumber) localStorage.setItem("phoneNumber", phoneNumber);
    if (baId) localStorage.setItem("baId", baId);
  }, [phoneNumber, baId]);

   useEffect(() => {
    if (phoneNumber) {
      axios.post(`${process.env.REACT_APP_API_URL}/record-views`, {
        phoneNumber,
        viewedFile: "Pricing Plans",
        viewTime: new Date().toISOString(),
      }).catch(() => {});
    }
  }, [phoneNumber]);

   useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

   useEffect(() => {
    axios.get(`${process.env.REACT_APP_API_URL}/buyer-plans-active`)
      .then((res) => {
        if (res.data.status === "success") {
          setCardData(res.data.plans || []);
        }
      })
      .catch(() => setCardData([]));
  }, []);

  const confirmPlanSelection = (card, index) => {
    setSelectedPlan({ card, index });
    setShowPopup(true);
  };

  const handleConfirmPlan = () => {
    if (!selectedPlan) return;
    const { card, index } = selectedPlan;

    if (!phoneNumber || !baId) {
      setMessage({ text: "Missing phone number or buyer assistance ID (baId)", type: "error" });
      setShowPopup(false);
      return;
    }

    setLoadingIndex(index);
    setShowPopup(false);

     navigate("/payu-form-buyer", {
      state: {
        phoneNumber,
        baId,
        planName: card.planName,
        planId: card._id,
        amount: card.planAmount,
      },
    });
  };


  return (
    <div className="container d-flex align-items-center justify-content-center p-0">
      <div className="d-flex flex-column align-items-center justify-content-center m-0" style={{ maxWidth: '500px', width: '100%' }}>
      <div className="d-flex align-items-center justify-content-start w-100" 
         style={{
        background: "#EFEFEF",
        position: "sticky",
        top: 0,
        zIndex: 1000,
        opacity: isScrolling ? 0 : 1,
        pointerEvents: isScrolling ? "none" : "auto",
        transition: "opacity 0.3s ease-in-out",
      }}>
       <button
            onClick={() => navigate(-1)}
            className="pe-5"
            style={{
              backgroundColor: '#f0f0f0',
              border: 'none',
              padding: '10px 20px',
              cursor: 'pointer',
              transition: 'all 0.3s ease-in-out',
              display: 'flex',
              alignItems: 'center',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f0f4f5';  
              e.currentTarget.querySelector('svg').style.color = '#00B987';  
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#f0f0f0';
              e.currentTarget.querySelector('svg').style.color = '#30747F';
            }}
          >
            <FaArrowLeft style={{ color: '#30747F', transition: 'color 0.3s ease-in-out' , background:"transparent"}} />
      </button>          <h3 className="m-0 " style={{ fontSize: "20px" }}>Upgrade Buyer Membership</h3>
              </div>
        <div className="row g-2 w-100">
          {/* Payment Video */}
          <div className="video-container w-100" style={{
            position: 'relative',
            width: '100%',
            backgroundColor: '#000',
            borderRadius: '8px',
            overflow: 'hidden',
            marginBottom: '16px'
          }}>
            <video
              src={paymentVdo}
              controls
              style={{
                width: '100%',
                height: 'auto',
                minHeight: '200px',
                display: 'block'
              }}
              controlsList="nodownload"
            >
              Your browser does not support the video tag.
            </video>
          </div>

          {message && (
            <p
              className="text-bold mt-2"
              style={{ color: message.type === "success" ? "green" : "red", textAlign: "center" }}
            >
              {message.text}
            </p>
          )}

          <div className="text-center m-0">
            <p className="lead mb-1 pt-3" style={{ fontSize: "16px" }}>Start being a celebrity with our</p>
            <p className="lead" style={{ fontSize: "16px" }}>premium subscription plans</p>
          </div>

          <div className="row justify-content-center">
            {cardData.length === 0 ? (
              <p className="text-center">No active plans available.</p>
            ) : (
              cardData.map((card, index) => (
                <div key={card._id || index} className="col-12 d-flex justify-content-center mb-4 p-0">
                  <div
                    className="card rounded-3 border-0"
                    style={{
                      width: '72%',
                      backgroundColor: hoverIndex === index ? '#43BFFF' : '#A9D0FF',
                      transition: 'background-color 0.3s ease',
                      cursor: 'pointer',
                      boxShadow: '0 4px 8px rgba(0, 123, 255, 0.3)',
                    }}
                    onMouseEnter={() => setHoverIndex(index)}
                    onMouseLeave={() => setHoverIndex(null)}
                  >
                    <div className="card-body">
                      <h4 className="card-title text-start text-white"><strong>{card.planName}</strong></h4>
                      <p className="text-muted text-start" style={{ fontSize: "19px" }}>Service Type: {card.serviceType}</p>
                      <p className="text-muted text-start" style={{ fontSize: "19px" }}>Includes {card.numberOfAssistants} Assistant{card.numberOfAssistants > 1 ? 's' : ''}</p>
                      <h3 className="text-start text-danger" style={{ fontSize: '1.5rem' }}>₹ {card.planAmount}</h3>
                      <p className="text-start text-white mb-4" style={{ fontSize: '14px' }}>
                        Valid for {card.planValidity} Days
                      </p>
                      <h3 className="mb-2 text-start text-dark" style={{ fontSize: '20px' }}>Plan Status</h3>
                      <p className="text-muted text-start">{card.status}</p>
                      <h3 className="display-4 mb-4 text-start text-white" style={{ fontSize: '16px' }}>
                        Created: {new Date(card.createDate).toLocaleDateString()}
                      </h3>

                      <div className="d-flex justify-content-center">
                        <button
                          className="btn pt-1 pb-1 ps-3 pe-3 rounded-2"
                          style={{
                          backgroundColor: hoverIndex === index ? '#ffffff' : '#4F4B7E',
                           color: hoverIndex === index ? '#4F4B7E' : '#fff',
                            fontSize: "14px" }}
                          onClick={() => confirmPlanSelection(card, index)}
                          disabled={loadingIndex === index}
                        >
                          {loadingIndex === index ? 'Posting...' : 'Pay Now'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

           <Modal show={showPopup} onHide={() => setShowPopup(false)} centered>
            <Modal.Body className="text-center">
              <p>Are you sure you want to select this plan?</p>
              <Button
                style={{ background: "#2F747F", fontSize: "13px", border: "none" }}
                onClick={handleConfirmPlan}
              >
                Yes
              </Button>
              <Button
                className="ms-3"
                style={{ background: "#FF0000", fontSize: "13px", border: "none" }}
                onClick={() => setShowPopup(false)}
              >
                No
              </Button>
            </Modal.Body>
          </Modal>
        </div>
      </div>
    </div>
  );
}
