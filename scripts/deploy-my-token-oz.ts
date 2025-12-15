import { network } from "hardhat";

// Hardhat 3 pattern: connect to a network and get ethers from there
const { ethers } = await network.connect({ network: "localhost" });

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying MyTokenOZ with account: ", deployer.address);

  //Get the contract factory for MuTokenOZ
  const MyTokenOZ = await ethers.getContractFactory("MyTokenOZ");

  //Deploy with no constructor agruments (name/symbol are baked into the contract)
  const myTokenOZ = await MyTokenOZ.deploy();

  const address = await myTokenOZ.getAddress();
  console.log("MyTokenOZ deployed to: ", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});