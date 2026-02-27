// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title PolyUToken
 * @dev ERC20 token for the PolyU DEX project
 */
contract PolyUToken is ERC20, Ownable {
    // Token details
    uint8 private constant _decimals = 18;
    uint256 private constant _initialSupply = 1000000 * 10**18; // 1 million tokens

    /**
     * @dev Constructor that mints initial token supply to the contract deployer
     */
    constructor() ERC20("PolyU Token", "POLYU") Ownable(msg.sender) {
        _mint(msg.sender, _initialSupply);
    }

    /**
     * @dev Returns the number of decimals used for token representation
     */
    function decimals() public view virtual override returns (uint8) {
        return _decimals;
    }

    /**
     * @dev Allows the owner to mint additional tokens
     * @param to The address that will receive the minted tokens
     * @param amount The amount of tokens to mint
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
} 