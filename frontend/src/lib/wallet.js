// frontend/src/lib/wallet.js
/**
 * wallet.js
 * ----------
 * Responsible ONLY for:
 * - Detecting MetaMask
 * - Creating an ethers Provider (read access)
 * - Creating an ethers Signer (write access)
 *
 * This keeps App.jsx clean and UI-focused.
 */

import { BrowserProvider } from "ethers";

export async function getProviderAndSigner() {
  if (!window.ethereum) {
    throw new Error("MetaMask not detected. Please install the MetaMask extension.");
  }

  // BrowserProvider is the Ethers v6 wrapper around window.ethereum
  const provider = new BrowserProvider(window.ethereum);

  // Request accounts (MetaMask will prompt if not already connected)
  await provider.send("eth_requestAccounts", []);

  // Signer is the connected wallet account used to sign transactions
  const signer = await provider.getSigner();

  return { provider, signer };
}

/**
 * getConnectedAddress()
 * --------------------
 * Returns the currently connected wallet address from MetaMask.
 *
 * WHY THIS EXISTS:
 * - Many UI actions need to know "who is the user?"
 * - Balance reads, allowance reads, ownership checks all depend on this
 * - We do NOT want UI components touching ethers directly
 *
 * This function centralizes:
 * - How we ask MetaMask for the active account
 * - How we normalize the returned value
 *
 * Returns:
 * - A string Ethereum address (e.g. "0xabc...")
 */
export async function getConnectedAddress() {
  // Reuse our existing wallet helper
  const { provider } = await getProviderAndSigner();

  /**
   * provider.listAccounts()
   * -----------------------
   * In ethers v6 (BrowserProvider):
   * - This returns an array of JsonRpcSigner objects
   * - Each signer represents a connected MetaMask account
   *
   * Example return shape:
   * [
   *   JsonRpcSigner { address: "0x123..." }
   * ]
   */
  const accounts = await provider.listAccounts();

  // Safety check: no wallet connected
  if (!accounts || accounts.length === 0) {
    throw new Error("No connected wallet found. Please connect MetaMask.");
  }

  /**
   * Normalize the address:
   * - Some providers return signer objects
   * - Some return raw address strings
   *
   * We support both to keep this helper robust.
   */
  const account = accounts[0];
  return account.address ? account.address : account;
}

