// scripts/check-my-token-oz.ts
import { network } from "hardhat";

const { ethers } = await network.connect({ network: "localhost" });


async function main() {
  const [owner] = await ethers.getSigners();

  const TOKEN_ADDRESS = "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9"; // update if redeployed
  const MyTokenOZ = await ethers.getContractAt("MyTokenOZ", TOKEN_ADDRESS);

  const totalSupply = await MyTokenOZ.totalSupply();
  const ownerBal = await MyTokenOZ.balanceOf(owner.address);

  console.log("MyTokenOZ address:   ", TOKEN_ADDRESS);
  console.log("Owner address:       ", owner.address);

  console.log(
    "Total supply:        ",
    ethers.formatUnits(totalSupply, 18),
    "MTK"
  );

  console.log(
    "Owner balance:       ",
    ethers.formatUnits(ownerBal, 18),
    "MTK"
  );
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
