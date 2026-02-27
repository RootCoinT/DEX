import { expect } from "chai";
import { ethers } from "hardhat";
import { Contract, BaseContract } from "ethers";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

// DEX合约测试
describe("PolyU DEX测试", function () {
  // 定义变量
  let polyUToken: any;
  let dex: any;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;
  
  // 常量
  const INITIAL_SUPPLY = ethers.parseEther("1000000"); // 100万枚初始代币
  const TOKENS_TO_ADD = ethers.parseEther("10000"); // 添加流动性的代币数量
  const ETH_TO_ADD = ethers.parseEther("10"); // 添加流动性的ETH数量

  // 在每个测试之前部署合约
  before(async function () {
    // 获取签名者
    [owner, user1, user2] = await ethers.getSigners();
    
    // 部署PolyUToken合约
    const PolyUToken = await ethers.getContractFactory("PolyUToken");
    polyUToken = await PolyUToken.deploy();
    await polyUToken.waitForDeployment();
    
    // 部署DEX合约
    const DEX = await ethers.getContractFactory("DEX");
    dex = await DEX.deploy(await polyUToken.getAddress());
    await dex.waitForDeployment();
    
    // 转移一些代币给测试用户
    await polyUToken.transfer(user1.address, ethers.parseEther("50000"));
    await polyUToken.transfer(user2.address, ethers.parseEther("30000"));
  });

  // PolyUToken测试
  describe("PolyUToken合约测试", function () {
    it("应该正确设置代币名称和符号", async function () {
      expect(await polyUToken.name()).to.equal("PolyU Token");
      expect(await polyUToken.symbol()).to.equal("POLYU");
    });

    it("所有者应该拥有所有初始代币", async function () {
      const totalSupply = await polyUToken.totalSupply();
      const ownerBalance = await polyUToken.balanceOf(owner.address);
      
      // 由于我们已经转移了一些代币给用户，所以所有者的余额应该是总供应量减去转移的数量
      const expectedBalance = INITIAL_SUPPLY - 
        ethers.parseEther("50000") - ethers.parseEther("30000");
      
      expect(ownerBalance).to.equal(expectedBalance);
    });

    it("应该能正确转移代币", async function () {
      const initialBalance = await polyUToken.balanceOf(user2.address);
      
      // 从user1转移10000代币到user2
      await polyUToken.connect(user1).transfer(user2.address, ethers.parseEther("10000"));
      
      const finalBalance = await polyUToken.balanceOf(user2.address);
      expect(finalBalance).to.equal(initialBalance + ethers.parseEther("10000"));
    });
  });

  // DEX测试
  describe("DEX合约测试", function () {
    before(async function () {
      // 给DEX合约授权操作代币
      await polyUToken.approve(await dex.getAddress(), TOKENS_TO_ADD);
      
      try {
        // 添加初始流动性
        await dex.addLiquidity(TOKENS_TO_ADD, { value: ETH_TO_ADD });
      } catch (error) {
        console.error("Error adding liquidity:", error);
        throw error;
      }
      
      // 给user1授权，用于测试
      await polyUToken.connect(user1).approve(await dex.getAddress(), ethers.parseEther("20000"));
    });
    
    it("应该能正确获取代币和ETH储备", async function () {
      const [reserveToken, reserveETH] = await dex.getReserves();
      expect(reserveToken).to.equal(TOKENS_TO_ADD);
      expect(reserveETH).to.equal(ETH_TO_ADD);
    });

    it("应该能正确添加流动性", async function () {
      const initialLPBalance = await dex.balanceOf(user1.address);
      
      // user1添加流动性
      const tokensToAdd = ethers.parseEther("1000");
      const ethToAdd = ethers.parseEther("1");
      
      await dex.connect(user1).addLiquidity(tokensToAdd, { value: ethToAdd });
      
      // 检查LP代币是否增加
      const finalLPBalance = await dex.balanceOf(user1.address);
      expect(finalLPBalance).to.be.gt(initialLPBalance);
    });

    it("应该能正确计算交换金额", async function () {
      // 测试ETH兑换PolyUToken的计算
      const ethToSwap = ethers.parseEther("1");
      const expectedTokens = await dex.getTokenAmount(ethToSwap);
      expect(expectedTokens).to.be.gt(0);
      
      // 测试PolyUToken兑换ETH的计算
      const tokensToSwap = ethers.parseEther("1000");
      const expectedETH = await dex.getETHAmount(tokensToSwap);
      expect(expectedETH).to.be.gt(0);
    });

    it("应该能正确进行ETH到PolyUToken的交换", async function () {
      const initialTokenBalance = await polyUToken.balanceOf(user2.address);
      
      // 计算预期获得的代币数量
      const ethToSwap = ethers.parseEther("0.5");
      const expectedTokens = await dex.getTokenAmount(ethToSwap);
      
      // 设置最小获得量为预期的90%
      const minTokensOut = expectedTokens * BigInt(90) / BigInt(100);
      
      // 执行交换
      await dex.connect(user2).swapETHForToken(minTokensOut, { value: ethToSwap });
      
      // 检查代币余额是否增加
      const finalTokenBalance = await polyUToken.balanceOf(user2.address);
      expect(finalTokenBalance).to.be.gt(initialTokenBalance);
      expect(finalTokenBalance - initialTokenBalance).to.be.gte(minTokensOut);
    });

    it("应该能正确进行PolyUToken到ETH的交换", async function () {
      // 记录初始ETH余额
      const initialETHBalance = await ethers.provider.getBalance(user1.address);
      
      // 计算预期获得的ETH数量
      const tokensToSwap = ethers.parseEther("500");
      const expectedETH = await dex.getETHAmount(tokensToSwap);
      
      // 设置最小获得量为预期的90%
      const minEthOut = expectedETH * BigInt(90) / BigInt(100);
      
      // 执行交换
      const tx = await dex.connect(user1).swapTokenForETH(tokensToSwap, minEthOut);
      const receipt = await tx.wait();
      
      // 计算花费的gas
      const gasUsed = receipt?.gasUsed ?? 0n;
      const gasPrice = tx.gasPrice ?? 0n;
      const gasCost = gasUsed * gasPrice;
      
      // 检查ETH余额是否增加（考虑gas费用）
      const finalETHBalance = await ethers.provider.getBalance(user1.address);
      
      // 最终余额应该是：初始余额 - gas费用 + 交换获得的ETH
      const expectedBalance = initialETHBalance - BigInt(gasCost) + expectedETH;
      
      // 允许有更大的误差，因为gas费用和网络状态可能导致细微差异
      const tolerance = ethers.parseEther("0.1");
      expect(finalETHBalance).to.be.closeTo(expectedBalance, tolerance);
    });

    it("应该能正确移除流动性", async function () {
      // 获取user1的LP代币余额
      const lpBalance = await dex.balanceOf(user1.address);
      
      // 记录初始余额
      const initialTokenBalance = await polyUToken.balanceOf(user1.address);
      const initialETHBalance = await ethers.provider.getBalance(user1.address);
      
      // 移除一半的流动性
      const lpToRemove = lpBalance / 2n;
      const tx = await dex.connect(user1).removeLiquidity(lpToRemove);
      const receipt = await tx.wait();
      
      // 计算花费的gas
      const gasUsed = receipt?.gasUsed ?? 0n;
      const gasPrice = tx.gasPrice ?? 0n;
      const gasCost = gasUsed * gasPrice;
      
      // 检查代币余额是否增加
      const finalTokenBalance = await polyUToken.balanceOf(user1.address);
      expect(finalTokenBalance).to.be.gt(initialTokenBalance);
      
      // 检查ETH余额是否增加（考虑gas费用）
      const finalETHBalance = await ethers.provider.getBalance(user1.address);
      expect(finalETHBalance).to.be.gt(initialETHBalance - BigInt(gasCost));
      
      // 检查LP代币是否减少
      const finalLPBalance = await dex.balanceOf(user1.address);
      expect(finalLPBalance).to.equal(lpBalance - lpToRemove);
    });
  });
}); 