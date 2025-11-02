const LandRegistry = artifacts.require("LandRegistry");

module.exports = function(deployer, network, accounts) {
  // Deploy from the second account (index 1) which matches our backend account
  // 0xbCe2499d32a031C1DE373F24E4c413f80120ADf1
  deployer.deploy(LandRegistry, { from: accounts[1] });
};


