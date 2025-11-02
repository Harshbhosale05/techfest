# Blockchain-Enhanced Land Registry for Rural India

> **Proof of Concept** | Integrating Aadhaar, SVAMITVA, and Bhu-Aadhaar (ULPIN)

A tamper-proof, transparent land ownership & transfer system leveraging existing national initiatives for Rural India.

## 🎯 Project Objectives

### Use Existing National Initiatives
- **SVAMITVA**: Leverage drone/GIS-based mapping and property cards
- **Bhu-Aadhaar (ULPIN)**: Use 14-digit Unique Land Parcel Identification Number
- **Aadhaar (UIDAI)**: Integrate identity verification for all parties

### Core Features
1. **Parcel Registration** - Anchor land parcels on blockchain using ULPIN
2. **Ownership Transfer** - Secure transfers with Aadhaar verification
3. **Public Verification** - Anyone can verify land ownership using ULPIN
4. **Transparency** - Immutable transaction history
5. **QR Codes** - Generate verification codes for property cards

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React)                        │
│  - Parcel Verification                                       │
│  - Registration Interface                                    │
│  - Transfer Ownership                                        │
└─────────────────────┬───────────────────────────────────────┘
                      │
        ┌─────────────┴─────────────┐
        │                           │
┌───────▼──────────┐      ┌────────▼──────────┐
│ Backend API      │      │ Blockchain Layer  │
│ (Express.js)     │      │ (Solidity + Web3) │
│                  │      │                   │
│ - Aadhaar Verify │      │ - LandRegistry    │
│ - SVAMITVA Data  │      │   Smart Contract  │
│ - QR Generation  │      │ - Ganache Network │
└──────────────────┘      └───────────────────┘
```

## 📋 Prerequisites

- **Node.js** >= 16.x
- **npm** or **yarn**
- **MetaMask** browser extension
- **Ganache CLI** (for local blockchain)

## 🚀 Installation & Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd techfest
```

### 2. Install Dependencies

**Root directory:**
```bash
npm install
```

**Backend:**
```bash
npm install
```

**Frontend:**
```bash
cd client
npm install
cd ..
```

### 3. Start Ganache (Local Blockchain)

In a separate terminal:
```bash
ganache-cli --port 7545 --accounts 10 --defaultBalanceEther 100
```

**Or use npm script:**
```bash
npm run dev:ganache
```

### 4. Deploy Smart Contract

In the root directory:
```bash
# Compile contracts
truffle compile

# Deploy to local network
truffle migrate --reset --network development
```

Copy the deployed contract address and update `client/src/App.js`:
```javascript
const deployedNetwork = {
  5777: {
    address: 'YOUR_CONTRACT_ADDRESS_HERE'
  }
};
```

### 5. Start Backend API

```bash
npm run backend
```
Backend runs on `http://localhost:5000`

### 6. Start Frontend

```bash
npm run frontend
```
Frontend runs on `http://localhost:3000`

**Or start both together:**
```bash
npm start
```

## 🧪 Testing the System

### 1. Connect MetaMask
- Install MetaMask browser extension
- Add custom network:
  - Network Name: `Ganache Local`
  - RPC URL: `http://127.0.0.1:7545`
  - Chain ID: `5777`
- Import an account from Ganache (private key)

### 2. Register a Test Parcel

**Available Test Data:**

**ULPINs:**
- `MH12345678901234`
- `MH98765432109876`

**Aadhaar Numbers:**
- `123456789012` (Rajesh Kumar)
- `987654321098` (Priya Sharma)
- `456789012345` (Amit Patel)

**Steps:**
1. Go to "Register Parcel" tab
2. Enter ULPIN: `MH12345678901234`
3. Enter Owner Aadhaar: `123456789012`
4. Enter Area: `1000`
5. Enter GeoData: `18.5204,73.8567`
6. Enter Property Card Link: `https://svamitva.nic.in/property-cards/MH12345678901234`
7. Click "Register Parcel"

