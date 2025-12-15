// scripts/deploy-my-token.ts

import { network } from "hardhat";

// Hardhat 3 pattern: connect to the network to get ethers
const { ethers } = await network.connect({ network: "localhost" });

async function main() {
  // Get the first signer (deployer)
  const [deployer] = await ethers.getSigners();

  console.log("Deploying MyToken with account:", deployer.address);

  // Get the contract factory for MyToken, bound to this signer
  const MyToken = await ethers.getContractFactory("MyToken", deployer);

  // Deploy the token with a name and symbol
  const myToken = await MyToken.deploy("My Token", "MTK");

  // Wait for deployment to be mined
  await myToken.waitForDeployment();

  const address = await myToken.getAddress();
  console.log("MyToken deployed to:", address);
}

// Standard pattern to run the script
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
