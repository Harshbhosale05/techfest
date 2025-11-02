const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');
const QRCode = require('qrcode');
const { Web3 } = require('web3');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Web3 and Blockchain Configuration
const GANACHE_URL = 'http://127.0.0.1:7545';
const PRIVATE_KEY = '0xddbd2f7b11d674ef5cc4325c6fbadd39d07532691ce53d0d67d011be96d2a0d8';
const ACCOUNT_ADDRESS = '0xfc8767287C085E98db88a16B979c5A1aF829d810';

// Initialize Web3
const web3 = new Web3(GANACHE_URL);
const account = web3.eth.accounts.privateKeyToAccount(PRIVATE_KEY);
web3.eth.accounts.wallet.add(account);
web3.eth.defaultAccount = account.address;

// Load contract ABI and address
const contractPath = path.join(__dirname, '../client/src/contracts/LandRegistry.json');
const contractJson = JSON.parse(fs.readFileSync(contractPath, 'utf8'));
const CONTRACT_ABI = contractJson.abi;
const CONTRACT_ADDRESS = '0xfc8767287C085E98db88a16B979c5A1aF829d810'; // Deployed on Ganache

// Initialize contract instance
const landRegistryContract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Mock database for SVAMITVA and Aadhaar data
// In production, these would connect to actual government databases
const mockSVAMITVAData = {
  'MH12345678901234': {
    ulpin: 'MH12345678901234',
    village: 'Sample Village',
    district: 'Pune',
    state: 'Maharashtra',
    area: 1000, // square meters
    geoData: '18.5204,73.8567',
    propertyCardLink: 'https://svamitva.nic.in/property-cards/MH12345678901234',
    mappedBy: 'SVAMITVA Drone Survey',
    surveyDate: '2023-01-15'
  },
  'MH98765432109876': {
    ulpin: 'MH98765432109876',
    village: 'Test Village',
    district: 'Nashik',
    state: 'Maharashtra',
    area: 2000,
    geoData: '19.9975,73.7898',
    propertyCardLink: 'https://svamitva.nic.in/property-cards/MH98765432109876',
    mappedBy: 'SVAMITVA Drone Survey',
    surveyDate: '2023-02-20'
  }
};

const mockAadhaarData = {
  '997725978685': { name: 'Abhijeet Ravindra Bhosale', verified: true, role: 'buyer' },
  '837874006592': { name: 'Harshvardhan Somanath Bhosale', verified: true, role: 'seller' },
  '123456789123': { name: 'Manisha Somanath Bhosale', verified: true, role: 'citizen' },
  '987654321123': { name: 'Somanath Sadashiv Bhosale', verified: true, role: 'citizen' },
  '887543210987': { name: 'Priya Sharma', verified: true, role: 'citizen' },
  '776543210876': { name: 'Amit Patel', verified: true, role: 'registrar' }
};

/**
 * Simulate Aadhaar verification
 * POST /api/verify-aadhaar
 */
app.post('/api/verify-aadhaar', async (req, res) => {
  try {
    const { aadhaar } = req.body;
    
    if (!aadhaar || aadhaar.length !== 12) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid Aadhaar format. Must be 12 digits.' 
      });
    }
    
    // Simulate UIDAI verification API call
    // In production: await axios.post('https://uidai.gov.in/api/v1/verify', { aadhaar });
    
    const userData = mockAadhaarData[aadhaar];
    
    if (userData && userData.verified) {
      // Mask Aadhaar for response
      const maskedAadhaar = aadhaar.substring(0, 2) + 'XXXX' + aadhaar.substring(8);
      
      res.json({
        success: true,
        verified: true,
        maskedAadhaar,
        name: userData.name,
        message: 'Aadhaar verified successfully'
      });
    } else {
      res.status(404).json({
        success: false,
        verified: false,
        message: 'Aadhaar not found or not verified'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Aadhaar verification failed',
      error: error.message
    });
  }
});

/**
 * Get SVAMITVA property data
 * GET /api/svamitva/:ulpin
 */
