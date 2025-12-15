// scripts/mint-my-token-oz.ts
import { network } from "hardhat";

const { ethers } = await network.connect({ network: "localhost" });


async function main() {
  const [owner] = await ethers.getSigners();

  const TOKEN_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // update if redeployed
  const MyTokenOZ = await ethers.getContractAt("MyTokenOZ", TOKEN_ADDRESS);

  console.log("Minting from owner:", owner.address);

  // Mint 1000 tokens (real-world 18 decimals)
  const amount = ethers.parseUnits("1000", 18);

  const tx = await MyTokenOZ.mint(owner.address, amount);
  console.log("Mint tx hash:", tx.hash);

  await tx.wait();
  console.log("Mint complete.");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
