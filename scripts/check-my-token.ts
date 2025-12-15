import { network } from "hardhat";

//Use the hardhat 3 pattern to connect and get ethers
const { ethers } = await network.connect({ network: "localhost" });

async function main() {
  //The account that deployed MyToken
  const [deployer] = await ethers.getSigners();

  //Your deployed MyToken address
  const myTokenAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  //Attach to the deployed contract
  const myToken = await ethers.getContractAt("MyToken", myTokenAddress, deployer);

  //Read totalSupply and deployer's balance
  const totalSupply = await myToken.totalSupply();
  const deployerBalance = await myToken.balanceOf(deployer.address);

  console.log("MyToken address:   ", myTokenAddress);
  console.log("Deployer address:  ", deployer.address);
  console.log("Total supply:      ", ethers.formatUnits(totalSupply, 18), "MTK");
  console.log("Deployer balance:  ", ethers.formatUnits(deployerBalance, 18), "MTK");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});