app.get('/api/svamitva/:ulpin', async (req, res) => {
  try {
    const { ulpin } = req.params;
    
    const propertyData = mockSVAMITVAData[ulpin];
    
    if (propertyData) {
      res.json({
        success: true,
        data: propertyData
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Property not found in SVAMITVA database'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch SVAMITVA data',
      error: error.message
    });
  }
});

/**
 * Generate QR code for land certificate
 * POST /api/generate-qr
 */
app.post('/api/generate-qr', async (req, res) => {
  try {
    const { ulpin, verificationUrl } = req.body;
    
    if (!ulpin || !verificationUrl) {
      return res.status(400).json({
        success: false,
        message: 'ULPIN and verification URL are required'
      });
    }
    
    // Generate QR code as data URL
    const qrDataURL = await QRCode.toDataURL(verificationUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    res.json({
      success: true,
      qrCode: qrDataURL,
      verificationUrl,
      ulpin
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate QR code',
      error: error.message
    });
  }
});

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Land Registry API is running',
    timestamp: new Date().toISOString()
  });
});

/**
 * Get all available ULPINs (for testing)
 */
app.get('/api/ulpins', (req, res) => {
  res.json({
    success: true,
    ulpins: Object.keys(mockSVAMITVAData)
  });
});

/**
 * Get all available Aadhaar numbers (for testing)
 */
app.get('/api/aadhaars', (req, res) => {
  res.json({
    success: true,
    aadhaars: Object.keys(mockAadhaarData)
  });
});

/**
 * Biometric Face Verification
 * POST /api/verify-face
 */
app.post('/api/verify-face', async (req, res) => {
  try {
    const { aadhaar, faceData } = req.body;
    
    if (!aadhaar || !faceData) {
      return res.status(400).json({
        success: false,
        message: 'Aadhaar and face data required'
      });
    }
    
    // In production, this would:
    // 1. Store registered face IDs
    // 2. Compare with camera-captured face
    // 3. Use face recognition API (e.g., face-api.js, AWS Rekognition)
    
    // Mock: For demo, we'll just verify if Aadhaar exists
    const userData = mockAadhaarData[aadhaar];
    
    if (userData && userData.verified) {
      res.json({
        success: true,
        verified: true,
        name: userData.name,
        message: 'Face verified successfully'
      });
    } else {
      res.status(404).json({
        success: false,
        verified: false,
        message: 'Face verification failed'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Face verification error',
      error: error.message
    });
  }
});

/**
 * Register Face ID for Aadhaar
 * POST /api/register-face
 */
app.post('/api/register-face', async (req, res) => {
  try {
    const { aadhaar, faceData } = req.body;
    
    if (!aadhaar || !faceData) {
      return res.status(400).json({
        success: false,
        message: 'Aadhaar and face data required'
      });
    }
    
    // In production: Store face embeddings in secure database
    // This is just for demo
    res.json({
      success: true,
      message: 'Face registered successfully',
      aadhaar
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Face registration failed',
      error: error.message
    });
  }
});

/**
 * Blockchain Endpoint: Register Parcel
 * POST /api/blockchain/register-parcel
 */
app.post('/api/blockchain/register-parcel', async (req, res) => {
  try {
    const { ulpin, ownerAadhaar, geoData, propertyCardLink, area } = req.body;
    
    if (!ulpin || !ownerAadhaar || !area) {
      return res.status(400).json({
        success: false,
        message: 'ULPIN, owner Aadhaar, and area are required'
      });
    }
    
    console.log(`📝 Register request: ULPIN=${ulpin}, Owner=${ownerAadhaar}, Area=${area}`);
    
    // Call smart contract
    const receipt = await landRegistryContract.methods
      .registerParcel(ulpin, ownerAadhaar, geoData || '', propertyCardLink || '', parseInt(area))
      .send({ from: account.address, gas: 500000 });
    
    console.log(`✅ Registration successful: TxHash=${receipt.transactionHash}`);
    
    res.json({
      success: true,
      message: 'Parcel registered successfully on blockchain',
      transactionHash: receipt.transactionHash,
      blockNumber: Number(receipt.blockNumber),
      gasUsed: Number(receipt.gasUsed),
      ulpin
    });
  } catch (error) {
    console.error('❌ Registration error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Blockchain registration failed: ' + error.message,
      error: error.message
    });
  }
});

