//SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title MyToken (hand-written ERC-20)
 * @dev Minimal ERC-20 implementation written from scratch for learning.
 *
 * Features:
 *  - name, symbol, decimals
 *  - totalSupply tracking
 *  - balances mapping
 *  - allowances mapping
 *  - transfer, approve, transferFrom
 *  - owner-only mint
 *  - burn (user can burn their own tokens)
 */
contract MyToken {
    // -----------------------------------------------------------------------
    // ERC-20 public metadata
    // -----------------------------------------------------------------------

  string public name;
  string public symbol;
  uint8 public decimals = 18;

  // Total supply of tokens in existence
  uint256 public totalSupply;

    // -----------------------------------------------------------------------
    // ERC-20 core storage
    // -----------------------------------------------------------------------

  //Balances for each address
  mapping(address => uint256) public balanceOf;

  //Allowances: owner => (spender => amount)
  mapping(address => mapping(address => uint)) public allowance;

  //Simple owner for minting control
  address public owner;

    // -----------------------------------------------------------------------
    // Events (standard ERC-20)
    // -----------------------------------------------------------------------

  event Transfer(address indexed from, address indexed to, uint256 value);
  event Approval(address indexed owner, address indexed spender, uint256 value);

    // -----------------------------------------------------------------------
    // Constructor
    // -----------------------------------------------------------------------
  
  constructor(string memory _name, string memory _symbol){
    name = _name;
    symbol = _symbol;
    owner = msg.sender;
  }

    // -----------------------------------------------------------------------
    // Modifiers
    // -----------------------------------------------------------------------

  modifier onlyOwner(){
    require(msg.sender == owner, "Not Owner");
    _;
  }

    // -----------------------------------------------------------------------
    // Internal helpers
    // -----------------------------------------------------------------------
  
  function _transfer(address from, address to, uint256 value) internal {
    require(to != address(0), "Transfer to zero address");
    require(balanceOf[from] >= value, "Insufficient balance");

    // update balances
    balanceOf[from] -= value;
    balanceOf[to] += value;

    emit Transfer(from, to, value);
  }

  function _approve(address owner_, address spender, uint256 value) internal {
    require(spender != address(0), "Approve to zero address");

    allowance[owner_][spender] = value;
    emit Approval(owner, spender, value);
  }

    // -----------------------------------------------------------------------
    // ERC-20 interface functions
    // -----------------------------------------------------------------------

    /**
     * @dev Transfer tokens from msg.sender to `to`.
     */

  function transfer(address to, uint256 value) external returns (bool) {
    _transfer(msg.sender, to, value);
    return true;
  }

    /**
     * @dev Approve `spender` to spend `value` tokens on behalf of msg.sender.
     */

  function approve(address spender, uint256 value) external returns (bool) {
    _approve(msg.sender, spender, value);
    return true;
  }

    /**
     * @dev Transfer tokens from `from` to `to`, using an allowance.
     */
  
  function transferFrom(address from, address to, uint256 value) external returns (bool) {
    uint256 currentAllowance = allowance[from][msg.sender];
    require(currentAllowance >= value, "Allowance exceeded");

    // Decrease allowance, then transfer
    allowance[from][msg.sender] = currentAllowance - value;
    _transfer(from, to, value);

    return true;
  }

    // -----------------------------------------------------------------------
    // Mint & burn
    // -----------------------------------------------------------------------

    /**
     * @dev Mint new tokens to a specified address. Only the owner can call this.
     */

  function mint(address to, uint256 value) external onlyOwner {
    require(to != address(0), "Mint to zero address");

    totalSupply += value;
    balanceOf[to] += value;

    emit Transfer(address(0), to, value);
  }

    /**
     * @dev Burn tokens from the caller's balance.
     */
  
  function burn(uint256 value) external {
    require(balanceOf[msg.sender] >= value, "Insufficient balance to burn");

    balanceOf[msg.sender] -= value;
    totalSupply -= value;

    emit Transfer(msg.sender, address(0), value);
  }
}