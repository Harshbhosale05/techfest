// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title LandRegistry
 * @dev Blockchain-Enhanced Land Registry with ULPIN/Bhu-Aadhaar and Aadhaar Integration
 * Purpose: Tamper-proof land ownership tracking for Rural India
 */
contract LandRegistry {
    
    // Owner of the contract (typically government registrar)
    address public registrar;
    
    // Structure to store land parcel information
    struct Parcel {
        string ulpin;           // 14-digit Unique Land Parcel Identification Number
        string ownerAadhaar;    // Owner's Aadhaar number (masked in queries)
        string geoData;         // Geographic coordinates from SVAMITVA
        string propertyCardLink; // Link to SVAMITVA property card
        uint256 area;           // Area in square meters
        uint256 registeredAt;   // Timestamp of registration
        bool isActive;          // Status of parcel
    }
    
    // Structure to store transaction history
    struct Transaction {
        string ulpin;
        string fromAadhaar;
        string toAadhaar;
        uint256 timestamp;
        string transactionHash;
        address registrarAddress;
    }
    
    // Mapping ULPIN to Parcel details
    mapping(string => Parcel) public parcels;
    
    // Mapping ULPIN to transaction history
    mapping(string => Transaction[]) public parcelTransactions;
    
    // Track if ULPIN is already registered
    mapping(string => bool) public isULPINRegistered;
    
    // Events for transparency
    event ParcelRegistered(
        string indexed ulpin,
        string indexed ownerAadhaar,
        string geoData,
        uint256 area,
        uint256 timestamp
    );
    
    event OwnershipTransferred(
        string indexed ulpin,
        string indexed fromAadhaar,
        string indexed toAadhaar,
        uint256 timestamp
    );
    
    event ParcelVerified(
        string indexed ulpin,
        string indexed ownerAadhaar,
        uint256 timestamp
    );
    
    // Modifier to ensure only registrar can perform certain operations
    modifier onlyRegistrar() {
        require(msg.sender == registrar, "Only registrar can perform this action");
        _;
    }
    
    // Constructor
    constructor() {
        registrar = msg.sender;
    }
    
    /**
     * @dev Register a new land parcel
     * @param _ulpin Unique Land Parcel Identification Number (14-digit from Bhu-Aadhaar)
     * @param _ownerAadhaar Owner's Aadhaar number
     * @param _geoData Geographic coordinates from SVAMITVA mapping
     * @param _propertyCardLink Link to SVAMITVA property card
     * @param _area Land area in square meters
     */
    function registerParcel(
        string memory _ulpin,
        string memory _ownerAadhaar,
        string memory _geoData,
        string memory _propertyCardLink,
        uint256 _area
    ) public onlyRegistrar {
        require(bytes(_ulpin).length > 0, "ULPIN cannot be empty");
        require(bytes(_ownerAadhaar).length == 12, "Aadhaar must be 12 digits");
        require(!isULPINRegistered[_ulpin], "ULPIN already registered");
        require(_area > 0, "Area must be greater than zero");
        
        parcels[_ulpin] = Parcel({
            ulpin: _ulpin,
            ownerAadhaar: _ownerAadhaar,
            geoData: _geoData,
            propertyCardLink: _propertyCardLink,
            area: _area,
            registeredAt: block.timestamp,
            isActive: true
        });
        
        isULPINRegistered[_ulpin] = true;
        
        emit ParcelRegistered(_ulpin, _ownerAadhaar, _geoData, _area, block.timestamp);
    }
    
    /**
     * @dev Transfer ownership of a land parcel
     * @param _ulpin Unique Land Parcel Identification Number
     * @param _sellerAadhaar Current owner's Aadhaar (must match current owner)
     * @param _buyerAadhaar New owner's Aadhaar
     */
    function transferOwnership(
        string memory _ulpin,
        string memory _sellerAadhaar,
        string memory _buyerAadhaar
    ) public onlyRegistrar {
        require(isULPINRegistered[_ulpin], "ULPIN not registered");
        require(parcels[_ulpin].isActive, "Parcel is not active");
        require(bytes(_sellerAadhaar).length == 12, "Seller Aadhaar must be 12 digits");
        require(bytes(_buyerAadhaar).length == 12, "Buyer Aadhaar must be 12 digits");
        
        // Verify current owner
        require(
            keccak256(bytes(parcels[_ulpin].ownerAadhaar)) == keccak256(bytes(_sellerAadhaar)),
            "Seller Aadhaar does not match current owner"
        );
        
        // Record transaction
        parcelTransactions[_ulpin].push(Transaction({
            ulpin: _ulpin,
            fromAadhaar: _sellerAadhaar,
            toAadhaar: _buyerAadhaar,
            timestamp: block.timestamp,
            transactionHash: "",
            registrarAddress: msg.sender
        }));
        
        // Update ownership
        parcels[_ulpin].ownerAadhaar = _buyerAadhaar;
        
        emit OwnershipTransferred(_ulpin, _sellerAadhaar, _buyerAadhaar, block.timestamp);
    }
    
    /**
     * @dev Verify land parcel ownership
     * @param _ulpin Unique Land Parcel Identification Number
     * @return ownerAadhaar Current owner's Aadhaar (first 2 and last 2 digits visible)
     * @return geoData Geographic coordinates
     * @return propertyCardLink Link to property card
     * @return area Land area
     * @return registeredAt Registration timestamp
     * @return isActive Status
     */
    function verifyParcel(string memory _ulpin) public view returns (
        string memory ownerAadhaar,
        string memory geoData,
        string memory propertyCardLink,
        uint256 area,
        uint256 registeredAt,
        bool isActive
    ) {
        require(isULPINRegistered[_ulpin], "ULPIN not registered");
        
        Parcel memory parcel = parcels[_ulpin];
        
        // Mask Aadhaar for privacy (show only first 2 and last 2 digits)
        ownerAadhaar = maskAadhaar(parcel.ownerAadhaar);
        
        return (
            ownerAadhaar,
            parcel.geoData,
            parcel.propertyCardLink,
            parcel.area,
            parcel.registeredAt,
            parcel.isActive
        );
    }
    
    /**
     * @dev Get transaction history for a parcel
     * @param _ulpin Unique Land Parcel Identification Number
     * @return Array of transactions
     */
    function getParcelHistory(string memory _ulpin) public view returns (Transaction[] memory) {
        require(isULPINRegistered[_ulpin], "ULPIN not registered");
        return parcelTransactions[_ulpin];
    }
    
    /**
     * @dev Internal function to mask Aadhaar for privacy
     * @param _aadhaar Aadhaar number
     * @return Masked Aadhaar (e.g., "12XXXX5678")
     */
    function maskAadhaar(string memory _aadhaar) private pure returns (string memory) {
        bytes memory aadhaarBytes = bytes(_aadhaar);
        require(aadhaarBytes.length == 12, "Invalid Aadhaar length");
        
        // Show first 2 and last 4 digits
        bytes memory masked = new bytes(12);
        masked[0] = aadhaarBytes[0];
        masked[1] = aadhaarBytes[1];
        
        for (uint i = 2; i < 8; i++) {
            masked[i] = bytes1("X");
        }
        
        masked[8] = aadhaarBytes[8];
        masked[9] = aadhaarBytes[9];
        masked[10] = aadhaarBytes[10];
        masked[11] = aadhaarBytes[11];
        
        return string(masked);
    }
    
    /**
     * @dev Get last transaction hash for a parcel
     * @param _ulpin Unique Land Parcel Identification Number
     * @return Last transaction hash
     */
    function getLastTransactionHash(string memory _ulpin) public view returns (string memory) {
        require(isULPINRegistered[_ulpin], "ULPIN not registered");
        Transaction[] memory transactions = parcelTransactions[_ulpin];
        if (transactions.length > 0) {
            return transactions[transactions.length - 1].transactionHash;
        }
        return "";
    }
    
    /**
     * @dev Deactivate a parcel (for legal disputes, etc.)
     * @param _ulpin Unique Land Parcel Identification Number
     */
    function deactivateParcel(string memory _ulpin) public onlyRegistrar {
        require(isULPINRegistered[_ulpin], "ULPIN not registered");
        parcels[_ulpin].isActive = false;
    }
    
    /**
     * @dev Get total number of registered parcels
     * @return count of registered parcels
     */
    function getTotalParcels() public view returns (uint256) {
        // Note: This is a simplified implementation
        // In production, maintain a counter
        return 0;
    }
}


