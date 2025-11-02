/**
 * Test Script for Land Registry Smart Contract
 * Run with: truffle test
 * Or: node test_land_registry.js
 */

const LandRegistry = artifacts.require("LandRegistry");
const Web3 = require('web3');

contract("LandRegistry", (accounts) => {
  let landRegistry;
  const registrar = accounts[0];
  const registrar2 = accounts[1];
  
  const testULPIN = "MH12345678901234";
  const testOwnerAadhaar = "123456789012";
  const testBuyerAadhaar = "987654321098";
  const testGeoData = "18.5204,73.8567";
  const testPropertyCardLink = "https://svamitva.nic.in/property-cards/MH12345678901234";
  const testArea = 1000;

  beforeEach(async () => {
    landRegistry = await LandRegistry.new({ from: registrar });
  });

  describe("Contract Deployment", () => {
    it("should deploy with registrar set to deployer", async () => {
      const contractRegistrar = await landRegistry.registrar();
      assert.equal(contractRegistrar, registrar, "Registrar should be set correctly");
    });
  });

  describe("Parcel Registration", () => {
    it("should register a new parcel", async () => {
      const tx = await landRegistry.registerParcel(
        testULPIN,
        testOwnerAadhaar,
        testGeoData,
        testPropertyCardLink,
        testArea,
        { from: registrar }
      );

      // Check event
      assert.equal(tx.logs.length, 1);
      assert.equal(tx.logs[0].event, "ParcelRegistered");
      
      // Verify data
      const parcel = await landRegistry.parcels(testULPIN);
      assert.equal(parcel.ownerAadhaar, testOwnerAadhaar);
      assert.equal(parcel.area.toString(), testArea.toString());
      assert.equal(parcel.isActive, true);
    });

    it("should not allow duplicate ULPIN registration", async () => {
      await landRegistry.registerParcel(
        testULPIN,
        testOwnerAadhaar,
        testGeoData,
        testPropertyCardLink,
        testArea,
        { from: registrar }
      );

      await assertRevert(
        landRegistry.registerParcel(
          testULPIN,
          testOwnerAadhaar,
          testGeoData,
          testPropertyCardLink,
          testArea,
          { from: registrar }
        ),
        "ULPIN already registered"
      );
    });

    it("should not allow non-registrar to register", async () => {
      await assertRevert(
        landRegistry.registerParcel(
          testULPIN,
          testOwnerAadhaar,
          testGeoData,
          testPropertyCardLink,
          testArea,
          { from: accounts[1] }
        ),
        "Only registrar can perform this action"
      );
    });

    it("should validate Aadhaar length", async () => {
      await assertRevert(
        landRegistry.registerParcel(
          testULPIN,
          "123", // Invalid Aadhaar
          testGeoData,
          testPropertyCardLink,
          testArea,
          { from: registrar }
        ),
        "Aadhaar must be 12 digits"
      );
    });

    it("should validate area > 0", async () => {
      await assertRevert(
        landRegistry.registerParcel(
          testULPIN,
          testOwnerAadhaar,
          testGeoData,
          testPropertyCardLink,
          0,
          { from: registrar }
        ),
        "Area must be greater than zero"
      );
    });
  });

  describe("Ownership Transfer", () => {
    beforeEach(async () => {
      await landRegistry.registerParcel(
        testULPIN,
        testOwnerAadhaar,
        testGeoData,
        testPropertyCardLink,
        testArea,
        { from: registrar }
      );
    });

    it("should transfer ownership", async () => {
      const tx = await landRegistry.transferOwnership(
        testULPIN,
        testOwnerAadhaar,
        testBuyerAadhaar,
        { from: registrar }
      );

      // Check event
      assert.equal(tx.logs.length, 1);
      assert.equal(tx.logs[0].event, "OwnershipTransferred");

      // Verify ownership changed
      const parcel = await landRegistry.parcels(testULPIN);
      assert.equal(parcel.ownerAadhaar, testBuyerAadhaar);

      // Verify transaction history
      const history = await landRegistry.getParcelHistory(testULPIN);
      assert.equal(history.length, 1);
      assert.equal(history[0].fromAadhaar, testOwnerAadhaar);
      assert.equal(history[0].toAadhaar, testBuyerAadhaar);
    });

    it("should not transfer if seller Aadhaar doesn't match", async () => {
      await assertRevert(
        landRegistry.transferOwnership(
          testULPIN,
          "111111111111", // Wrong Aadhaar
          testBuyerAadhaar,
          { from: registrar }
        ),
        "Seller Aadhaar does not match current owner"
      );
    });

    it("should not allow transfer of inactive parcel", async () => {
      await landRegistry.deactivateParcel(testULPIN, { from: registrar });
      
      await assertRevert(
        landRegistry.transferOwnership(
          testULPIN,
          testOwnerAadhaar,
          testBuyerAadhaar,
          { from: registrar }
        ),
        "Parcel is not active"
      );
    });

    it("should not allow non-registrar to transfer", async () => {
      await assertRevert(
        landRegistry.transferOwnership(
          testULPIN,
          testOwnerAadhaar,
          testBuyerAadhaar,
          { from: accounts[1] }
        ),
        "Only registrar can perform this action"
      );
    });
  });

  describe("Parcel Verification", () => {
    beforeEach(async () => {
      await landRegistry.registerParcel(
        testULPIN,
        testOwnerAadhaar,
        testGeoData,
        testPropertyCardLink,
        testArea,
        { from: registrar }
      );
    });

    it("should verify parcel and mask Aadhaar", async () => {
      const result = await landRegistry.verifyParcel(testULPIN);
      
      assert.equal(result.ownerAadhaar, "12XXXX789012", "Aadhaar should be masked");
      assert.equal(result.area.toString(), testArea.toString());
      assert.equal(result.geoData, testGeoData);
      assert.equal(result.isActive, true);
    });

    it("should not verify non-existent ULPIN", async () => {
      await assertRevert(
        landRegistry.verifyParcel("INVALIDULPIN123"),
        "ULPIN not registered"
      );
    });
  });

  describe("Parcel History", () => {
    beforeEach(async () => {
      await landRegistry.registerParcel(
        testULPIN,
        testOwnerAadhaar,
        testGeoData,
        testPropertyCardLink,
        testArea,
        { from: registrar }
      );
    });

    it("should return empty history for newly registered parcel", async () => {
      const history = await landRegistry.getParcelHistory(testULPIN);
      assert.equal(history.length, 0);
    });

    it("should return full history after transfers", async () => {
      await landRegistry.transferOwnership(
        testULPIN,
        testOwnerAadhaar,
        testBuyerAadhaar,
        { from: registrar }
      );

      const history = await landRegistry.getParcelHistory(testULPIN);
      assert.equal(history.length, 1);
    });
  });

  describe("Parcel Deactivation", () => {
    beforeEach(async () => {
      await landRegistry.registerParcel(
        testULPIN,
        testOwnerAadhaar,
        testGeoData,
        testPropertyCardLink,
        testArea,
        { from: registrar }
      );
    });

    it("should deactivate parcel", async () => {
      await landRegistry.deactivateParcel(testULPIN, { from: registrar });
      
      const parcel = await landRegistry.parcels(testULPIN);
      assert.equal(parcel.isActive, false);
    });

    it("should not allow non-registrar to deactivate", async () => {
      await assertRevert(
        landRegistry.deactivateParcel(testULPIN, { from: accounts[1] }),
        "Only registrar can perform this action"
      );
    });
  });
});

// Helper function for testing reverts
async function assertRevert(promise, expectedError) {
  try {
    await promise;
    assert.fail("Expected revert not received");
  } catch (error) {
    const revertFound = error.message.search("revert") >= 0 ||
                        error.message.search("Expected revert not received") >= 0;
    assert(revertFound, `Expected "revert", got ${error} instead`);
    
    if (expectedError) {
      assert(
        error.message.includes(expectedError),
        `Expected error containing "${expectedError}", got "${error.message}" instead`
      );
    }
  }
}


