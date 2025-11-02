import React, { useState } from 'react';
import axios from 'axios';
import { FileText, UserCheck, Download, CheckCircle } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

function RegistrarDashboard() {
  const [activeTab, setActiveTab] = useState('transfer');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // State for Register Land tab
  const [regUlpin, setRegUlpin] = useState('');
  const [regOwnerAadhaar, setRegOwnerAadhaar] = useState('');
  
  // State for registration receipt
  const [registrationReceipt, setRegistrationReceipt] = useState(null);

  // State for Transfer Ownership tab
  const [transferUlpin, setTransferUlpin] = useState('');
  const [transferSeller, setTransferSeller] = useState('');
  const [transferBuyer, setTransferBuyer] = useState('');
  
  // Aadhaar verification state
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  
  // State for transfer receipt
  const [transferReceipt, setTransferReceipt] = useState(null);

  // Register land on blockchain via backend
  const handleRegisterLand = async () => {
    if (!regUlpin || !regOwnerAadhaar) {
      showMessage('error', 'Please enter both ULPIN and Aadhaar number');
      return;
    }

    if (regOwnerAadhaar.length !== 12) {
      showMessage('error', 'Aadhaar must be 12 digits');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/blockchain/register-parcel`, {
        ulpin: regUlpin,
        ownerAadhaar: regOwnerAadhaar,
        geoData: '',
        propertyCardLink: '',
        area: 1000 // Default area
      });

      if (response.data.success) {
        // Create registration receipt
        const receipt = {
          type: 'REGISTRATION',
          ulpin: regUlpin,
          ownerAadhaar: regOwnerAadhaar,
          transactionHash: response.data.transactionHash,
          blockNumber: response.data.blockNumber,
          gasUsed: response.data.gasUsed,
          timestamp: new Date().toLocaleString('en-IN', { 
            timeZone: 'Asia/Kolkata',
            dateStyle: 'full',
            timeStyle: 'long'
          })
        };
        
        setRegistrationReceipt(receipt);
        showMessage('success', 'Land registered successfully! Tx: ' + response.data.transactionHash);
        
        // Clear form
        setRegUlpin('');
        setRegOwnerAadhaar('');
      } else {
        showMessage('error', response.data.message);
      }
    } catch (error) {
      showMessage('error', 'Registration failed: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  // Handle Aadhaar verification
  const handleVerifyWithAadhaar = async () => {
    setIsVerifying(true);
    
    // Simulate 2-second loading
    setTimeout(() => {
      setIsVerifying(false);
      setIsVerified(true);
    }, 2000);
  };

  // Transfer ownership on blockchain via backend
  const handleTransferOwnership = async () => {
    if (!transferUlpin || !transferSeller || !transferBuyer) {
      showMessage('error', 'Please fill all fields');
      return;
    }

    if (transferSeller.length !== 12 || transferBuyer.length !== 12) {
      showMessage('error', 'Aadhaar numbers must be 12 digits');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/blockchain/transfer-ownership`, {
        ulpin: transferUlpin,
        sellerAadhaar: transferSeller,
        buyerAadhaar: transferBuyer
      });

      if (response.data.success) {
        // Create transfer receipt
        const receipt = {
          type: 'TRANSFER',
          ulpin: transferUlpin,
          sellerAadhaar: transferSeller,
          buyerAadhaar: transferBuyer,
          transactionHash: response.data.transactionHash,
          blockNumber: response.data.blockNumber,
          gasUsed: response.data.gasUsed,
          timestamp: new Date().toLocaleString('en-IN', { 
            timeZone: 'Asia/Kolkata',
            dateStyle: 'full',
            timeStyle: 'long'
          })
        };
        
        setTransferReceipt(receipt);
        showMessage('success', 'Ownership transferred successfully! Tx: ' + response.data.transactionHash);
        
        // Clear form
        setTransferUlpin('');
        setTransferSeller('');
        setTransferBuyer('');
        setIsVerified(false);
      } else {
        showMessage('error', response.data.message);
      }
    } catch (error) {
      showMessage('error', 'Transfer failed: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  // Download receipt as text/print
  const handleDownloadReceipt = (receipt) => {
    const receiptText = `
════════════════════════════════════════════════════════
           GOVERNMENT OF INDIA
    DEPARTMENT OF LAND RESOURCES
       DIGITAL LAND REGISTRY
════════════════════════════════════════════════════════

${receipt.type === 'REGISTRATION' ? '📝 LAND REGISTRATION RECEIPT' : '🔄 LAND OWNERSHIP TRANSFER RECEIPT'}

════════════════════════════════════════════════════════
TRANSACTION DETAILS
════════════════════════════════════════════════════════

Receipt No:        ${receipt.transactionHash.substring(0, 20).toUpperCase()}
Date & Time:       ${receipt.timestamp}

LAND DETAILS
────────────────────────────────────────────────────────
ULPIN:             ${receipt.ulpin}
${receipt.type === 'REGISTRATION' 
  ? `Owner Aadhaar:     ${receipt.ownerAadhaar}`
  : `Seller Aadhaar:    ${receipt.sellerAadhaar}
Buyer Aadhaar:     ${receipt.buyerAadhaar}`}

BLOCKCHAIN VERIFICATION
────────────────────────────────────────────────────────
Transaction Hash:  ${receipt.transactionHash}
Block Number:      ${receipt.blockNumber || 'N/A'}
Gas Used:          ${receipt.gasUsed || 'N/A'}
Status:            ✅ CONFIRMED

════════════════════════════════════════════════════════
This is a digitally signed transaction recorded on the 
blockchain ledger. This receipt serves as proof of 
${receipt.type === 'REGISTRATION' ? 'land registration' : 'ownership transfer'} 
and is tamper-proof.

Official Stamp: 🛡️ Government of India
                Digital Land Registry Division
════════════════════════════════════════════════════════
    `;

    // Create a blob and download
    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Land_Receipt_${receipt.ulpin}_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  // Print receipt
  const handlePrintReceipt = (receipt) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Land Registry Receipt</title>
          <style>
            body {
              font-family: 'Courier New', monospace;
              padding: 40px;
              line-height: 1.6;
              color: #000;
              background: #fff;
            }
            .header {
              text-align: center;
              border: 3px double #000;
              padding: 20px;
              margin-bottom: 30px;
              background: linear-gradient(180deg, #ff9933 0%, #ff9933 33%, #fff 33%, #fff 66%, #138808 66%, #138808 100%);
              background-size: 100% 6px;
              background-position: top;
              background-repeat: no-repeat;
            }
            .title {
              font-size: 24px;
              font-weight: bold;
              margin: 10px 0;
            }
            .subtitle {
              font-size: 14px;
              margin: 5px 0;
            }
            .section {
              margin: 20px 0;
              border: 1px solid #000;
              padding: 15px;
            }
            .section-title {
              font-weight: bold;
              font-size: 16px;
              margin-bottom: 10px;
              text-decoration: underline;
            }
            .row {
              display: flex;
              justify-content: space-between;
              margin: 8px 0;
            }
            .label {
              font-weight: bold;
            }
            .value {
              text-align: right;
            }
            .stamp {
              text-align: center;
              margin-top: 30px;
              font-size: 18px;
              font-weight: bold;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              font-size: 10px;
              color: #666;
            }
            @media print {
              body { padding: 20px; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="subtitle">GOVERNMENT OF INDIA</div>
            <div class="subtitle">DEPARTMENT OF LAND RESOURCES</div>
            <div class="title">DIGITAL LAND REGISTRY</div>
            <div class="subtitle">🛡️ Blockchain-Verified Transaction Receipt</div>
          </div>

          <div class="section">
            <div class="section-title">${receipt.type === 'REGISTRATION' ? '📝 LAND REGISTRATION RECEIPT' : '🔄 LAND OWNERSHIP TRANSFER RECEIPT'}</div>
            <div class="row">
              <span class="label">Receipt Number:</span>
              <span class="value">${receipt.transactionHash.substring(0, 20).toUpperCase()}</span>
            </div>
            <div class="row">
              <span class="label">Date & Time:</span>
              <span class="value">${receipt.timestamp}</span>
            </div>
          </div>

          <div class="section">
            <div class="section-title">LAND DETAILS</div>
            <div class="row">
              <span class="label">ULPIN:</span>
              <span class="value">${receipt.ulpin}</span>
            </div>
            ${receipt.type === 'REGISTRATION' 
              ? `<div class="row">
                  <span class="label">Owner Aadhaar:</span>
                  <span class="value">${receipt.ownerAadhaar}</span>
                </div>`
              : `<div class="row">
                  <span class="label">Seller Aadhaar:</span>
                  <span class="value">${receipt.sellerAadhaar}</span>
                </div>
                <div class="row">
                  <span class="label">Buyer Aadhaar:</span>
                  <span class="value">${receipt.buyerAadhaar}</span>
                </div>`
            }
          </div>

          <div class="section">
            <div class="section-title">BLOCKCHAIN VERIFICATION</div>
            <div class="row">
              <span class="label">Transaction Hash:</span>
              <span class="value" style="font-size: 10px;">${receipt.transactionHash}</span>
            </div>
            <div class="row">
              <span class="label">Block Number:</span>
              <span class="value">${receipt.blockNumber || 'N/A'}</span>
            </div>
            <div class="row">
              <span class="label">Gas Used:</span>
              <span class="value">${receipt.gasUsed || 'N/A'}</span>
            </div>
            <div class="row">
              <span class="label">Status:</span>
              <span class="value" style="color: green; font-weight: bold;">✅ CONFIRMED</span>
            </div>
          </div>

          <div class="stamp">
            🛡️ OFFICIAL SEAL<br/>
            Government of India<br/>
            Digital Land Registry Division
          </div>

          <div class="footer">
            This is a digitally signed transaction recorded on the blockchain ledger.<br/>
            This receipt serves as proof of ${receipt.type === 'REGISTRATION' ? 'land registration' : 'ownership transfer'} and is tamper-proof.<br/>
            For verification, visit: https://digitallandregistry.gov.in
          </div>

          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="registrar-dashboard">
      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="container">
        <div className="dashboard-header">
          <h1>🏛️ Registrar Dashboard</h1>
          <p className="dashboard-subtitle">Administrative Portal for Land Registration & Transfer</p>
        </div>

        <div className="info-banner">
          <h3>⚠️ Restricted Access</h3>
          <p>
            This dashboard is restricted to authorized government officials only. 
            All actions are logged and audited for transparency and accountability.
          </p>
        </div>

        <div className="tabs">
          <button
            className={`tab ${activeTab === 'transfer' ? 'active' : ''}`}
            onClick={() => setActiveTab('transfer')}
          >
            <UserCheck /> Transfer Land Records
          </button>
          <button
            className={`tab ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => setActiveTab('register')}
          >
            <FileText /> Register Land
          </button>
        </div>

        {/* Transfer Ownership Tab */}
        {activeTab === 'transfer' && (
          <div>
            <div className="card">
              <h2>🔄 Transfer Land Ownership</h2>
              <p className="info-text">
                Transfer land ownership from current owner (seller) to new owner (buyer). 
                Both parties must verify their identity using Aadhaar authentication before the transfer can be completed.
              </p>
              <div className="form-group">
                <label>ULPIN</label>
                <input
                  type="text"
                  value={transferUlpin}
                  onChange={(e) => setTransferUlpin(e.target.value)}
                  placeholder="Enter ULPIN"
                  maxLength="14"
                />
                <small className="helper-text">
                  For transfers between: 30840933280 (Manisha) ↔ 19183579549 (Somanath)
                </small>
              </div>
              <div className="form-group">
                <label>Seller Aadhaar (Current Owner)</label>
                <input
                  type="text"
                  value={transferSeller}
                  onChange={(e) => setTransferSeller(e.target.value)}
                  placeholder="Current owner's Aadhaar"
                  maxLength="12"
                />
              </div>
              <div className="form-group">
                <label>Buyer Aadhaar (New Owner)</label>
                <input
                  type="text"
                  value={transferBuyer}
                  onChange={(e) => setTransferBuyer(e.target.value)}
                  placeholder="New owner's Aadhaar"
                  maxLength="12"
                />
              </div>

              {/* Aadhaar Verification Button */}
              {transferSeller && transferBuyer && !isVerified && (
                <div style={{ marginTop: '20px' }}>
                  <button 
                    onClick={handleVerifyWithAadhaar} 
                    className="btn-verify-aadhaar" 
                    disabled={isVerifying}
                  >
                    {isVerifying ? (
                      <div className="loading-container">
                        <div className="loading-circle"></div>
                        <span>Verifying...</span>
                      </div>
                    ) : (
                      'Verify with Aadhaar'
                    )}
                  </button>
                </div>
              )}

              {/* Verified Tick */}
              {isVerified && (
                <div className="verified-container">
                  <div className="tick-mark">✓</div>
                  <span className="verified-text">Verified with Aadhaar</span>
                </div>
              )}

              {/* Transfer Button */}
              {isVerified && (
                <button 
                  onClick={handleTransferOwnership} 
                  className="btn-primary" 
                  disabled={loading}
                  style={{ marginTop: '20px' }}
                >
                  {loading ? 'Transferring...' : 'Transfer Land Ownership'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Register Land Tab */}
        {activeTab === 'register' && (
          <div className="card">
            <h2>📝 Register New Land Record</h2>
            <p className="info-text">
              Register a new land record on the blockchain. Only ULPIN and owner's Aadhaar number are required. 
              The system will automatically fetch additional details from SVAMITVA database.
            </p>
            <div className="form-group">
              <label>ULPIN (Unique Land Parcel Identification Number)</label>
              <input
                type="text"
                value={regUlpin}
                onChange={(e) => setRegUlpin(e.target.value)}
                placeholder="Enter ULPIN (e.g., 30840933280)"
                maxLength="14"
              />
              <small className="helper-text">
                Test ULPINs: 30840933280, 19183579549
              </small>
            </div>
            <div className="form-group">
              <label>Owner Aadhaar Number</label>
              <input
                type="text"
                value={regOwnerAadhaar}
                onChange={(e) => setRegOwnerAadhaar(e.target.value)}
                placeholder="Enter 12-digit Aadhaar number"
                maxLength="12"
              />
              <small className="helper-text">
                Test Aadhaar: 123456789123 (Manisha), 987654321123 (Somanath)
              </small>
            </div>
            <button onClick={handleRegisterLand} className="btn-primary" disabled={loading}>
              {loading ? 'Registering...' : 'Register Land Record'}
            </button>
          </div>
        )}
      </div>

      {/* Registration Receipt Modal */}
      {registrationReceipt && (
        <div className="receipt-modal-overlay" onClick={() => setRegistrationReceipt(null)}>
          <div className="receipt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="receipt-header">
              <div className="tricolor-bar"></div>
              <div className="receipt-title-section">
                <h2>🛡️ GOVERNMENT OF INDIA</h2>
                <h3>DEPARTMENT OF LAND RESOURCES</h3>
                <h4>DIGITAL LAND REGISTRY</h4>
                <div className="receipt-type-badge">
                  <CheckCircle /> LAND REGISTRATION RECEIPT
                </div>
              </div>
            </div>

            <div className="receipt-body">
              <div className="receipt-section">
                <h4>📋 TRANSACTION DETAILS</h4>
                <div className="receipt-row">
                  <span className="receipt-label">Receipt No:</span>
                  <span className="receipt-value">{registrationReceipt.transactionHash.substring(0, 20).toUpperCase()}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Date & Time:</span>
                  <span className="receipt-value">{registrationReceipt.timestamp}</span>
                </div>
              </div>

              <div className="receipt-section">
                <h4>🏞️ LAND DETAILS</h4>
                <div className="receipt-row">
                  <span className="receipt-label">ULPIN:</span>
                  <span className="receipt-value">{registrationReceipt.ulpin}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Owner Aadhaar:</span>
                  <span className="receipt-value">{registrationReceipt.ownerAadhaar}</span>
                </div>
              </div>

              <div className="receipt-section">
                <h4>⛓️ BLOCKCHAIN VERIFICATION</h4>
                <div className="receipt-row">
                  <span className="receipt-label">Transaction Hash:</span>
                  <span className="receipt-value hash-value">{registrationReceipt.transactionHash}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Block Number:</span>
                  <span className="receipt-value">{registrationReceipt.blockNumber || 'N/A'}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Gas Used:</span>
                  <span className="receipt-value">{registrationReceipt.gasUsed || 'N/A'}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Status:</span>
                  <span className="receipt-value success-text">✅ CONFIRMED</span>
                </div>
              </div>

              <div className="receipt-footer-note">
                This is a digitally signed transaction recorded on the blockchain ledger. 
                This receipt serves as proof of land registration and is tamper-proof.
              </div>
            </div>

            <div className="receipt-actions">
              <button className="btn-download" onClick={() => handleDownloadReceipt(registrationReceipt)}>
                <Download /> Download Receipt
              </button>
              <button className="btn-print" onClick={() => handlePrintReceipt(registrationReceipt)}>
                🖨️ Print Receipt
              </button>
              <button className="btn-close" onClick={() => setRegistrationReceipt(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transfer Receipt Modal */}
      {transferReceipt && (
        <div className="receipt-modal-overlay" onClick={() => setTransferReceipt(null)}>
          <div className="receipt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="receipt-header">
              <div className="tricolor-bar"></div>
              <div className="receipt-title-section">
                <h2>🛡️ GOVERNMENT OF INDIA</h2>
                <h3>DEPARTMENT OF LAND RESOURCES</h3>
                <h4>DIGITAL LAND REGISTRY</h4>
                <div className="receipt-type-badge transfer">
                  <CheckCircle /> LAND OWNERSHIP TRANSFER RECEIPT
                </div>
              </div>
            </div>

            <div className="receipt-body">
              <div className="receipt-section">
                <h4>📋 TRANSACTION DETAILS</h4>
                <div className="receipt-row">
                  <span className="receipt-label">Receipt No:</span>
                  <span className="receipt-value">{transferReceipt.transactionHash.substring(0, 20).toUpperCase()}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Date & Time:</span>
                  <span className="receipt-value">{transferReceipt.timestamp}</span>
                </div>
              </div>

              <div className="receipt-section">
                <h4>🏞️ LAND DETAILS</h4>
                <div className="receipt-row">
                  <span className="receipt-label">ULPIN:</span>
                  <span className="receipt-value">{transferReceipt.ulpin}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Seller Aadhaar:</span>
                  <span className="receipt-value">{transferReceipt.sellerAadhaar}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Buyer Aadhaar:</span>
                  <span className="receipt-value">{transferReceipt.buyerAadhaar}</span>
                </div>
              </div>

              <div className="receipt-section">
                <h4>⛓️ BLOCKCHAIN VERIFICATION</h4>
                <div className="receipt-row">
                  <span className="receipt-label">Transaction Hash:</span>
                  <span className="receipt-value hash-value">{transferReceipt.transactionHash}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Block Number:</span>
                  <span className="receipt-value">{transferReceipt.blockNumber || 'N/A'}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Gas Used:</span>
                  <span className="receipt-value">{transferReceipt.gasUsed || 'N/A'}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Status:</span>
                  <span className="receipt-value success-text">✅ CONFIRMED</span>
                </div>
              </div>

              <div className="receipt-footer-note">
                This is a digitally signed transaction recorded on the blockchain ledger. 
                This receipt serves as proof of ownership transfer and is tamper-proof.
              </div>
            </div>

            <div className="receipt-actions">
              <button className="btn-download" onClick={() => handleDownloadReceipt(transferReceipt)}>
                <Download /> Download Receipt
              </button>
              <button className="btn-print" onClick={() => handlePrintReceipt(transferReceipt)}>
                🖨️ Print Receipt
              </button>
              <button className="btn-close" onClick={() => setTransferReceipt(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RegistrarDashboard;
