// frontend/src/lib/token.js
/**
 * token.js
 * --------
 * Read Layer (RL) / Data Retrieval (DR) for MyTokenOZ.
 *
 * Responsibilities:
 * - Create a read-only contract instance (provider)
 * - Read token metadata (name, symbol, decimals)
 * - Read formatted values for UI (balance, totalSupply, allowance)
 *
 * Non-responsibilities (on purpose):
 * - NO state-changing actions (transfer/approve/mint)
 *   Those live in tokenWrite.js (Write Layer).
 * - NO UI logic here (no React, no JSX)
 *
 * Why we keep this separate:
 * - Read calls are safe and do NOT require MetaMask confirmation
 * - Read calls cost no gas
 * - Keeps the app architecture "real-world DeFi style"
 */

import { Contract, formatUnits } from "ethers";
import { TOKEN_ADDRESS, TOKEN_ABI } from "../tokenConfig";
import { getProviderAndSigner } from "./wallet";

/**
 * getTokenRead()
 * --------------
 * Returns a contract instance connected to a PROVIDER (read-only).
 *
 * WHY provider-only?
 * - View functions do not require a signature
 * - Calls are free (no gas)
 * - Avoids MetaMask popups for reads
 */
export async function getTokenRead() {
  const { provider } = await getProviderAndSigner();
  return new Contract(TOKEN_ADDRESS, TOKEN_ABI, provider);
}

/**
 * getTokenMeta()
 * --------------
 * Reads metadata from the token contract:
 * - name()     -> string
 * - symbol()   -> string
 * - decimals() -> uint8
 *
 * WHY we need decimals:
 * - ERC-20 stores balances as raw integers (smallest units)
 * - decimals tells us how to format raw values into human-readable values
 *
 * PERFORMANCE NOTE:
 * - We run calls in parallel with Promise.all() to reduce latency.
 */
export async function getTokenMeta() {
  const token = await getTokenRead();

  const [name, symbol, decimals] = await Promise.all([
    token.name(),     // requires name() to exist in TOKEN_ABI
    token.symbol(),
    token.decimals(),
  ]);

  return {
    name,
    symbol,
    decimals: Number(decimals),
  };
}

/**
 * getTotalSupplyFormatted()
 * -------------------------
 * Reads totalSupply() and formats it using token decimals.
 *
 * Returns:
 * - string, e.g. "1000.0"
 */
export async function getTotalSupplyFormatted() {
  const token = await getTokenRead();
  const { decimals } = await getTokenMeta();

  // raw is a bigint in ethers v6
  const raw = await token.totalSupply();

  // Convert raw integer -> display string using decimals
  return formatUnits(raw, decimals);
}

/**
 * getBalanceFormatted(address)
 * ----------------------------
 * Reads balanceOf(address) and formats it using token decimals.
 *
 * Parameters:
 * - address: wallet address to read balance for
 *
 * Returns:
 * - string, e.g. "250.0"
 *
 * IMPORTANT:
 * - This function REQUIRES an address.
 * - App.jsx should pass the connected wallet address (ownerAddress).
 */
export async function getBalanceFormatted(address) {
  if (!address) throw new Error("Address is required to read balance.");

  const token = await getTokenRead();
  const { decimals } = await getTokenMeta();

  const raw = await token.balanceOf(address);
  return formatUnits(raw, decimals);
}

/**
 * getAllowanceFormatted(owner, spender)
 * ------------------------------------
 * Reads allowance(owner, spender) and formats it using token decimals.
 *
 * Parameters:
 * - owner: the wallet that owns the tokens
 * - spender: the address approved to spend tokens
 *
 * Returns:
 * - string, e.g. "50.0"
 *
 * WHY this matters:
 * - This is the standard DeFi approval model:
 *   1) owner approves spender for X tokens
 *   2) spender can later call transferFrom(owner, ...) up to X
 */
export async function getAllowanceFormatted(owner, spender) {
  if (!owner) throw new Error("Owner address is required to read allowance.");
  if (!spender) throw new Error("Spender address is required to read allowance.");

  const token = await getTokenRead();
  const { decimals } = await getTokenMeta();

  const raw = await token.allowance(owner, spender);
  return formatUnits(raw, decimals);
}