/**
 * Blockchain Endpoint: Transfer Ownership
 * POST /api/blockchain/transfer-ownership
 */
app.post('/api/blockchain/transfer-ownership', async (req, res) => {
  try {
    const { ulpin, sellerAadhaar, buyerAadhaar } = req.body;
    
    if (!ulpin || !sellerAadhaar || !buyerAadhaar) {
      return res.status(400).json({
        success: false,
        message: 'ULPIN, seller Aadhaar, and buyer Aadhaar are required'
      });
    }
    
    console.log(`🔄 Transfer request: ULPIN=${ulpin}, Seller=${sellerAadhaar}, Buyer=${buyerAadhaar}`);
    
    // Call smart contract
    const receipt = await landRegistryContract.methods
      .transferOwnership(ulpin, sellerAadhaar, buyerAadhaar)
      .send({ from: account.address, gas: 500000 });
    
    console.log(`✅ Transfer successful: TxHash=${receipt.transactionHash}`);
    
    res.json({
      success: true,
      message: 'Ownership transferred successfully on blockchain',
      transactionHash: receipt.transactionHash,
      blockNumber: Number(receipt.blockNumber),
      gasUsed: Number(receipt.gasUsed),
      ulpin,
      from: sellerAadhaar,
      to: buyerAadhaar
    });
  } catch (error) {
    console.error('❌ Transfer error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Blockchain transfer failed: ' + error.message,
      error: error.message
    });
  }
});

/**
 * Blockchain Endpoint: Verify Parcel
 * GET /api/blockchain/verify-parcel/:ulpin
 */
app.get('/api/blockchain/verify-parcel/:ulpin', async (req, res) => {
  try {
    const { ulpin } = req.params;
    
    if (!ulpin) {
      return res.status(400).json({
        success: false,
        message: 'ULPIN is required'
      });
    }
    
    // Call smart contract
    const result = await landRegistryContract.methods.verifyParcel(ulpin).call();
    
    res.json({
      success: true,
      data: {
        ownerAadhaar: result.ownerAadhaar,
        geoData: result.geoData,
        propertyCardLink: result.propertyCardLink,
        area: result.area.toString(),
        registeredAt: result.registeredAt.toString(),
        isActive: result.isActive
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Blockchain verification failed',
      error: error.message
    });
  }
});

/**
 * Blockchain Endpoint: Get Parcel History
 * GET /api/blockchain/parcel-history/:ulpin
 */
app.get('/api/blockchain/parcel-history/:ulpin', async (req, res) => {
  try {
    const { ulpin } = req.params;
    
    if (!ulpin) {
      return res.status(400).json({
        success: false,
        message: 'ULPIN is required'
      });
    }
    
    // Call smart contract
    const history = await landRegistryContract.methods.getParcelHistory(ulpin).call();
    
    // Convert BigInt values to strings/numbers
    const formattedHistory = history.map(transaction => ({
      ulpin: transaction.ulpin,
      fromAadhaar: transaction.fromAadhaar,
      toAadhaar: transaction.toAadhaar,
      timestamp: Number(transaction.timestamp),
      transactionHash: transaction.transactionHash,
      registrarAddress: transaction.registrarAddress
    }));
    
    res.json({
      success: true,
      data: formattedHistory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch parcel history',
      error: error.message
    });
  }
});

/**
 * Multi-party Face Verification for Transaction
 * POST /api/verify-transaction-faces
 */
app.post('/api/verify-transaction-faces', async (req, res) => {
  try {
    const { sellerAadhaar, buyerAadhaar, registrarAadhaar, faceData } = req.body;
    
    if (!sellerAadhaar || !buyerAadhaar || !registrarAadhaar || !faceData) {
      return res.status(400).json({
        success: false,
        message: 'All parties and face data required'
      });
    }
    
    // Verify all three parties
    const seller = mockAadhaarData[sellerAadhaar];
    const buyer = mockAadhaarData[buyerAadhaar];
    const registrar = mockAadhaarData[registrarAadhaar];
    
    if (seller && seller.verified && buyer && buyer.verified && registrar && registrar.verified) {
      res.json({
        success: true,
        verified: true,
        parties: {
          seller: seller.name,
          buyer: buyer.name,
          registrar: registrar.name
        },
        message: 'All parties verified successfully'
      });
    } else {
      res.status(401).json({
        success: false,
        verified: false,
        message: 'One or more parties failed verification'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Multi-party verification error',
      error: error.message
    });
  }
});

/**
 * Upload Documents for Transaction
 * POST /api/upload-documents
 */
app.post('/api/upload-documents', async (req, res) => {
  try {
    const { ulpin, documentType, documentData, aadhaar } = req.body;
    
    // In production: Store documents in IPFS or secure storage
    // For now, just mock the response
    
    const validTypes = ['payment_receipt', 'stamp_paper', 'deed', 'noc', 'identity_proof'];
    
    if (!validTypes.includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document type'
      });
    }
    
    res.json({
      success: true,
      message: 'Document uploaded successfully',
      documentId: `DOC_${Date.now()}`,
      ulpin,
      documentType,
      aadhaar,
      uploadTime: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Document upload failed',
      error: error.message
    });
  }
});

