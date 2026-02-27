"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Image from 'next/image';
import useWeb3 from '@/hooks/useWeb3';
import useContract from '@/hooks/useContract';
import { 
  addLiquidity, 
  removeLiquidity, 
  getPoolInfo, 
  getLpBalance, 
  getTokenBalance, 
  getEthBalance 
} from '@/services/dexService';

// Define interfaces
interface LiquidityPool {
  id: number;
  name: string;
  tokenA: string;
  tokenB: string;
  tvl: string;
  apy: string;
  myLiquidity: string;
}

// Static data
const LIQUIDITY_POOLS: LiquidityPool[] = [
  { id: 1, name: 'ETH-USDT', tokenA: 'ETH', tokenB: 'USDT', tvl: '$5.2M', apy: '12.4%', myLiquidity: '0.25' },
  { id: 2, name: 'ETH-DAI', tokenA: 'ETH', tokenB: 'DAI', tvl: '$3.8M', apy: '8.7%', myLiquidity: '0.1' },
  { id: 3, name: 'BTC-ETH', tokenA: 'BTC', tokenB: 'ETH', tvl: '$7.5M', apy: '14.2%', myLiquidity: '0' },
  { id: 4, name: 'LINK-ETH', tokenA: 'LINK', tokenB: 'ETH', tvl: '$1.2M', apy: '22.5%', myLiquidity: '0.45' },
  { id: 5, name: 'UNI-ETH', tokenA: 'UNI', tokenB: 'ETH', tvl: '$980K', apy: '19.8%', myLiquidity: '0' },
];

const TOKENS = [
  { id: 'ETH', name: 'Ethereum', icon: 'Ξ' },
  { id: 'USDT', name: 'Tether', icon: '₮' },
  { id: 'DAI', name: 'Dai', icon: '◈' },
  { id: 'BTC', name: 'Bitcoin', icon: '₿' },
  { id: 'LINK', name: 'Chainlink', icon: 'LN' },
  { id: 'UNI', name: 'Uniswap', icon: '🦄' },
];

