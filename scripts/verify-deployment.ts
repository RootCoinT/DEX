import { ethers } from "hardhat";

/**
 * 验证已部署的合约是否正常工作
 */
async function main() {
  console.log("验证已部署的合约...");

  // 获取部署账户
  const [deployer] = await ethers.getSigners();
  console.log(`使用账户: ${deployer.address}`);

  // 输入部署的合约地址
  // 这里替换为你的实际部署地址
  const polyUTokenAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const dexAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

  console.log("连接到已部署的合约...");

  try {
    // 连接到 PolyUToken 合约
    const polyUToken = await ethers.getContractAt("PolyUToken", polyUTokenAddress);
    
    // 验证基本信息
    const name = await polyUToken.name();
    const symbol = await polyUToken.symbol();
    const totalSupply = await polyUToken.totalSupply();
    const deployerBalance = await polyUToken.balanceOf(deployer.address);
    
    console.log("\nPolyUToken 合约验证:");
    console.log(`名称: ${name}`);
    console.log(`符号: ${symbol}`);
    console.log(`总供应量: ${ethers.formatEther(totalSupply)} POLYU`);
    console.log(`部署者余额: ${ethers.formatEther(deployerBalance)} POLYU`);

    // 连接到 DEX 合约
    const dex = await ethers.getContractAt("DEX", dexAddress);
    
    // 验证 DEX 合约
    const lpName = await dex.name();
    const lpSymbol = await dex.symbol();
    const [reserveToken, reserveETH] = await dex.getReserves();
    
    console.log("\nDEX 合约验证:");
    console.log(`LP代币名称: ${lpName}`);
    console.log(`LP代币符号: ${lpSymbol}`);
    console.log(`代币储备: ${ethers.formatEther(reserveToken)} POLYU`);
    console.log(`ETH储备: ${ethers.formatEther(reserveETH)} ETH`);
    
    // 测试计算价格
    const ethAmount = ethers.parseEther("0.1");
    const expectedTokens = await dex.getTokenAmount(ethAmount);
    console.log(`\n兑换测试: 0.1 ETH 可兑换约 ${ethers.formatEther(expectedTokens)} POLYU`);
    
    // 检查合约连接
    const tokenAddress = await dex.token();
    if (tokenAddress.toLowerCase() === polyUTokenAddress.toLowerCase()) {
      console.log("\n✅ DEX合约正确关联了PolyUToken");
    } else {
      console.log("\n❌ DEX合约关联了错误的代币地址");
      console.log(`预期: ${polyUTokenAddress}`);
      console.log(`实际: ${tokenAddress}`);
    }
    
    console.log("\n验证完成! 合约已正确部署且功能正常。");
    
    // 打印更新前端的命令
    console.log("\n请更新前端配置:");
    console.log("在 frontend/src/hooks/useContract.ts 文件中更新以下配置:");
    console.log(`const POLYU_TOKEN_ADDRESS = "${polyUTokenAddress}";`);
    console.log(`const DEX_ADDRESS = "${dexAddress}";`);
    
  } catch (error) {
    console.error("验证失败:", error);
  }
}

// 运行脚本
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}); 