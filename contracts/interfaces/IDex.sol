// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title DEX Interface
 * @dev Interface for decentralized exchange functionality
 */
interface IDex {
    // Events
    event TokenSwap(
        address indexed user,
        address indexed tokenIn,
        address indexed tokenOut,
        uint256 amountIn,
        uint256 amountOut
    );

    event LiquidityAdded(
        address indexed provider,
        uint256 amountToken,
        uint256 amountETH,
        uint256 liquidity
    );

    event LiquidityRemoved(
        address indexed provider,
        uint256 amountToken,
        uint256 amountETH,
        uint256 liquidity
    );

    // View functions
    function getReserves() external view returns (uint256 reserveToken, uint256 reserveETH);
    function getTokenAmount(uint256 ethAmount) external view returns (uint256);
    function getETHAmount(uint256 tokenAmount) external view returns (uint256);

    // State-changing functions
    function addLiquidity(uint256 tokenAmount) external payable returns (uint256);
    function removeLiquidity(uint256 liquidity) external returns (uint256, uint256);
    function swapETHForToken(uint256 minTokenOut) external payable returns (uint256);
    function swapTokenForETH(uint256 tokenAmount, uint256 minEthOut) external returns (uint256);
} 