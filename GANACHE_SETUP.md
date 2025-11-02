# 🎯 Ganache Configuration

## Your Ganache Credentials

These are your **active Ganache development credentials**. Use them to connect to your local blockchain.

### 📋 Network Details
```
Network Name: Ganache Local
RPC URL: http://127.0.0.1:7545
Chain ID: 5777
Currency: ETH
```

### 🔑 Account Details
```
Account Address: 0x1e18a2DD28A96447208245A5a5067591Be6Ee494
Private Key: 0x6a512da708440d1dabf6542ba52a6cd12fbcb733bca764011c9d0594f1f07f2a

⚠️ WARNING: DO NOT use this private key on a public blockchain!
This is for development purposes ONLY!
```

### ⚙️ Ganache Settings
```
Current Block: 0
Gas Price: 20000000000 wei
Gas Limit: 6721975
Hardfork: MERGE
Network ID: 5777
Mining Status: Automining enabled
```

---

## 🚀 Setup Instructions

### Step 1: Start Ganache
```bash
ganache-cli --port 7545 --accounts 10 --defaultBalanceEther 100
```

### Step 2: Configure MetaMask

1. Open MetaMask
2. Click Network dropdown → "Add Network"
3. Configure:
   - **Network Name:** `Ganache Local`
   - **RPC URL:** `http://127.0.0.1:7545`
   - **Chain ID:** `5777`
   - **Currency Symbol:** `ETH`

### Step 3: Import Account
1. In MetaMask: Account menu → "Import Account"
2. Select "Private Key"
3. Paste: `0x6a512da708440d1dabf6542ba52a6cd12fbcb733bca764011c9d0594f1f07f2a`
4. Click "Import"

Your account will have **100 ETH** for testing!

### Step 4: Deploy Contracts
```bash
truffle compile
truffle migrate --reset --network development
```

---

## 📝 Test Aadhaar Numbers

### Your Real Data
- **997725978685** - Abhijeet Ravindra Bhosale (Buyer)
- **837874006592** - Harshvardhan Somanath Bhosale (Seller)

### Additional Test Data
- **887543210987** - Priya Sharma (Citizen)
- **776543210876** - Amit Patel (Registrar)

Use these Aadhaar numbers for testing the biometric verification system!

---

## 🎯 Quick Test Flow

### 1. Register a Parcel
```
ULPIN: MH12345678901234
Owner: 837874006592 (Harshvardhan)
Area: 1000
GeoData: 18.5204,73.8567
```

### 2. Transfer Ownership
```
ULPIN: MH12345678901234
Seller: 837874006592 (Harshvardhan)
Buyer: 997725978685 (Abhijeet)
Registrar: 776543210876 (Amit)
```

All three parties need to complete **face verification** before transfer!

---

## 🔍 Verification

Check your Ganache connection:
- ✅ Network shows "Ganache Local" in MetaMask
- ✅ Balance shows 100 ETH
- ✅ Account address: 0x1e18a2DD28A96447208245A5a5067591Be6Ee494

---

## 💡 Pro Tips

1. **Reset Ganache** - If you want fresh state:
   ```bash
   # Stop current Ganache (Ctrl+C)
   ganache-cli --port 7545 --accounts 10 --defaultBalanceEther 100
   ```

2. **Check Transactions** - View in:
   - Ganache terminal output
   - MetaMask Activity tab
   - Frontend transaction logs

3. **Gas Issues** - You have plenty! 100 ETH = 100,000,000,000,000,000,000 wei

4. **Debug Contracts** - Use Truffle console:
   ```bash
   truffle console --network development
   ```

---

**Happy Testing! 🎉**


