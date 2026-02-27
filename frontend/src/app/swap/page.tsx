'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Image from 'next/image';
import useWeb3 from '@/hooks/useWeb3';
import useContract from '@/hooks/useContract';
import { 
  swapEthForToken, 
  swapTokenForEth, 
  getTokenAmountFromEth, 
  getEthAmountFromToken, 
  getTokenBalance, 
  getEthBalance 
} from '@/services/dexService';

// 标记为客户端组件
const SwapPage = () => {
  const { web3, account, connectWallet, isConnected } = useWeb3();
  const { polyUToken, dex, isLoading } = useContract();
  
  // 状态管理
  const [fromToken, setFromToken] = useState('ETH');
  const [toToken, setToToken] = useState('POLYU');
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [fromChain, setFromChain] = useState('Ethereum');
  const [toChain, setToChain] = useState('Ethereum');
  const [exchangeRate, setExchangeRate] = useState('0');
  const [lpFee, setLpFee] = useState('0.3%');
  const [balances, setBalances] = useState({
    ETH: '0',
    POLYU: '0',
  });
  const [loading, setLoading] = useState(false);
  const [slippage, setSlippage] = useState(0.5); // 滑点，默认0.5%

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

  // 链常量
  const chains = {
    Ethereum: {
      name: 'Ethereum',
      icon: '/assets/eth.svg',
    },
  };

  // 获取余额
  const fetchBalances = useCallback(async () => {
    if (web3 && account && polyUToken) {
      try {
        const ethBal = await getEthBalance(web3, account);
        const tokenBal = await getTokenBalance(web3, polyUToken, account);
        
        setBalances({
          ETH: ethBal,
          POLYU: tokenBal,
        });
      } catch (error) {
        console.error('获取余额失败:', error);
      }
    }
  }, [web3, account, polyUToken]);

  // 当账户或合约变化时获取余额
  useEffect(() => {
    fetchBalances();
  }, [fetchBalances, account, polyUToken]);

  // 计算交换率
  const calculateExchangeRate = useCallback(async () => {
    if (web3 && dex) {
      try {
        // 获取1个ETH可兑换的代币数量
        const oneEthToToken = await getTokenAmountFromEth(dex, '1');
        
        if (fromToken === 'ETH') {
          setExchangeRate(`1 ETH = ${parseFloat(oneEthToToken).toFixed(6)} POLYU`);
        } else {
          const tokenPerEth = parseFloat(oneEthToToken);
          if (tokenPerEth > 0) {
            setExchangeRate(`1 POLYU = ${(1 / tokenPerEth).toFixed(6)} ETH`);
          }
        }
      } catch (error) {
        console.error('计算交换率失败:', error);
      }
    }
  }, [web3, dex, fromToken]);

  // 当载入页面或代币变化时计算交换率
  useEffect(() => {
    calculateExchangeRate();
  }, [calculateExchangeRate, fromToken, toToken]);

  // 处理代币金额变化
  const handleFromAmountChange = async (amount: string) => {
    setFromAmount(amount);
    
    if (!amount || parseFloat(amount) === 0 || !web3 || !dex) {
      setToAmount('');
      return;
    }
    
    try {
      if (fromToken === 'ETH') {
        const tokenAmount = await getTokenAmountFromEth(dex, amount);
        setToAmount(tokenAmount);
      } else {
        const ethAmount = await getEthAmountFromToken(dex, amount);
        setToAmount(ethAmount);
      }
    } catch (error) {
      console.error('计算兑换金额失败:', error);
      setToAmount('');
    }
  };

  // 切换代币位置
  const switchTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setFromAmount(toAmount);
    setToAmount(fromAmount);
  };

  // 切换链
  const switchChains = () => {
    setFromChain(toChain);
    setToChain(fromChain);
  };

  // 处理单链兑换
  const handleSingleChainSwap = async () => {
    if (!web3 || !account || !dex || !polyUToken || !fromAmount || parseFloat(fromAmount) <= 0) {
      toast.error('请检查输入金额和钱包连接状态');
      return;
    }
    
    setLoading(true);
    
    try {
      let success = false;
      
      if (fromToken === 'ETH') {
        // ETH 换 POLYU
        success = await swapEthForToken(web3, dex, account, fromAmount, slippage);
      } else {
        // POLYU 换 ETH
        success = await swapTokenForEth(web3, dex, polyUToken, account, fromAmount, slippage);
      }
      
      if (success) {
        toast.success('交换成功!');
        setFromAmount('');
        setToAmount('');
        fetchBalances();
        calculateExchangeRate();
      } else {
        toast.error('交换失败，请重试');
      }
    } catch (error) {
      console.error('交换失败:', error);
      toast.error('交换失败:' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setLoading(false);
    }
  };

  // 处理跨链桥接
  const handleBridge = () => {
    toast.error('跨链桥接功能暂未实现');
  };

  // 设置最大金额
  const setMaxAmount = () => {
    if (fromToken === 'ETH') {
      // 保留一些ETH用于gas费用
      const maxEth = Math.max(0, parseFloat(balances.ETH) - 0.01);
      if (maxEth > 0) {
        setFromAmount(maxEth.toString());
        handleFromAmountChange(maxEth.toString());
      }
    } else {
      setFromAmount(balances.POLYU);
      handleFromAmountChange(balances.POLYU);
    }
  };

  return (
    <div className="min-h-screen bg-purple-50 flex flex-col">
      <Header />
      
      <main className="flex-grow flex flex-col items-center py-10 px-4">
        {/* 切换按钮 - 新设计 */}
        <div className="flex items-center justify-center mb-8">
          <div className="inline-flex border-b-2 border-dashed border-black">
            <button
              onClick={() => {
                setFromChain('Ethereum');
                setToChain('Ethereum');
              }}
              className={`px-12 py-3 text-base transition-all duration-300 ${
                fromChain === toChain 
                  ? 'text-gray-900 font-semibold active-tab' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              单链交换
            </button>
            <button
              onClick={() => {
                setFromChain('Ethereum');
                setToChain('BSC');
                toast.error('跨链交换功能暂未实现');
              }}
              className={`px-12 py-3 text-base transition-all duration-300 ${
                fromChain !== toChain 
                  ? 'text-gray-900 font-semibold active-tab' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              跨链桥接
            </button>
          </div>
        </div>

        {/* 主要内容区域 */}
        <div className="w-full max-w-[480px]">
          <div className="doodle-card mb-6">
            <div className="space-y-6">
              {/* From Token */}
              <div className="space-y-2">
                <label className="block text-lg font-medium">
                  从
                </label>
                <div className="token-input">
                  <div className="flex items-center">
                    <div className="token-select">
                      <span className="mr-2 font-bold">{fromToken}</span>
                      <Image
                        src={tokens[fromToken as keyof typeof tokens].icon}
                        alt={fromToken}
                        width={24}
                        height={24}
                      />
                    </div>
                    <input
                      type="number"
                      className="token-amount"
                      placeholder="0.0"
                      value={fromAmount}
                      onChange={(e) => handleFromAmountChange(e.target.value)}
                    />
                    <button
                      onClick={setMaxAmount}
                      className="ml-2 text-primary hover:text-primary-dark text-sm font-bold transition-colors"
                    >
                      MAX
                    </button>
                  </div>
                </div>
                <div className="text-right text-sm opacity-70">
                  余额: {parseFloat(balances[fromToken as keyof typeof balances]).toFixed(6)}
                </div>
              </div>
              
              {/* Switch Button */}
              <div className="flex justify-center">
                <button 
                  onClick={switchTokens}
                  className="p-3 border-2 border-black rounded-full bg-white hover:bg-gray-100 transform hover:rotate-180 transition-all duration-300"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                  </svg>
                </button>
              </div>
              
              {/* To Token */}
              <div className="space-y-2">
                <label className="block text-lg font-medium">
                  到 (预计)
                </label>
                <div className="token-input">
                  <div className="flex items-center">
                    <div className="token-select">
                      <span className="mr-2 font-bold">{toToken}</span>
                      <Image
                        src={tokens[toToken as keyof typeof tokens].icon}
                        alt={toToken}
                        width={24}
                        height={24}
                      />
                    </div>
                    <input
                      type="number"
                      className="token-amount"
                      placeholder="0.0"
                      value={toAmount}
                      readOnly
                    />
                  </div>
                </div>
                <div className="text-right text-sm opacity-70">
                  余额: {parseFloat(balances[toToken as keyof typeof balances]).toFixed(6)}
                </div>
              </div>
              
              {/* Exchange Rate */}
              <div className="border-2 border-dashed border-black p-4 rounded-lg bg-white/50 space-y-2">
                <div className="flex justify-between">
                  <span>汇率</span>
                  <span>{exchangeRate}</span>
                </div>
                <div className="flex justify-between">
                  <span>流动性提供者费用</span>
                  <span>{lpFee}</span>
                </div>
              </div>
              
              {/* 滑点设置 */}
              <div className="space-y-2">
                <label className="block text-lg font-medium">滑点容忍度</label>
                <div className="flex space-x-2">
                  {[0.1, 0.5, 1, 3].map((value) => (
                    <button
                      key={value}
                      className={`px-4 py-2 rounded-lg transition-all border-2 border-black ${
                        slippage === value 
                          ? 'bg-primary text-white' 
                          : 'bg-white text-gray-700 hover:bg-gray-100'
                      }`}
                      onClick={() => setSlippage(value)}
                    >
                      {value}%
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Swap Button */}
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
                    loading || !fromAmount || parseFloat(fromAmount) <= 0
                      ? 'btn btn-disabled text-xl'
                      : 'btn btn-primary text-xl'
                  }`}
                  onClick={fromChain === toChain ? handleSingleChainSwap : handleBridge}
                  disabled={loading || !fromAmount || parseFloat(fromAmount) <= 0}
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      处理中...
                    </span>
                  ) : fromChain === toChain ? '交换' : '桥接'}
                </button>
              )}
            </div>
          </div>
          
          {/* Recent Transactions */}
          <div className="doodle-card">
            <h2 className="text-2xl doodle-title mb-4">最近交易</h2>
            <div className="space-y-3">
              <div className="border-b border-black pb-2">
                <div className="font-medium">0.5 ETH → 1250 POLYU</div>
                <div className="text-sm opacity-70">2分钟前</div>
              </div>
              <div className="border-b border-black pb-2">
                <div className="font-medium">0.2 ETH → 500 POLYU</div>
                <div className="text-sm opacity-70">昨天</div>
              </div>
              <div className="border-b border-black pb-2">
                <div className="font-medium">800 POLYU → 0.32 ETH</div>
                <div className="text-sm opacity-70">3天前</div>
              </div>
            </div>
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
        
        .active-tab {
          color: #000;
          border-bottom: 3px solid #000;
          font-weight: 700;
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

export default SwapPage;