const PoolPage = () => {
  const { web3, account, connectWallet, isConnected } = useWeb3();
  const { polyUToken, dex, isLoading } = useContract();
  
  // 状态管理
  const [activeTab, setActiveTab] = useState('add');
  const [tokenAmount, setTokenAmount] = useState('');
  const [ethAmount, setEthAmount] = useState('');
  const [lpAmount, setLpAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [poolData, setPoolData] = useState({
    reserveToken: '0',
    reserveETH: '0',
    totalSupply: '0',
    myLiquidity: '0',
    apy: '5.2%' // 静态APY，实际场景中可能需要从合约计算
  });
  const [balances, setBalances] = useState({
    ETH: '0',
    POLYU: '0',
    LP: '0'
  });

  // 代币常量
  const tokens = {
    ETH: {
      name: 'Ethereum',
      symbol: 'ETH',
      icon: '/assets/eth.svg',
    },
    POLYU: {
      name: 'PolyU Token',
      symbol: 'POLYU',
      icon: '/assets/polyu-token.png',
    },
  };

  // 获取流动性池数据和余额
  const fetchPoolData = useCallback(async () => {
    if (web3 && account && polyUToken && dex) {
      try {
        // 获取池数据
        const pool = await getPoolInfo(dex);
        
        // 获取LP代币余额
        const lpBal = await getLpBalance(dex, account);
        
        // 获取代币余额
        const ethBal = await getEthBalance(web3, account);
        const tokenBal = await getTokenBalance(web3, polyUToken, account);
        
        setPoolData({
          ...pool,
          myLiquidity: lpBal,
          apy: '5.2%' // 静态数据
        });
        
        setBalances({
          ETH: ethBal,
          POLYU: tokenBal,
          LP: lpBal
        });
      } catch (error) {
        console.error('获取流动性池数据失败:', error);
      }
    }
  }, [web3, account, polyUToken, dex]);

  // 当账户或合约变化时获取数据
  useEffect(() => {
    fetchPoolData();
  }, [fetchPoolData, account, polyUToken, dex]);

  // 根据一个代币的数量计算另一个
  const calculateTokenRatio = (amount: string, isEth: boolean) => {
    if (!amount || parseFloat(amount) === 0 || 
        !poolData.reserveETH || 
        parseFloat(poolData.reserveETH) === 0 || 
        !poolData.reserveToken || 
        parseFloat(poolData.reserveToken) === 0) {
      return '0';
    }
    
    const reserveEth = parseFloat(poolData.reserveETH);
    const reserveToken = parseFloat(poolData.reserveToken);
    const amountValue = parseFloat(amount);
    
    if (isEth) {
      // 如果输入ETH，计算代币
      return ((amountValue * reserveToken) / reserveEth).toFixed(6);
    } else {
      // 如果输入代币，计算ETH
      return ((amountValue * reserveEth) / reserveToken).toFixed(6);
    }
  };

  // 处理ETH金额变化
  const handleEthAmountChange = (value: string) => {
    setEthAmount(value);
    
    if (value && parseFloat(value) > 0) {
      const calculatedTokens = calculateTokenRatio(value, true);
      setTokenAmount(calculatedTokens);
    } else {
      setTokenAmount('');
    }
  };

  // 处理代币金额变化
  const handleTokenAmountChange = (value: string) => {
    setTokenAmount(value);
    
    if (value && parseFloat(value) > 0) {
      const calculatedEth = calculateTokenRatio(value, false);
      setEthAmount(calculatedEth);
    } else {
      setEthAmount('');
    }
  };

  // 添加流动性
  const handleAddLiquidity = async () => {
    if (!web3 || !account || !dex || !polyUToken || 
        !tokenAmount || parseFloat(tokenAmount) <= 0 || 
        !ethAmount || parseFloat(ethAmount) <= 0) {
      toast.error('请检查输入金额和钱包连接状态');
      return;
    }
    
    setLoading(true);
    
    try {
      const success = await addLiquidity(
        web3, 
        dex, 
        polyUToken, 
        account, 
        tokenAmount, 
        ethAmount
      );
      
      if (success) {
        toast.success('流动性添加成功!');
        setTokenAmount('');
        setEthAmount('');
        fetchPoolData();
      } else {
        toast.error('添加流动性失败，请重试');
      }
    } catch (error) {
      console.error('添加流动性失败:', error);
      toast.error('添加流动性失败:' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setLoading(false);
    }
  };

  // 移除流动性
  const handleRemoveLiquidity = async () => {
    if (!web3 || !account || !dex || 
        !lpAmount || parseFloat(lpAmount) <= 0 ||
        parseFloat(lpAmount) > parseFloat(balances.LP)) {
      toast.error('请检查输入金额和钱包连接状态');
      return;
    }
    
    setLoading(true);
    
    try {
      const success = await removeLiquidity(
        web3, 
        dex, 
        account, 
        lpAmount
      );
      
      if (success) {
        toast.success('流动性移除成功!');
        setLpAmount('');
        fetchPoolData();
      } else {
        toast.error('移除流动性失败，请重试');
      }
    } catch (error) {
      console.error('移除流动性失败:', error);
      toast.error('移除流动性失败:' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setLoading(false);
    }
  };

  // 设置最大金额
  const setMaxAmount = (type: 'eth' | 'token' | 'lp') => {
    if (type === 'eth') {
      // 保留一些ETH用于gas费用
      const maxEth = Math.max(0, parseFloat(balances.ETH) - 0.01);
      if (maxEth > 0) {
        setEthAmount(maxEth.toString());
        const calculatedTokens = calculateTokenRatio(maxEth.toString(), true);
        setTokenAmount(calculatedTokens);
      }
    } else if (type === 'token') {
      setTokenAmount(balances.POLYU);
      const calculatedEth = calculateTokenRatio(balances.POLYU, false);
      setEthAmount(calculatedEth);
    } else if (type === 'lp') {
      setLpAmount(balances.LP);
    }
  };

  return (
    <div className="min-h-screen bg-purple-50 flex flex-col">
      <Header />
      
      <main className="flex-grow p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 text-center doodle-text">流动性池</h1>
          
          {/* Tabs */}
          <div className="flex mb-6 border-b-2 border-dashed border-black">
            <button 
              className={`tab-btn ${activeTab === 'add' ? 'active-tab' : ''}`}
              onClick={() => setActiveTab('add')}
            >
              添加流动性
            </button>
            <button 
              className={`tab-btn ${activeTab === 'remove' ? 'active-tab' : ''}`}
              onClick={() => setActiveTab('remove')}
            >
              移除流动性
            </button>
          </div>
          
          <div className="doodle-card">
            {/* 添加流动性表单 */}
            {activeTab === 'add' && (
              <div className="space-y-6">
                <h2 className="text-2xl doodle-title mb-6 text-center">添加流动性</h2>
                
                {/* ETH 输入 */}
                <div className="token-input-container">
                  <label className="block text-lg font-medium mb-2">ETH 数量</label>
                  <div className="token-input">
                    <div className="flex items-center">
                      <div className="token-select">
                        <span className="mr-2 font-bold">ETH</span>
                        <Image
                          src={tokens.ETH.icon}
                          alt="ETH"
                          width={24}
                          height={24}
                        />
                      </div>
                      <input 
                        type="number"
                        className="token-amount" 
                        placeholder="0.0"
                        value={ethAmount}
                        onChange={(e) => handleEthAmountChange(e.target.value)}
                      />
                      <button
                        onClick={() => setMaxAmount('eth')}
                        className="ml-2 text-primary hover:text-primary-dark text-sm font-bold transition-colors"
                      >
                        MAX
                      </button>
                    </div>
                  </div>
                  <div className="text-right text-sm mt-1">
                    余额: {parseFloat(balances.ETH).toFixed(6)}
                  </div>
                </div>
                
                {/* 加号 */}
                <div className="flex justify-center">
                  <div className="w-10 h-10 rounded-full bg-white border-2 border-black flex items-center justify-center text-xl font-bold">
                    +
                  </div>
                </div>
                
                {/* POLYU 输入 */}
                <div className="token-input-container">
                  <label className="block text-lg font-medium mb-2">POLYU 数量</label>
                  <div className="token-input">
                    <div className="flex items-center">
                      <div className="token-select">
                        <span className="mr-2 font-bold">POLYU</span>
                        <Image
                          src={tokens.POLYU.icon}
                          alt="POLYU"
                          width={24}
                          height={24}
                        />
                      </div>
                      <input 
                        type="number"
                        className="token-amount" 
                        placeholder="0.0"
                        value={tokenAmount}
                        onChange={(e) => handleTokenAmountChange(e.target.value)}
                      />
                      <button
                        onClick={() => setMaxAmount('token')}
                        className="ml-2 text-primary hover:text-primary-dark text-sm font-bold transition-colors"
                      >
                        MAX
                      </button>
                    </div>
                  </div>
                  <div className="text-right text-sm mt-1">
                    余额: {parseFloat(balances.POLYU).toFixed(6)}
                  </div>
                </div>
                
                {/* Info Box */}
                <div className="border-2 border-dashed border-black p-4 rounded-lg bg-white/50 space-y-2">
                  <div className="flex justify-between">
                    <span>总流动性:</span>
                    <span>{parseFloat(poolData.reserveETH).toFixed(4)} ETH + {parseFloat(poolData.reserveToken).toFixed(4)} POLYU</span>
                  </div>
                  <div className="flex justify-between">
                    <span>我的流动性:</span>
                    <span>{parseFloat(poolData.myLiquidity).toFixed(4)} LP Tokens</span>
                  </div>
                  <div className="flex justify-between">
                    <span>流动性提供者费用:</span>
                    <span>0.3%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>APY:</span>
                    <span className="text-green-600">{poolData.apy}</span>
                  </div>
                </div>
                
                {/* 行动按钮 */}
                {!isConnected ? (
                  <button
                    className="btn btn-primary w-full text-xl"
                    onClick={connectWallet}
                  >
                    连接钱包
                  </button>
                ) : (
                  <button
                    className={`w-full ${
                      loading || !ethAmount || !tokenAmount || parseFloat(ethAmount) <= 0 || parseFloat(tokenAmount) <= 0
                        ? 'btn btn-disabled text-xl'
                        : 'btn btn-primary text-xl'
                    }`}
                    onClick={handleAddLiquidity}
                    disabled={loading || !ethAmount || !tokenAmount || parseFloat(ethAmount) <= 0 || parseFloat(tokenAmount) <= 0}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        处理中...
                      </span>
                    ) : '添加流动性'}
                  </button>
                )}
              </div>
            )}
            
            {/* 移除流动性表单 */}
            {activeTab === 'remove' && (
              <div className="space-y-6">
                <h2 className="text-2xl doodle-title mb-6 text-center">移除流动性</h2>
                
                {/* LP代币输入 */}
                <div className="token-input-container">
                  <label className="block text-lg font-medium mb-2">LP 代币数量</label>
                  <div className="token-input">
                    <div className="flex items-center">
                      <div className="token-select">
                        <span className="mr-2 font-bold">LP</span>
                      </div>
                      <input
                        type="number"
                        className="token-amount"
                        placeholder="0.0"
                        value={lpAmount}
                        onChange={(e) => setLpAmount(e.target.value)}
                      />
                      <button
                        onClick={() => setMaxAmount('lp')}
                        className="ml-2 text-primary hover:text-primary-dark text-sm font-bold transition-colors"
                      >
                        MAX
                      </button>
                    </div>
                  </div>
                  <div className="text-right text-sm mt-1">
                    余额: {parseFloat(balances.LP).toFixed(6)}
                  </div>
                </div>
                
                {/* 预期获取信息 */}
                <div className="border-2 border-dashed border-black p-4 rounded-lg bg-white/50">
                  <h3 className="text-lg font-medium mb-2">预计获得:</h3>
                  
                  <div className="flex items-center mb-2">
                    <Image
                      src={tokens.ETH.icon}
                      alt="ETH"
                      width={20}
                      height={20}
                      className="mr-2"
                    />
                    <span>ETH + </span>
                    <Image
                      src={tokens.POLYU.icon}
                      alt="POLYU"
                      width={20}
                      height={20}
                      className="ml-2 mr-2"
                    />
                    <span>POLYU</span>
                  </div>
                  
                  <p className="text-sm text-gray-500">
                    移除流动性将根据您在池中的份额将ETH和POLYU代币返回到您的钱包
                  </p>
                </div>
                
                {/* 行动按钮 */}
                {!isConnected ? (
                  <button
                    className="btn btn-primary w-full text-xl"
                    onClick={connectWallet}
                  >
                    连接钱包
                  </button>
                ) : (
                  <button
                    className={`w-full ${
                      loading || !lpAmount || parseFloat(lpAmount) <= 0 || parseFloat(lpAmount) > parseFloat(balances.LP)
                        ? 'btn btn-disabled text-xl'
                        : 'btn btn-primary text-xl'
                    }`}
                    onClick={handleRemoveLiquidity}
                    disabled={loading || !lpAmount || parseFloat(lpAmount) <= 0 || parseFloat(lpAmount) > parseFloat(balances.LP)}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        处理中...
                      </span>
                    ) : '移除流动性'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
      
      <style jsx global>{`
        .doodle-text {
          font-family: 'Comic Sans MS', cursive, sans-serif;
          color: #333;
        }
        
        .doodle-title {
          font-family: 'Permanent Marker, Comic Sans MS', cursive, sans-serif;
          font-weight: bold;
          color: #333;
        }
        
        .doodle-card {
          background-color: #fffbf9;
          border: 2px solid #000;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.2);
          position: relative;
        }
        
        .tab-btn {
          padding: 0.75rem 1.5rem;
          font-weight: 600;
          font-size: 1rem;
          background: transparent;
          position: relative;
          transition: all 0.3s;
          color: #666;
          border-bottom: 3px solid transparent;
        }
        
        .tab-btn:hover {
          color: #333;
        }
        
        .active-tab {
          color: #000;
          border-bottom: 3px solid #000;
          font-weight: 700;
        }
        
        .token-input-container {
          width: 100%;
        }
        
        .token-input {
          display: flex;
          border: 2px solid #000;
          border-radius: 10px;
          overflow: hidden;
          background-color: white;
          padding: 0.5rem;
        }
        
        .token-select {
          display: flex;
          align-items: center;
          padding: 0.5rem 1rem;
          background-color: #f5f5f5;
          border-radius: 8px;
          margin-right: 10px;
        }
        
        .token-amount {
          flex-grow: 1;
          background: transparent;
          border: none;
          font-size: 1.25rem;
          outline: none;
          text-align: right;
          padding: 0 0.5rem;
        }
        
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.75rem 1.5rem;
          font-weight: 600;
          border: 2px solid #000;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 3px 3px 0 #000;
          text-transform: none;
        }
        
        .btn:active {
          box-shadow: 1px 1px 0 #000;
          transform: translate(2px, 2px);
        }
        
        .btn-primary {
          background-color: var(--color-primary, #3d93f8);
          color: white;
        }
        
        .btn-primary:hover {
          background-color: var(--color-primary-dark, #1a82f7);
        }
        
        .btn-outline {
          background-color: transparent;
          color: #000;
          border: 2px solid #000;
        }
        
        .btn-outline:hover {
          background-color: rgba(0, 0, 0, 0.05);
        }
        
        .btn-disabled {
          background-color: #ccc;
          color: #666;
          cursor: not-allowed;
          box-shadow: none;
        }
        
        .btn-disabled:active {
          transform: none;
        }
        
        :root {
          --color-primary: #FF6B6B;
          --color-primary-dark: #FF5252;
          --color-secondary: #4ECDC4;
          --color-accent: #FFE66D;
        }
      `}</style>
      
      <Footer />
    </div>
  );
};

export default PoolPage;
