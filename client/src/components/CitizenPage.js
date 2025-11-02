import React, { useState } from 'react';
import axios from 'axios';
import { Search, FileText, MapIcon, Info, Shield } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

// Local 7/12 records data
const localRecords = {
  '30840933280': {
    ownerName: 'मनिषा सोमनाथ भोसले (Manisha Somanath Bhosale)',
    ownerAadhaar: '123456789123',
    state: 'महाराष्ट्र (Maharashtra)',
    village: 'पापरी (562203) (Papri)',
    taluka: 'मोहोळ (Mohol)',
    district: 'सोलापूर (Solapur)',
    puid: '30840933280',
    gatNo: '55/1/क',
    area: '4.43 हेक्टर',
    cultivableArea: '0.35 हेक्टर (लागवड योग्य)',
    totalArea: '4.43 हेक्टर (एकूण क्षेत्र)',
    cessAssessment: '₹4.43',
    oldCessAssessment: '₹4.35',
    accountNo: '5314',
    tenure: 'भोगवटादार वर्ग-1 (Occupancy Class-1)',
    landType: 'जिरायत (Jirayat)',
    localName: 'GALPURI',
    coOwners: 'मच्छिंद्र जालिंदर पेढे (1377), गौतम गोपाळ कदम (1484), प्रियांका सुरेश शिंदे (5684)',
    tenancyRights: 'कुळाचे नाव व कब्ज: नाही',
    waterRights: 'गट नंबर 55/1/क मधील विहीरीत शरद बांना 10 दिवसापैकी 5 दिवस हिस्सा (2013)',
    mutation: 'फेरफार क्र. 5178',
    oldMutations: 'जुने फेरफार क्र. (159)(1898)(2014)(2028)(2704)(2823)(2824)',
    division: 'विभाजन: 2013',
    pendingCase: 'प्रलंबित फेरफार: नाही (No pending mutation)',
    documentImage: '/data/30840933280.jpg'
  },
  '19183579549': {
    ownerName: 'सोमनाथ सदाशिव भोसले (Somanath Sadashiv Bhosale)',
    ownerAadhaar: '987654321123',
    state: 'महाराष्ट्र (Maharashtra)',
    village: 'देवडी (562194) (Devali)',
    taluka: 'मोहोळ (Mohol)',
    district: 'सोलापूर (Solapur)',
    puid: '19183579549',
    gatNo: '463/2',
    area: '2.38 हेक्टर',
    cultivableArea: '2.31 हेक्टर (जिरायत)',
    potKharab: '0.07 हेक्टर (लागवड अयोग्य - पोट-खराब)',
    totalArea: '2.38 हेक्टर (एकूण क्षेत्र)',
    cessAssessment: '₹2.31',
    cultivableAssessment: '₹1.45 (आकारणी)',
    accountNo: '797',
    tenure: 'भोगवटादार वर्ग-1 (Occupancy Class-1)',
    landType: 'जिरायत व बागायत (Jirayat and Garden)',
    localName: 'GALPURI',
    tenancyRights: 'कुळाचे नाव व खंड: नाही',
    waterRights: 'नविन विहीर (1740) - New Well',
    bankMortgage: 'बॅंक ऑफ इंडिया शा. मोहोळ - ₹450000 (2962)',
    mutation: 'फेरफार क्र. 1659, 1740, 2962',
    oldMutations: 'जुने फेरफार क्र. (1616)(2203)',
    pendingCase: 'प्रलंबित फेरफार: नाही (No pending mutation)',
    documentImage: '/data/19183579549.jpg'
  }
};

