// scripts/transfer-my-token.ts

import { network } from "hardhat";

const { ethers } = await network.connect({ network: "localhost" });

async function main() {
  const [deployer, recipient] = await ethers.getSigners();

  const myTokenAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  const myToken = await ethers.getContractAt("MyToken", myTokenAddress, deployer);

  console.log("Deployer:", deployer.address);
  console.log("Recipient:", recipient.address);

  // 100 MTK
  const amount = ethers.parseUnits("100", 18);

  console.log("Transferring 100 MTK...");
  const tx = await myToken.transfer(recipient.address, amount);
  console.log("Tx hash:", tx.hash);

  await tx.wait();
  console.log("Transfer complete.");

  const deployerBal = await myToken.balanceOf(deployer.address);
  const recipientBal = await myToken.balanceOf(recipient.address);

  console.log("Deployer balance:", ethers.formatUnits(deployerBal, 18), "MTK");
  console.log("Recipient balance:", ethers.formatUnits(recipientBal, 18), "MTK");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
