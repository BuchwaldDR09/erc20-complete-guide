// scripts/mint-my-token.ts

import { network } from "hardhat";

// Hardhat 3: connect to localhost and get ethers
const { ethers } = await network.connect({ network: "localhost" });

async function main() {
  // Use the first signer as the owner (deployer)
  const [deployer] = await ethers.getSigners();

  // Your deployed token address
  const myTokenAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  // Attach to the deployed MyToken contract as the owner
  const myToken = await ethers.getContractAt("MyToken", myTokenAddress, deployer);

  console.log("Minting from owner:", deployer.address);

  // Amount: 1000 MTK, with 18 decimals
  const amount = ethers.parseUnits("1000", 18);

  const tx = await myToken.mint(deployer.address, amount);
  console.log("Mint tx hash:", tx.hash);

  await tx.wait();
  console.log("Mint complete.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
