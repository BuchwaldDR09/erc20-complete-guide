// frontend/src/lib/tokenWrite.js
/**
 * tokenWrite.js
 * -------------
 * Write Layer (transactions) for MyTokenOZ.
 *
 * Responsibilities:
 * - Create a write-enabled contract instance (signer)
 * - Send state-changing transactions:
 *    - transfer
 *    - approve
 *
 * Non-responsibilities:
 * - NO UI logic here
 * - NO formatting for display (keep that in token.js)
 *
 * Why separate file?
 * - Write actions are riskier and require MetaMask confirmations
 * - Keeps read-only code safe and clean
 */

import { Contract, parseUnits } from "ethers";
import { TOKEN_ADDRESS, TOKEN_ABI } from "../tokenConfig";
import { getProviderAndSigner } from "./wallet";

/**
 * getTokenWrite()
 * ---------------
 * Returns a contract instance connected to a SIGNER.
 * This is required for any transaction that changes state.
 */

export async function getTokenWrite() {
  const { signer } = await getProviderAndSigner();
  return new Contract(TOKEN_ADDRESS, TOKEN_ABI, signer);
}

/**
 * transferTokens(to, amountHuman)
 * -------------------------------
 * Sends ERC-20 tokens from the connected wallet to "to".
 *
 * Parameters:
 * - to: recipient address
 * - amountHuman: human string, e.g. "25.5"
 *
 * Note:
 * - ERC-20 expects amounts in smallest units (raw integer)
 * - We convert using decimals so users can type normal values
 */

export async function transferTokens(to, amountHuman) {
  if (!to) throw new Error("Recipient address (to) is required.");
  if (!amountHuman) throw new Error("Amount is required.");

  const token = await getTokenWrite();

  //Read decimals from the contract so we convert correctly
  const decimals = Number(await token.decimals());

  //Convert "25.5" -> raw integer using token decimals
  const amountRaw = parseUnits(amountHuman, decimals);

  //Send transaction (MetaMask popup will appear)
  const tx = await token.transfer(to, amountRaw);

  //wait for it to be mined
  await tx.wait();

  return tx.hash;

}

/**
 * approveSpender(spender, amountHuman)
 * -----------------------------------
 * Approves "spender" to spend up to amountHuman tokens
 * from the connected wallet.
 *
 * This is how swaps and DeFi protocols work:
 * - you approve the contract to spend your tokens
 * - then the contract can transferFrom() within that limit
 */

export async function approveSpender(spender, amountHuman) {
  if (!spender) throw new Error("Spender address (to) is required.");
  if (!amountHuman) throw new Error("Amount is required.");

  const token = await getTokenWrite();

  const decimals = Number(await token.decimals());
  const amountRaw = parseUnits(amountHuman, decimals);

  const tx = await token.approve(spender, amountRaw);
  await tx.wait();

  return tx.hash;
}