### 3. Verify Parcel

1. Go to "Verify Parcel" tab
2. Enter ULPIN: `MH12345678901234`
3. Click "Verify Parcel"
4. View ownership details (Aadhaar masked for privacy)

### 4. Transfer Ownership

1. Go to "Transfer Ownership" tab
2. Enter ULPIN: `MH12345678901234`
3. Enter Seller Aadhaar: `123456789012`
4. Enter Buyer Aadhaar: `987654321098`
5. Click "Transfer Ownership"

### 5. Generate QR Code

Use the backend API:
```bash
curl -X POST http://localhost:5000/api/generate-qr \
  -H "Content-Type: application/json" \
  -d '{
    "ulpin": "MH12345678901234",
    "verificationUrl": "https://landregistry.com/verify/MH12345678901234"
  }'
```

## 📊 Smart Contract Functions

### LandRegistry.sol

**Public Functions:**
- `registerParcel(ulpin, ownerAadhaar, geoData, propertyCardLink, area)` - Register new parcel
- `transferOwnership(ulpin, sellerAadhaar, buyerAadhaar)` - Transfer ownership
- `verifyParcel(ulpin)` - Verify parcel ownership
- `getParcelHistory(ulpin)` - Get transaction history
- `deactivateParcel(ulpin)` - Deactivate parcel (disputes)

**Events:**
- `ParcelRegistered` - Emitted when parcel is registered
- `OwnershipTransferred` - Emitted on ownership transfer
- `ParcelVerified` - Emitted on verification

## 🔗 API Endpoints

### Backend API (`http://localhost:5000`)

- `POST /api/verify-aadhaar` - Verify Aadhaar number
- `GET /api/svamitva/:ulpin` - Get SVAMITVA property data
- `POST /api/generate-qr` - Generate QR code for verification
- `GET /api/health` - Health check
- `GET /api/ulpins` - List all ULPINs (test)
- `GET /api/aadhaars` - List all Aadhaar numbers (test)

## 🔒 Privacy & Security

### Aadhaar Masking
- Aadhaar numbers are stored as-is in blockchain
- Query responses mask Aadhaar (e.g., `12XXXX5678`)
- Only first 2 and last 4 digits visible

### Access Control
- Only registrar (contract owner) can register/transfer parcels
- Public verification without revealing full Aadhaar

### Blockchain Immutability
- All transactions are permanent and auditable
- History cannot be altered
- Transparent to all parties

## 🎯 Alignment with Government Goals

### SVAMITVA Support
- Records of Rights
- Dispute reduction
- Monetization of assets
- Digital property cards

### Bhu-Aadhaar Integration
- Unique land parcel identification
- Geo-referenced land records
- Digitization of rural land

### Aadhaar Compliance
- UIDAI standards
- Identity verification
- Fraud prevention

## 📈 Future Enhancements

### Phase 2 (Production Ready)
- [ ] Multi-signature wallet integration
- [ ] Integration with actual UIDAI API
- [ ] SVG-based property mapping
- [ ] Mobile app (Android/iOS)
- [ ] Offline capability
- [ ] Multi-language support (Hindi, regional languages)

### Phase 3 (Advanced Features)
- [ ] Land mutation workflows
- [ ] Court integration for disputes
- [ ] Financial services integration (collateral)
- [ ] SMS/Email notifications
- [ ] Blockchain analytics dashboard
- [ ] PDF certificate generation

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- **SVAMITVA Initiative** (Survey of Villages Abadi and Mapping with Improvised Technology in Village Areas)
- **Bhu-Aadhaar Program** (Unique Land Parcel Identification Number)
- **UIDAI** (Unique Identification Authority of India)
- **Ministry of Rural Development, Government of India**

## 📞 Contact

For questions or support, please open an issue in the repository.

---

**Note:** This is a **Proof of Concept** implementation. For production use, additional security, compliance, and integration with government systems would be required.