/**
 * Get Required Documents for Transfer
 * GET /api/required-documents
 */
app.get('/api/required-documents', (req, res) => {
  // Based on Indian land transfer requirements
  const requiredDocs = [
    {
      type: 'identity_proof',
      name: 'Identity Proof (Aadhaar)',
      mandatory: true,
      description: 'Aadhaar card of all parties'
    },
    {
      type: 'deed',
      name: 'Sale Deed',
      mandatory: true,
      description: 'Registered sale deed'
    },
    {
      type: 'payment_receipt',
      name: 'Payment Receipt',
      mandatory: true,
      description: 'Payment receipt/transaction proof'
    },
    {
      type: 'stamp_paper',
      name: 'Stamp Paper',
      mandatory: true,
      description: 'Legal stamp paper with required value'
    },
    {
      type: 'noc',
      name: 'No Objection Certificate (if applicable)',
      mandatory: false,
      description: 'NOC from society/authority if required'
    },
    {
      type: 'mutation_form',
      name: 'Mutation Form',
      mandatory: true,
      description: 'Land mutation application form'
    }
  ];
  
  res.json({
    success: true,
    documents: requiredDocs
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Land Registry API running on http://localhost:${PORT}`);
  console.log(`� Connected to Ganache blockchain at ${GANACHE_URL}`);
  console.log(`📜 Contract address: ${CONTRACT_ADDRESS}`);
  console.log(`👤 Using account: ${account.address}`);
  console.log(`�📋 API Endpoints:`);
  console.log(`   POST /api/verify-aadhaar - Verify Aadhaar`);
  console.log(`   POST /api/verify-face - Biometric Face Verification`);
  console.log(`   POST /api/register-face - Register Face ID`);
  console.log(`   POST /api/verify-transaction-faces - Multi-party Face Verification`);
  console.log(`   POST /api/upload-documents - Upload Transaction Documents`);
  console.log(`   GET  /api/required-documents - Get Required Documents`);
  console.log(`   GET  /api/svamitva/:ulpin - Get SVAMITVA data`);
  console.log(`   POST /api/generate-qr - Generate QR code`);
  console.log(`   GET  /api/health - Health check`);
  console.log(`   GET  /api/ulpins - List all ULPINs (test)`);
  console.log(`   GET  /api/aadhaars - List all Aadhaars (test)`);
  console.log(`\n🔥 Blockchain Endpoints (No MetaMask needed):`);
  console.log(`   POST /api/blockchain/register-parcel - Register parcel on blockchain`);
  console.log(`   POST /api/blockchain/transfer-ownership - Transfer ownership on blockchain`);
  console.log(`   GET  /api/blockchain/verify-parcel/:ulpin - Verify parcel on blockchain`);
  console.log(`   GET  /api/blockchain/parcel-history/:ulpin - Get parcel history`);
});

