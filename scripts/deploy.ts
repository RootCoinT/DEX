import { ethers } from "hardhat";
import { Contract } from "ethers";

/**
 * 等待指定的毫秒数
 * @param ms 等待的毫秒数
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 部署合约并等待完成
 * @param name 合约名称
 * @param logMessage 日志消息
 * @param factory 合约工厂
 * @param args 构造函数参数
 */
async function deployContract(name: string, logMessage: string, factory: any, ...args: any[]): Promise<[Contract, string]> {
  console.log(`${logMessage}...`);
  await sleep(100); // 添加小延迟确保日志完整显示
  
  const contract = await factory.deploy(...args);
  await contract.waitForDeployment();
  const address = await contract.getAddress();
  
  console.log(`${name} 已部署到地址: ${address}`);
  await sleep(100); // 添加小延迟确保日志完整显示
  
  return [contract, address];
}

async function main() {
  console.log("开始部署DEX合约...");
  await sleep(100);

  // 获取部署账户
  const [deployer] = await ethers.getSigners();
  console.log(`使用账户: ${deployer.address} 进行部署`);
  await sleep(100);

  // 打印部署账户余额
  const deployerBalance = await ethers.provider.getBalance(deployer.address);
  console.log(`账户余额: ${ethers.formatEther(deployerBalance)} ETH`);
  await sleep(100);

  // 部署PolyUToken合约
  const PolyUToken = await ethers.getContractFactory("PolyUToken");
  const [polyUToken, polyUTokenAddress] = await deployContract(
    "PolyUToken",
    "部署PolyUToken合约",
    PolyUToken
  );

  // 部署DEX合约
  const DEX = await ethers.getContractFactory("DEX");
  const [dex, dexAddress] = await deployContract(
    "DEX",
    "部署DEX合约",
    DEX,
    polyUTokenAddress
  );

  // 给DEX合约授权（批准DEX合约能够从部署者账户转移PolyUToken）
  console.log("授权DEX合约操作PolyUToken...");
  await sleep(100);
  
  const approvalAmount = ethers.parseEther("1000000"); // 授权100万个代币
  const approveTx = await polyUToken.approve(dexAddress, approvalAmount);
  await approveTx.wait(); // 等待交易确认
  
  console.log(`已授权DEX合约操作 ${ethers.formatEther(approvalAmount)} PolyUToken`);
  await sleep(100);

  // 为DEX添加初始流动性
  console.log("添加初始流动性...");
  await sleep(100);
  
  const initialTokenAmount = ethers.parseEther("1000"); // 1000个PolyUToken
  const initialEthAmount = ethers.parseEther("1"); // 1个ETH
  
  const liquidityTx = await dex.addLiquidity(initialTokenAmount, { value: initialEthAmount });
  await liquidityTx.wait(); // 等待交易确认
  
  console.log(`已添加 ${ethers.formatEther(initialTokenAmount)} PolyUToken 和 ${ethers.formatEther(initialEthAmount)} ETH 作为初始流动性`);
  await sleep(100);

  // 打印合约地址
  console.log("\n部署完成！");
  console.log(`PolyUToken合约地址: ${polyUTokenAddress}`);
  console.log(`DEX合约地址: ${dexAddress}`);
  await sleep(100);

  // 提示信息
  console.log("\n合约地址已部署，请更新前端配置文件中的合约地址。");
}

// 运行脚本
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}); 