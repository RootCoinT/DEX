import Web3 from 'web3';
import { AbiItem } from 'web3-utils';
import useContract from '@/hooks/useContract';
import { toast } from 'react-hot-toast';
import BigNumber from 'bignumber.js';
import { getContractAddresses } from '@/config/contracts';

// 获取合约地址
const contractAddresses = getContractAddresses();
const POLYU_TOKEN_ADDRESS = contractAddresses.POLYU_TOKEN;
const DEX_ADDRESS = contractAddresses.DEX;

// 工具函数：将以太坊单位转换为Wei
const toWei = (amount: string): string => {
  return Web3.utils.toWei(amount, 'ether');
};

// 工具函数：将Wei转换为以太坊单位
const fromWei = (amount: string | number | bigint): string => {
  return Web3.utils.fromWei(amount.toString(), 'ether');
};

// 工具函数：计算最小输出量 (考虑滑点)
const calculateMinOutput = (amount: string, slippage: number): string => {
  const amountBN = new BigNumber(amount);
  const slippageFactor = new BigNumber(100 - slippage).dividedBy(100);
  return amountBN.multipliedBy(slippageFactor).toString();
};

/**
 * 获取代币余额
 * @param web3 Web3实例
 * @param tokenContract 代币合约
 * @param account 账户地址
 */
export const getTokenBalance = async (web3: Web3, tokenContract: any, account: string): Promise<string> => {
  try {
    const balance = await tokenContract.methods.balanceOf(account).call();
    return fromWei(balance);
  } catch (error) {
    console.error('获取代币余额失败:', error);
    return '0';
  }
};

/**
 * 获取ETH余额
 * @param web3 Web3实例
 * @param account 账户地址
 */
export const getEthBalance = async (web3: Web3, account: string): Promise<string> => {
  try {
    const balance = await web3.eth.getBalance(account);
    return fromWei(balance);
  } catch (error) {
    console.error('获取ETH余额失败:', error);
    return '0';
  }
};

/**
 * 获取代币允许额度
 * @param tokenContract 代币合约
 * @param owner 所有者地址
 * @param spender 花费者地址
 */
export const getAllowance = async (tokenContract: any, owner: string, spender: string): Promise<string> => {
  try {
    const allowance = await tokenContract.methods.allowance(owner, spender).call();
    return fromWei(allowance);
  } catch (error) {
    console.error('获取允许额度失败:', error);
    return '0';
  }
};

/**
 * 授权DEX合约使用代币
 * @param web3 Web3实例
 * @param tokenContract 代币合约
 * @param account 账户地址
 * @param amount 授权金额
 */
export const approveToken = async (web3: Web3, tokenContract: any, account: string, amount: string): Promise<boolean> => {
  try {
    const weiAmount = toWei(amount);
    await tokenContract.methods.approve(DEX_ADDRESS, weiAmount).send({ from: account });
    return true;
  } catch (error) {
    console.error('授权代币失败:', error);
    return false;
  }
};

/**
 * 计算ETH兑换代币的数量
 * @param dexContract DEX合约
 * @param ethAmount ETH数量
 */
export const getTokenAmountFromEth = async (dexContract: any, ethAmount: string): Promise<string> => {
  try {
    if (!ethAmount || parseFloat(ethAmount) === 0) return '0';
    const weiAmount = toWei(ethAmount);
    const tokenAmount = await dexContract.methods.getTokenAmount(weiAmount).call();
    return fromWei(tokenAmount);
  } catch (error) {
    console.error('计算兑换数量失败:', error);
    return '0';
  }
};

/**
 * 计算代币兑换ETH的数量
 * @param dexContract DEX合约
 * @param tokenAmount 代币数量
 */
export const getEthAmountFromToken = async (dexContract: any, tokenAmount: string): Promise<string> => {
  try {
    if (!tokenAmount || parseFloat(tokenAmount) === 0) return '0';
    const weiAmount = toWei(tokenAmount);
    const ethAmount = await dexContract.methods.getETHAmount(weiAmount).call();
    return fromWei(ethAmount);
  } catch (error) {
    console.error('计算兑换数量失败:', error);
    return '0';
  }
};

/**
 * 使用ETH兑换代币
 * @param web3 Web3实例
 * @param dexContract DEX合约
 * @param account 账户地址
 * @param ethAmount ETH数量
 * @param slippage 滑点百分比
 */
