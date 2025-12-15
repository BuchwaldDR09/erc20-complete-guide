// frontend/src/tokenConfig.js
/**
 * tokenConfig.js
 * --------------
 * Central configuration for our ERC-20 token in the frontend.
 *
 * Why this file exists:
 * - Keeps contract address + ABI in ONE place
 * - Makes it easy to swap deployments (new address) or networks
 * - Prevents hardcoding values across multiple components
 *
 * "Minimal ABI" note:
 * - ABI = the contract's "interface" (function signatures)
 * - Minimal ABI = only the functions our UI actually calls
 *   (balanceOf, totalSupply, decimals, symbol)
 */

export const TOKEN_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

/**
 * Minimal ABI:
 * Each object describes one callable function:
 * - name: function name
 * - inputs: parameter types
 * - outputs: return types
 * - stateMutability: view/pure vs nonpayable/payable
 */
export const TOKEN_ABI = [
  // name() -> string (used for display in UI)
  {
    inputs: [],
    name: "name",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  // totalSupply() -> uint256 (raw integer, must be formatted using decimals)
  {
    inputs: [],
    name: "totalSupply",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },

  // balanceOf(address) -> uint256
  {
    inputs: [{ internalType: "address", name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },

  // decimals() -> uint8 (used for formatting raw token amounts)
  {
    inputs: [],
    name: "decimals",
    outputs: [{ internalType: "uint8", name: "", type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },

  // symbol() -> string (used for display in UI)
  {
    inputs: [],
    name: "symbol",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },

  // transfer(address to, uint256 amount) -> bool
  {
    inputs: [
      { internalType: "address", name: "to", type: "address" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "transfer",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },

  //approve(address spender, uint256 amount) -> bool
  {
    inputs: [
      { internalType: "address", name: "spender", type: "address" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },

  // allowance(address owner, address spender) -> uint256
  // WHY:
  // - This tells us how many tokens "spender" is allowed to spend from "owner"
  // - DeFi pattern:
  //   1) owner calls approve(spender, amount)
  //   2) later spender can call transferFrom(owner, ...)
  {
    inputs: [
      { internalType: "address", name: "owner", type: "address" },
      { internalType: "address", name: "spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },

];