function CitizenPage() {
  const [ulpinVerify, setUlpinVerify] = useState('');
  const [recordData, setRecordData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleVerifyRecord = async () => {
    if (!ulpinVerify) {
      showMessage('error', 'कृपया ULPIN प्रविष्ट करा (Please enter ULPIN)');
      return;
    }

    setLoading(true);
    
    // Check local records first
    const localRecord = localRecords[ulpinVerify];
    
    if (localRecord) {
      setRecordData(localRecord);
      showMessage('success', 'जमीन रेकॉर्ड सत्यापित केला गेला! (Land record verified successfully!)');
      setLoading(false);
    } else {
      // Check blockchain
      try {
        const response = await axios.get(`${API_URL}/blockchain/verify-parcel/${ulpinVerify}`);
        if (response.data.success) {
          setRecordData({
            ownerAadhaar: response.data.data.ownerAadhaar,
            area: response.data.data.area + ' sq m',
            geoData: response.data.data.geoData,
            isActive: response.data.data.isActive
          });
          showMessage('success', 'Land record verified from blockchain!');
        } else {
          showMessage('error', 'रेकॉर्ड सापडला नाही (Record not found)');
        }
      } catch (error) {
        showMessage('error', 'Verification failed: ' + (error.response?.data?.message || error.message));
      } finally {
        setLoading(false);
      }
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  return (
    <div className="citizen-page">
      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {/* Hero Section with India Map */}
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1>डिजिटल भूमि अभिलेख प्रणाली</h1>
            <h2>Digital Land Records System</h2>
            <p className="hero-description">
              Verify your land ownership records instantly and securely using blockchain technology. 
              Integration with SVAMITVA and Aadhaar ensures authenticity and transparency.
            </p>
          </div>
          <div className="farmland-visual">
            {/* Indian Flag Animation - Commented for future use
            <div className="india-flag-overlay">
              <div className="flag-stripe saffron"></div>
              <div className="flag-stripe white">
                <div className="ashoka-chakra">☸</div>
              </div>
              <div className="flag-stripe green"></div>
            </div>
            <div className="farmland-icon">🌾</div>
            <div className="map-label">भारत का खेत (India's Farmland)</div>
            */}
            
            {/* Farmland Image */}
            <img 
              src="/data/farmland.jpg" 
              alt="Indian Farmland" 
              className="farmland-image"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextElementSibling.style.display = 'flex';
              }}
            />
            <div className="farmland-fallback" style={{display: 'none'}}>
              <div className="farmland-icon">🌾</div>
              <div className="map-label">भारत का खेत (India's Farmland)</div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Information Cards */}
        <div className="info-cards-grid">
          <div className="info-card">
            <div className="info-card-icon">🗺️</div>
            <h3>स्वामित्व योजना (SVAMITVA)</h3>
            <p>
              Survey of Villages and Mapping with Improvised Technology in Village Areas. 
              Provides property cards to rural landowners using drone technology.
            </p>
          </div>
          <div className="info-card">
            <div className="info-card-icon">🔢</div>
            <h3>ULPIN (भू-आधार)</h3>
            <p>
              Unique Land Parcel Identification Number - A 14-digit unique ID for every land parcel 
              across India, ensuring accurate identification.
            </p>
          </div>
          <div className="info-card">
            <div className="info-card-icon">⛓️</div>
            <h3>Blockchain Security</h3>
            <p>
              All land records are secured on blockchain technology, making them tamper-proof 
              and permanently verifiable.
            </p>
          </div>
          <div className="info-card">
            <div className="info-card-icon">✓</div>
            <h3>Aadhaar Integration</h3>
            <p>
              Secure identity verification using Aadhaar for all land transactions, 
              ensuring authenticity of ownership transfers.
            </p>
          </div>
        </div>

        {/* Services Available */}
        <div className="services-section">
          <h2 className="section-title">Available Services</h2>
          <div className="services-grid">
            <div className="service-item">
              <Search className="service-icon" />
              <h3>Verify Land Records</h3>
              <p>Check ownership details and verify land records using ULPIN</p>
            </div>
            <div className="service-item">
              <FileText className="service-icon" />
              <h3>View 7/12 Extract</h3>
              <p>Access your digital 7/12 land revenue records</p>
            </div>
            <div className="service-item">
              <Shield className="service-icon" />
              <h3>Blockchain Verification</h3>
              <p>Get tamper-proof verification certificates</p>
            </div>
            <div className="service-item">
              <MapIcon className="service-icon" />
              <h3>Property Mapping</h3>
              <p>View geographic data and property boundaries</p>
            </div>
          </div>
        </div>

        {/* Verify Land Records Section */}
        <div className="verify-section">
          <div className="card">
            <h2>🔍 Verify Land Records (जमीन रेकॉर्ड सत्यापित करा)</h2>
            <p className="info-text">
              Enter the ULPIN (Unique Land Parcel Identification Number) to verify ownership 
              and view your 7/12 land revenue records.
            </p>
            <div className="form-group">
              <label>ULPIN (भू-आधार क्रमांक)</label>
              <input
                type="text"
                value={ulpinVerify}
                onChange={(e) => setUlpinVerify(e.target.value)}
                placeholder="Enter ULPIN (e.g., 30840933280 or 19183579549)"
                maxLength="14"
              />
              <small className="helper-text">
                Available test ULPINs: 30840933280 (Manisha Bhosale), 19183579549 (Somanath Bhosale)
              </small>
            </div>
            <button onClick={handleVerifyRecord} className="btn-primary" disabled={loading}>
              {loading ? 'सत्यापित करत आहे... (Verifying...)' : 'Verify Land Record (सत्यापित करा)'}
            </button>

            {recordData && (
              <div className="result-box">
                <h3>📄 Land Revenue Rights Record (जमीन महसूल अधिकार अभिलेख)</h3>
                
                {recordData.state && (
                  <>
                    <div className="detail-row">
                      <span className="detail-label">राज्य (State):</span>
                      <span className="detail-value">{recordData.state}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">गाव (Village):</span>
                      <span className="detail-value">{recordData.village}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">तालुका (Taluka):</span>
                      <span className="detail-value">{recordData.taluka}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">जिल्हा (District):</span>
                      <span className="detail-value">{recordData.district}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">PUID / ULPIN:</span>
                      <span className="detail-value">{recordData.puid}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">गट क्रमांक व उपविभाग (Gat No.):</span>
                      <span className="detail-value">{recordData.gatNo}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">खाते क्रमांक (Account No.):</span>
                      <span className="detail-value">{recordData.accountNo}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">मालकाचे नाव (Owner Name):</span>
                      <span className="detail-value owner-highlight">{recordData.ownerName}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">आधार क्रमांक (Aadhaar):</span>
                      <span className="detail-value">{recordData.ownerAadhaar.substring(0, 2)}******{recordData.ownerAadhaar.substring(8)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">भू-धारणा पद्धती (Tenure):</span>
                      <span className="detail-value">{recordData.tenure}</span>
                    </div>
                    {recordData.landType && (
                      <div className="detail-row">
                        <span className="detail-label">जमिनीचा प्रकार (Land Type):</span>
                        <span className="detail-value">{recordData.landType}</span>
                      </div>
                    )}
                    {recordData.localName && (
                      <div className="detail-row">
                        <span className="detail-label">शेताचे स्थानिक नाव (Local Name):</span>
                        <span className="detail-value">{recordData.localName}</span>
                      </div>
                    )}
                    <div className="detail-row">
                      <span className="detail-label">एकूण क्षेत्र (Total Area):</span>
                      <span className="detail-value">{recordData.area}</span>
                    </div>
                    {recordData.cultivableArea && (
                      <div className="detail-row">
                        <span className="detail-label">लागवड योग्य क्षेत्र (Cultivable):</span>
                        <span className="detail-value">{recordData.cultivableArea}</span>
                      </div>
                    )}
                    {recordData.potKharab && (
                      <div className="detail-row">
                        <span className="detail-label">पोट-खराब (Wasteland):</span>
                        <span className="detail-value">{recordData.potKharab}</span>
                      </div>
                    )}
                    <div className="detail-row">
                      <span className="detail-label">सेस व आकारणी (Assessment):</span>
                      <span className="detail-value">{recordData.cessAssessment}</span>
                    </div>
                    {recordData.oldCessAssessment && (
                      <div className="detail-row">
                        <span className="detail-label">जुना सेस व आकारणी:</span>
                        <span className="detail-value">{recordData.oldCessAssessment}</span>
                      </div>
                    )}
                    {recordData.coOwners && (
                      <div className="detail-row">
                        <span className="detail-label">सह-भोगवटादार (Co-owners):</span>
                        <span className="detail-value" style={{ fontSize: '0.85rem' }}>{recordData.coOwners}</span>
                      </div>
                    )}
                    <div className="detail-row">
                      <span className="detail-label">कुळ व अधिकार (Tenancy):</span>
                      <span className="detail-value">{recordData.tenancyRights}</span>
                    </div>
                    {recordData.waterRights && (
                      <div className="detail-row">
                        <span className="detail-label">पाण्याचे हक्क (Water Rights):</span>
                        <span className="detail-value" style={{ fontSize: '0.85rem' }}>{recordData.waterRights}</span>
                      </div>
                    )}
                    {recordData.bankMortgage && (
                      <div className="detail-row">
                        <span className="detail-label">बँक तारण (Bank Mortgage):</span>
                        <span className="detail-value" style={{ fontSize: '0.85rem', color: '#dc3545' }}>{recordData.bankMortgage}</span>
                      </div>
                    )}
                    <div className="detail-row">
                      <span className="detail-label">फेरफार (Mutation):</span>
                      <span className="detail-value">{recordData.mutation}</span>
                    </div>
                    {recordData.oldMutations && (
                      <div className="detail-row">
                        <span className="detail-label">जुने फेरफार (Old Mutations):</span>
                        <span className="detail-value" style={{ fontSize: '0.85rem' }}>{recordData.oldMutations}</span>
                      </div>
                    )}
                    <div className="detail-row">
                      <span className="detail-label">प्रलंबित फेरफार:</span>
                      <span className="detail-value active">{recordData.pendingCase}</span>
                    </div>

                    {/* Document Image */}
                    <div className="document-section">
                      <h4>📋 7/12 Extract Document (सात-बारा उतारा)</h4>
                      <p className="document-disclaimer">
                        <strong>सूचना:</strong> या संकेतस्थळावर दर्शविलेली माहिती ही कोणत्याही शासकीय अथवा कायदेशीर बाबींसाठी वापरता येणार नाही. 
                        (This information is for view only and not for legal purposes)
                      </p>
                      <div className="document-image-container">
                        <img 
                          src={`/data/${recordData.puid}.jpg`} 
                          alt={`7/12 Extract for ${recordData.ownerName}`}
                          className="document-image"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'block';
                          }}
                        />
                        <div className="document-placeholder" style={{ display: 'none' }}>
                          <FileText size={64} />
                          <p>7/12 Extract for ULPIN: {recordData.puid}</p>
                          <p className="owner-name">{recordData.ownerName}</p>
                          <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#dc3545' }}>
                            Image not found. Please place the document at: /client/public/data/{recordData.puid}.jpg
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {!recordData.state && (
                  <>
                    <div className="detail-row">
                      <span className="detail-label">Owner (Aadhaar):</span>
                      <span className="detail-value">{recordData.ownerAadhaar}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Area:</span>
                      <span className="detail-value">{recordData.area}</span>
                    </div>
                    {recordData.geoData && (
                      <div className="detail-row">
                        <span className="detail-label">Geographic Data:</span>
                        <span className="detail-value">{recordData.geoData}</span>
                      </div>
                    )}
                    <div className="detail-row">
                      <span className="detail-label">Status:</span>
                      <span className={`detail-value ${recordData.isActive ? 'active' : 'inactive'}`}>
                        {recordData.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CitizenPage;
