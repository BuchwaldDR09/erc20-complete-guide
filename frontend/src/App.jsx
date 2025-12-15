// frontend/src/App.jsx

/**
 * App.jsx
 * -------
 * Main UI orchestrator for the ERC-20 dApp.
 *
 * Responsibilities:
 * - Load READ-only token data (name, symbol, decimals, balance, totalSupply)
 * - Display token data in the UI
 * - Collect user input for:
 *   - transfer (send tokens)
 *   - approve (grant allowance)
 *   - allowance read (approval status)
 * - Call read/write helper functions (NO ethers here)
 *
 * Non-responsibilities:
 * - NO ethers usage
 * - NO ABI knowledge
 * - NO contract wiring
 */

import { useEffect, useState } from "react";

// -----------------------------
// READ LAYER IMPORTS (provider-based)
// -----------------------------
import {
  getTokenMeta,
  getBalanceFormatted,
  getTotalSupplyFormatted,
  getAllowanceFormatted,
} from "./lib/token";

// -----------------------------
// WRITE LAYER IMPORTS (signer-based)
// -----------------------------
import { transferTokens, approveSpender } from "./lib/tokenWrite";

// -----------------------------
// WALLET HELPER
// -----------------------------
import { getConnectedAddress } from "./lib/wallet";

export default function App() {
  // =====================================================
  // READ-ONLY STATE (DISPLAY DATA)
  // =====================================================

  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [decimals, setDecimals] = useState(0);

  const [balance, setBalance] = useState("0");
  const [totalSupply, setTotalSupply] = useState("0");

  // =====================================================
  // WALLET / OWNER STATE
  // =====================================================

  const [ownerAddress, setOwnerAddress] = useState("");

  // =====================================================
  // TRANSFER FORM STATE
  // =====================================================

  const [toAddress, setToAddress] = useState("");
  const [transferAmount, setTransferAmount] = useState("");

  const [txHash, setTxHash] = useState("");
  const [txError, setTxError] = useState("");

  // =====================================================
  // APPROVE + ALLOWANCE STATE
  // =====================================================

  const [spenderAddress, setSpenderAddress] = useState("");
  const [approveAmount, setApproveAmount] = useState("");
  const [allowance, setAllowance] = useState("0");

  const [approveTxHash, setApproveTxHash] = useState("");
  const [approveError, setApproveError] = useState("");

  // =====================================================
  // DERIVED UI STATE (NO BLOCKCHAIN CALLS)
  // =====================================================

  const allowanceNum = parseFloat(allowance || "0");
  const approveNum = parseFloat(approveAmount || "0");

  const hasEnoughAllowance =
    approveAmount.trim() !== "" &&
    !Number.isNaN(allowanceNum) &&
    !Number.isNaN(approveNum) &&
    allowanceNum >= approveNum;

  // =====================================================
  // READ LAYER LOADER
  // =====================================================

  /**
 * loadTokenData(owner)
 * --------------------
 * Loads read-only dashboard data from the blockchain.
 *
 * Why this version:
 * - If ONE call fails (ex: balanceOf), we still want the others (ex: totalSupply)
 * - This prevents "metadata shows, but balance/supply disappear" situations
 */
  async function loadTokenData(owner) {
    if (!owner) return;

    // 1) Metadata (if this fails, nothing else makes sense)
    const meta = await getTokenMeta();
    setName(meta.name);
    setSymbol(meta.symbol);
    setDecimals(meta.decimals);

    // 2) Balance + Total Supply (independent reads)
    //    We do them separately so one failure doesn't block the other.
    try {
      const bal = await getBalanceFormatted(owner);
      setBalance(bal);
    } catch (err) {
      console.error("Balance read failed:", err);
      setBalance("0"); // safe fallback for UI
    }

    try {
      const supply = await getTotalSupplyFormatted();
      setTotalSupply(supply);
    } catch (err) {
      console.error("Total supply read failed:", err);
      setTotalSupply("0"); // safe fallback for UI
    }
  }

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    async function init() {
      try {
        const addr = await getConnectedAddress();
        setOwnerAddress(addr);
        await loadTokenData(addr);
      } catch (err) {
        console.error(err);
      }
    }

    init();
  }, []);

  // =====================================================
  // AUTO-REFRESH ALLOWANCE WHEN OWNER OR SPENDER CHANGES
  // =====================================================

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    async function syncAllowance() {
      try {
        if (!ownerAddress) return;

        if (!spenderAddress) {
          setAllowance("0");
          setApproveError("");
          return;
        }

        const value = await getAllowanceFormatted(ownerAddress, spenderAddress);
        setAllowance(value);
        setApproveError("");
      } catch (err) {
        console.error(err);
        setApproveError(err?.message || "Allowance read failed");
      }
    }

    syncAllowance();
  }, [ownerAddress, spenderAddress]);

  // =====================================================
  // WRITE: TRANSFER TOKENS
  // =====================================================

  async function handleTransfer() {
    try {
      setTxError("");
      setTxHash("");

      const hash = await transferTokens(toAddress, transferAmount);
      setTxHash(hash);

      if (ownerAddress) {
        const newBalance = await getBalanceFormatted(ownerAddress);
        setBalance(newBalance);
      }
    } catch (err) {
      console.error(err);
      setTxError(err?.message || "Transfer failed");
    }
  }

  // =====================================================
  // WRITE: APPROVE SPENDER
  // =====================================================

  async function handleApprove() {
    try {
      setApproveError("");
      setApproveTxHash("");

      if (!spenderAddress) throw new Error("Spender address is required.");
      if (!approveAmount) throw new Error("Approve amount is required.");

      const hash = await approveSpender(spenderAddress, approveAmount);
      setApproveTxHash(hash);

      // ✅ NEW: immediately refresh allowance after approve
      if (ownerAddress && spenderAddress) {
        const value = await getAllowanceFormatted(ownerAddress, spenderAddress);
        setAllowance(value);
      }
    } catch (err) {
      console.error(err);
      setApproveError(err?.message || "Approve failed");
    }
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <h1>ERC-20 Token Dashboard</h1>

      {/* ================= TOKEN INFO ================= */}
      <div style={{ padding: 16, border: "1px solid #ccc", borderRadius: 8, marginBottom: 20 }}>
        <h2>Token Info</h2>

        <p><strong>Name:</strong> {name || "—"}</p>
        <p><strong>Symbol:</strong> {symbol || "—"}</p>
        <p><strong>Decimals:</strong> {decimals}</p>
        <p><strong>Connected Wallet:</strong> <code>{ownerAddress || "Not connected"}</code></p>
        <p><strong>Your Balance:</strong> {balance} {symbol}</p>
        <p><strong>Total Supply:</strong> {totalSupply} {symbol}</p>
      </div>

      {/* ================= TRANSFER ================= */}
      <div style={{ padding: 16, border: "1px solid #ccc", borderRadius: 8, marginBottom: 20 }}>
        <h2>Transfer Tokens</h2>

        <input
          type="text"
          placeholder="Recipient address (0x...)"
          value={toAddress}
          onChange={(e) => setToAddress(e.target.value)}
          style={{ width: "100%", padding: 8, marginBottom: 8 }}
        />

        <input
          type="text"
          placeholder={`Amount (${symbol || "tokens"})`}
          value={transferAmount}
          onChange={(e) => setTransferAmount(e.target.value)}
          style={{ width: "100%", padding: 8, marginBottom: 8 }}
        />

        <button onClick={handleTransfer}>Send Tokens</button>

        {txHash && <p>✅ Transfer confirmed<br /><code>{txHash}</code></p>}
        {txError && <p style={{ color: "red" }}>❌ {txError}</p>}
      </div>

      {/* ================= APPROVE + ALLOWANCE ================= */}
      <div style={{ padding: 16, border: "1px solid #ccc", borderRadius: 8 }}>
        <h2>Approve + Allowance</h2>

        <input
          type="text"
          placeholder="Spender address (0x...)"
          value={spenderAddress}
          onChange={(e) => setSpenderAddress(e.target.value)}
          style={{ width: "100%", padding: 8, marginBottom: 8 }}
        />

        <input
          type="text"
          placeholder={`Approve amount (${symbol || "tokens"})`}
          value={approveAmount}
          onChange={(e) => setApproveAmount(e.target.value)}
          style={{ width: "100%", padding: 8, marginBottom: 8 }}
        />

        {hasEnoughAllowance ? (
          <p style={{ marginTop: 8, color: "green" }}>
            ✅ Allowance is sufficient (no approval needed)
          </p>
        ) : (
          <button onClick={handleApprove}>Approve</button>
        )}

        <p style={{ marginTop: 10 }}>
          <strong>Allowance:</strong> {allowance} {symbol}
        </p>

        {approveTxHash && <p>✅ Approve confirmed<br /><code>{approveTxHash}</code></p>}
        {approveError && <p style={{ color: "red" }}>❌ {approveError}</p>}
      </div>
    </div>
  );
}
