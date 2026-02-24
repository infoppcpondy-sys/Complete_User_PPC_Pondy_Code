

import React, { useState, useEffect } from 'react'; 
import 'bootstrap/dist/css/bootstrap.min.css';
import './PricingPlans.css';
import { Button, Modal } from 'react-bootstrap';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import hom from "../Assets/addcarimg.png";
import paymentVdo from "../Assets/payment vdo.mp4";
import { FaArrowLeft } from 'react-icons/fa';

export default function AddPricingPlans({ phoneNumber: propPhoneNumber, ppcId: propPpcId, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [hoverIndex, setHoverIndex] = useState(null);
  const [loadingIndex, setLoadingIndex] = useState(null);
  const [cardData, setCardData] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [message, setMessage] = useState(null);

   const phoneNumber = propPhoneNumber || location.state?.phoneNumber || localStorage.getItem("phoneNumber") || "";
  const ppcId = propPpcId || location.state?.ppcId || "";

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
    fetchActivePlans();
  }, []);

   const fetchActivePlans = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/active-plans`);
       const plansWithPpcId = response.data.map(plan => ({
        ...plan,
        ppcId: ppcId,
      }));
      setCardData(plansWithPpcId);
    } catch (err) {
      setMessage({ text: "Failed to load plans", type: "error" });
    }
  };

  const confirmPlanSelection = (card, index) => {
    setSelectedPlan({ card, index });
    setShowPopup(true);
  };



const handleConfirmPlan = async () => {
  if (!selectedPlan) return;
  const { card, index } = selectedPlan;

  const ppcIdNum = Number(card.ppcId);
  if (!phoneNumber || isNaN(ppcIdNum)) {
    setMessage({ text: "Missing or invalid phone number or PPC ID", type: "error" });
    return;
  }

  setLoadingIndex(index);
  setShowPopup(false);

   navigate("/payu-form", {
    state: {
      phoneNumber,
      ppcId: ppcIdNum,
      planName: card.name,
      planId: card._id,
    amount: card.price  
    }
  });
};

  const handleBackNavigation = () => {
    navigate("/mobileviews");
  };


  return (
    <div className="container d-flex align-items-center justify-content-center p-0">
      <div className="d-flex flex-column align-items-center justify-content-center m-0" style={{ maxWidth: '500px', width: '100%' }}>
        <div className="row g-2 w-100">
          <div className="d-flex align-items-center w-100 p-2" style={{ background: "#EFEFEF" }}>
                              <button
                                onClick={handleBackNavigation}
                                className="pe-5"
                                style={{
                                  backgroundColor: '#f0f0f0',
                                  border: 'none',
                                  padding: '10px 20px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center'
                                }}
                              >
                                <FaArrowLeft style={{ color: '#30747F' }} />
                              </button>
                              <h3 className="m-0" style={{ fontSize: "16px" }}>Upgrade Your Plan</h3>
                            </div>
          <h3 className="m-0 ms-3" style={{ fontSize: "20px" }}>Upgrade Membership</h3>
          <img src={hom} alt="pricing" className="w-100 mt-2" />

          <div className="video-container w-100" style={{
            position: 'relative',
            width: '100%',
            backgroundColor: '#000',
            borderRadius: '12px',
            overflow: 'hidden',
            marginBottom: '20px',
            marginTop: '16px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)'
          }}>
            <video
              src={paymentVdo}
              controls
              style={{
                width: '100%',
                height: 'auto',
                minHeight: '200px',
                display: 'block',
                objectFit: 'contain'
              }}
              controlsList="nodownload"
            >
              Your browser does not support the video tag.
            </video>
          </div>

          {message && (
            <p className="text-bold mt-2" style={{ color: message.type === "success" ? "green" : "red", textAlign: "center" }}>
              {message.text}
            </p>
          )}

          <div className="text-center mb-3">
            <p className="lead mb-1 pt-3" style={{ fontSize: "16px" }}>Start being a celebrity with our</p>
            <p className="lead" style={{ fontSize: "16px" }}>premium subscription plans</p>
          </div>

          <div className="row justify-content-center">
            {cardData.map((card, index) => (
              <div key={index} className="col-12 d-flex justify-content-center mb-4 p-0">
                <div
                  className="card shadow-lg rounded-3 border-0"
                  style={{
                    width: '72%',
                    backgroundColor: '#ADD9E6',
                    transition: 'background-color 0.3s ease'
                  }}
                  onMouseEnter={() => setHoverIndex(index)}
                  onMouseLeave={() => setHoverIndex(null)}
                >
                  <div className="card-body">
                    <h4 className="card-title text-start text-white"><strong>{card.name}</strong></h4>
                    <p className="text-muted text-start" style={{ fontSize: "19px" }}>{card.packageType}</p>
                     <h3 className="text-start text-danger" style={{ fontSize: '1.5rem' }}>₹ {card.price}</h3>
                    <p className="text-start text-white mb-4" style={{ fontSize: '14px' }}>
                      /{card.durationDays} Days / {card.numOfCars} Car{card.numOfCars > 1 ? 's' : ''}
                    </p>
                    <h3 className="mb-2 text-start text-dark" style={{ fontSize: '20px' }}> Featured Ads</h3>
                    <p className="text-muted text-start">{card.description}</p>
                    <h3 className="display-4 mb-4 text-start text-white" style={{ fontSize: '16px' }}>{card.featuredAds} FEATURED ADS</h3>
                    <div className="d-flex justify-content-center">
                      <button
                        className="btn pt-1 pb-1 ps-3 pe-3 rounded-2"
                        style={{ background: '#4F4B7E', color: '#fff', fontSize: "14px" }}
                        onClick={() => confirmPlanSelection(card, index)}
                        disabled={loadingIndex === index}
                      >
                        {loadingIndex === index ? 'Posting...' : 'pay now '}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

           <Modal show={showPopup} onHide={() => setShowPopup(false)} centered>
            <Modal.Body className="text-center">
              <p>Are you sure you want to select this plan?</p>
              <Button style={{ background: "#2F747F", fontSize: "13px", border: "none" }} onClick={handleConfirmPlan}>Yes</Button>
              <Button className="ms-3" style={{ background: "#FF0000", fontSize: "13px", border: "none" }} onClick={() => setShowPopup(false)}>No</Button>
            </Modal.Body>
          </Modal>
        </div>
      </div>
    </div>
  );
}