export const swapEthForToken = async (
  web3: Web3,
  dexContract: any,
  account: string,
  ethAmount: string,
  slippage: number
): Promise<boolean> => {
  try {
    const weiAmount = toWei(ethAmount);
    
    // 计算预期获得的代币数量
    const expectedTokens = await dexContract.methods.getTokenAmount(weiAmount).call();
    
    // 考虑滑点计算最小获得量
    const minTokensOut = calculateMinOutput(expectedTokens, slippage);
    
    // 执行交换
    await dexContract.methods.swapETHForToken(minTokensOut).send({
      from: account,
      value: weiAmount
    });
    
    return true;
  } catch (error) {
    console.error('ETH兑换代币失败:', error);
    return false;
  }
};

/**
 * 使用代币兑换ETH
 * @param web3 Web3实例
 * @param dexContract DEX合约
 * @param tokenContract 代币合约
 * @param account 账户地址
 * @param tokenAmount 代币数量
 * @param slippage 滑点百分比
 */
export const swapTokenForEth = async (
  web3: Web3,
  dexContract: any,
  tokenContract: any,
  account: string,
  tokenAmount: string,
  slippage: number
): Promise<boolean> => {
  try {
    const weiAmount = toWei(tokenAmount);
    
    // 检查授权
    const allowance = await getAllowance(tokenContract, account, DEX_ADDRESS);
    if (new BigNumber(allowance).isLessThan(tokenAmount)) {
      // 需要授权
      const approved = await approveToken(web3, tokenContract, account, tokenAmount);
      if (!approved) return false;
    }
    
    // 计算预期获得的ETH数量
    const expectedEth = await dexContract.methods.getETHAmount(weiAmount).call();
    
    // 考虑滑点计算最小获得量
    const minEthOut = calculateMinOutput(expectedEth, slippage);
    
    // 执行交换
    await dexContract.methods.swapTokenForETH(weiAmount, minEthOut).send({
      from: account
    });
    
    return true;
  } catch (error) {
    console.error('代币兑换ETH失败:', error);
    return false;
  }
};

/**
 * 获取流动性池信息
 * @param dexContract DEX合约
 */
export const getPoolInfo = async (dexContract: any): Promise<{
  reserveToken: string;
  reserveETH: string;
  totalSupply: string;
}> => {
  try {
    const [reserveToken, reserveETH] = await dexContract.methods.getReserves().call();
    const totalSupply = await dexContract.methods.totalSupply().call();
    
    return {
      reserveToken: fromWei(reserveToken),
      reserveETH: fromWei(reserveETH),
      totalSupply: fromWei(totalSupply)
    };
  } catch (error) {
    console.error('获取流动性池信息失败:', error);
    return {
      reserveToken: '0',
      reserveETH: '0',
      totalSupply: '0'
    };
  }
};

/**
 * 获取LP代币余额
 * @param dexContract DEX合约
 * @param account 账户地址
 */
export const getLpBalance = async (dexContract: any, account: string): Promise<string> => {
  try {
    const balance = await dexContract.methods.balanceOf(account).call();
    return fromWei(balance);
  } catch (error) {
    console.error('获取LP代币余额失败:', error);
    return '0';
  }
};

/**
 * 添加流动性
 * @param web3 Web3实例
 * @param dexContract DEX合约
 * @param tokenContract 代币合约
 * @param account 账户地址
 * @param tokenAmount 代币数量
 * @param ethAmount ETH数量
 */
export const addLiquidity = async (
  web3: Web3,
  dexContract: any,
  tokenContract: any,
  account: string,
  tokenAmount: string,
  ethAmount: string
): Promise<boolean> => {
  try {
    const weiTokenAmount = toWei(tokenAmount);
    const weiEthAmount = toWei(ethAmount);
    
    // 检查授权
    const allowance = await getAllowance(tokenContract, account, DEX_ADDRESS);
    if (new BigNumber(allowance).isLessThan(tokenAmount)) {
      // 需要授权
      const approved = await approveToken(web3, tokenContract, account, tokenAmount);
      if (!approved) return false;
    }
    
    // 添加流动性
    await dexContract.methods.addLiquidity(weiTokenAmount).send({
      from: account,
      value: weiEthAmount
    });
    
    return true;
  } catch (error) {
    console.error('添加流动性失败:', error);
    return false;
  }
};

/**
 * 移除流动性
 * @param web3 Web3实例
 * @param dexContract DEX合约
 * @param account 账户地址
 * @param liquidityAmount LP代币数量
 */
export const removeLiquidity = async (
  web3: Web3,
  dexContract: any,
  account: string,
  liquidityAmount: string
): Promise<boolean> => {
  try {
    const weiAmount = toWei(liquidityAmount);
    
    // 移除流动性
    await dexContract.methods.removeLiquidity(weiAmount).send({
      from: account
    });
    
    return true;
  } catch (error) {
    console.error('移除流动性失败:', error);
    return false;
  }
}; 