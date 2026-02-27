// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/math/Math.sol";
import "../interfaces/IDex.sol";

/**
 * @title DEX
 * @dev Implements a simple DEX for swapping between ETH and PolyUToken
 */
contract DEX is ERC20, IDex {
    using SafeERC20 for IERC20;

    // State variables
    IERC20 public immutable token; // PolyUToken
    
    // Constants
    uint256 private constant MINIMUM_LIQUIDITY = 10**3;
    uint256 private constant FEE_NUMERATOR = 3;
    uint256 private constant FEE_DENOMINATOR = 1000;

    /**
     * @dev Constructor initializes the DEX with the PolyUToken address
     * @param _token Address of the PolyUToken
     */
    constructor(address _token) ERC20("PolyU Liquidity Provider", "POLYU-LP") {
        require(_token != address(0), "Invalid token address");
        token = IERC20(_token);
    }

    /**
     * @dev Get current reserves of token and ETH
     * @return reserveToken Reserve of PolyUToken
     * @return reserveETH Reserve of ETH
     */
    function getReserves() public view override returns (uint256 reserveToken, uint256 reserveETH) {
        reserveToken = token.balanceOf(address(this));
        reserveETH = address(this).balance;
    }

    /**
     * @dev Calculate token amount based on ETH amount using constant product formula
     * @param ethAmount Amount of ETH
     * @return tokenAmount Amount of tokens to receive
     */
    function getTokenAmount(uint256 ethAmount) public view override returns (uint256) {
        if (ethAmount == 0) return 0;
        (uint256 reserveToken, uint256 reserveETH) = getReserves();
        if (reserveToken == 0 || reserveETH == 0) return 0;
        
        // Apply fee
        uint256 ethAmountWithFee = ethAmount * (1000 - FEE_NUMERATOR);
        
        // Calculate based on constant product formula: x * y = k
        return (reserveToken * ethAmountWithFee) / (reserveETH * 1000);
    }

    /**
     * @dev Calculate ETH amount based on token amount using constant product formula
     * @param tokenAmount Amount of tokens
     * @return ethAmount Amount of ETH to receive
     */
    function getETHAmount(uint256 tokenAmount) public view override returns (uint256) {
        if (tokenAmount == 0) return 0;
        (uint256 reserveToken, uint256 reserveETH) = getReserves();
        if (reserveToken == 0 || reserveETH == 0) return 0;
        
        // Apply fee
        uint256 tokenAmountWithFee = tokenAmount * (1000 - FEE_NUMERATOR);
        
        // Calculate based on constant product formula: x * y = k
        return (reserveETH * tokenAmountWithFee) / (reserveToken * 1000);
    }

    /**
     * @dev Add liquidity to the pool
     * @param tokenAmount Amount of tokens to add
     * @return liquidity Amount of LP tokens minted
     */
    function addLiquidity(uint256 tokenAmount) external payable override returns (uint256 liquidity) {
        (uint256 reserveToken, uint256 reserveETH) = getReserves();
        
        // Transfer tokens to contract
        token.safeTransferFrom(msg.sender, address(this), tokenAmount);
        
        // Calculate liquidity
        if (totalSupply() == 0) {
            // First time adding liquidity
            liquidity = Math.sqrt(tokenAmount * msg.value) - MINIMUM_LIQUIDITY;
            // Lock minimum liquidity to address(1) instead of address(0) to avoid zero-address issues
            _mint(address(1), MINIMUM_LIQUIDITY); 
        } else {
            // Subsequent liquidity additions
            liquidity = Math.min(
                (tokenAmount * totalSupply()) / reserveToken,
                (msg.value * totalSupply()) / reserveETH
            );
        }
        
        require(liquidity > 0, "Insufficient liquidity minted");
        _mint(msg.sender, liquidity);
        
        emit LiquidityAdded(msg.sender, tokenAmount, msg.value, liquidity);
    }

    /**
     * @dev Remove liquidity from the pool
     * @param liquidity Amount of LP tokens to burn
     * @return amountToken Amount of tokens returned
     * @return amountETH Amount of ETH returned
     */
    function removeLiquidity(uint256 liquidity) external override returns (uint256 amountToken, uint256 amountETH) {
        require(liquidity > 0, "Invalid liquidity amount");
        
        (uint256 reserveToken, uint256 reserveETH) = getReserves();
        
        // Calculate token and ETH amounts
        amountToken = (liquidity * reserveToken) / totalSupply();
        amountETH = (liquidity * reserveETH) / totalSupply();
        
        require(amountToken > 0 && amountETH > 0, "Insufficient liquidity burned");
        
        // Burn LP tokens
        _burn(msg.sender, liquidity);
        
        // Transfer assets to user
        token.safeTransfer(msg.sender, amountToken);
        (bool success, ) = msg.sender.call{value: amountETH}("");
        require(success, "ETH transfer failed");
        
        emit LiquidityRemoved(msg.sender, amountToken, amountETH, liquidity);
    }

    /**
     * @dev Swap ETH for tokens
     * @param minTokenOut Minimum amount of tokens to receive
     * @return tokenAmount Amount of tokens received
     */
    function swapETHForToken(uint256 minTokenOut) external payable override returns (uint256 tokenAmount) {
        require(msg.value > 0, "Insufficient ETH amount");
        
        (uint256 reserveToken, uint256 reserveETH) = getReserves();
        require(reserveToken > 0 && reserveETH > 0, "Insufficient liquidity");
        
        // Calculate token amount
        uint256 ethAmountWithFee = msg.value * (1000 - FEE_NUMERATOR);
        tokenAmount = (reserveToken * ethAmountWithFee) / (reserveETH * 1000 + ethAmountWithFee);
        
        require(tokenAmount >= minTokenOut, "Slippage too high");
        
        // Transfer tokens to user
        token.safeTransfer(msg.sender, tokenAmount);
        
        emit TokenSwap(msg.sender, address(0), address(token), msg.value, tokenAmount);
    }

    /**
     * @dev Swap tokens for ETH
     * @param tokenAmount Amount of tokens to swap
     * @param minEthOut Minimum amount of ETH to receive
     * @return ethAmount Amount of ETH received
     */
    function swapTokenForETH(uint256 tokenAmount, uint256 minEthOut) external override returns (uint256 ethAmount) {
        require(tokenAmount > 0, "Insufficient token amount");
        
        (uint256 reserveToken, uint256 reserveETH) = getReserves();
        require(reserveToken > 0 && reserveETH > 0, "Insufficient liquidity");
        
        // Calculate ETH amount
        uint256 tokenAmountWithFee = tokenAmount * (1000 - FEE_NUMERATOR);
        ethAmount = (reserveETH * tokenAmountWithFee) / (reserveToken * 1000 + tokenAmountWithFee);
        
        require(ethAmount >= minEthOut, "Slippage too high");
        
        // Transfer tokens from user to contract
        token.safeTransferFrom(msg.sender, address(this), tokenAmount);
        
        // Transfer ETH to user
        (bool success, ) = msg.sender.call{value: ethAmount}("");
        require(success, "ETH transfer failed");
        
        emit TokenSwap(msg.sender, address(token), address(0), tokenAmount, ethAmount);
    }
    
    // Function to receive ETH when msg.data is empty
    receive() external payable {}
} 