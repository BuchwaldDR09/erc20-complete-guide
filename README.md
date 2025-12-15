This project implements a full local ERC-20 dApp using Hardhat, OpenZeppelin, and a React (Vite) frontend.

Key goals of this project:
- Learn real-world ERC-20 architecture (not tutorial shortcuts)
- Separate read-only blockchain access from write/transaction logic
- Keep ethers and ABI usage out of the UI layer
- Understand the full ERC-20 lifecycle: deploy → mint → read → transfer → approve → allowance

Backend (Hardhat):
- OpenZeppelin-based ERC-20 token (MyTokenOZ)
- Local Hardhat network (chainId 31337)
- Explicit minting via script (mint-my-token-oz.ts)
- Verification scripts to confirm totalSupply and balances
- Clean deploy + mint flow matching production patterns

Frontend (React + Vite):
- Minimal ABI stored centrally in tokenConfig.js
- Read layer (lib/token.js) for:
  - token metadata (name, symbol, decimals)
  - formatted balance and total supply
  - formatted allowance(owner, spender)
- Write layer (lib/tokenWrite.js) for:
  - transfer
  - approve
- UI orchestration in App.jsx with:
  - connected wallet detection
  - balance and supply display
  - token transfer UI
  - approve + allowance UI
  - derived UI logic (hide approve when allowance is sufficient)

This project intentionally mirrors real DeFi-style structure:
- Provider-based reads
- Signer-based writes
- Minimal ABI usage
- Explicit minting (no hidden supply)
- Clear separation of responsibilities

Result:
- Fully working ERC-20 dashboard
- Tokens mint, transfer, approve, and display correctly
- MetaMask integration validated across multiple accounts
- Solid foundation for future projects (games, rewards, XP systems)

This commit serves as a reference checkpoint before starting the next project from scratch for repetition and mastery.
