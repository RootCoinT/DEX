'use client';

import { useState, useEffect } from 'react';
import Web3 from 'web3';

// 扩展Window接口，添加ethereum属性
declare global {
  interface Window {
    ethereum: any;
  }
}

type UseWeb3Return = {
  web3: Web3 | null;
  account: string | null;
  chainId: number | null;
  connectWallet: () => Promise<void>;
  isConnected: boolean;
  connecting: boolean;
  error: Error | null;
};

export default function useWeb3(): UseWeb3Return {
  const [web3, setWeb3] = useState<Web3 | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [connecting, setConnecting] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  // 初始化检查是否已连接
  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        try {
          const w3 = new Web3(window.ethereum);
          setWeb3(w3);
          
          const accounts = await w3.eth.getAccounts();
          if (accounts.length > 0) {
            setAccount(accounts[0]);
            setIsConnected(true);
            
            const network = await w3.eth.getChainId();
            setChainId(network);
          }
        } catch (err) {
          console.error("初始化钱包检查失败", err);
          setError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    };
    
    checkConnection();
  }, []);

  // 监听账户变化
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          setIsConnected(true);
        } else {
          setAccount(null);
          setIsConnected(false);
        }
      };

      const handleChainChanged = (chainId: string) => {
        setChainId(parseInt(chainId, 16));
      };

      const handleDisconnect = () => {
        setAccount(null);
        setIsConnected(false);
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
      window.ethereum.on('disconnect', handleDisconnect);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
        window.ethereum.removeListener('disconnect', handleDisconnect);
      };
    }
  }, []);

  // 连接钱包
  const connectWallet = async () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      setConnecting(true);
      setError(null);
      
      try {
        const w3 = new Web3(window.ethereum);
        setWeb3(w3);
        
        const accounts = await window.ethereum.request({ 
          method: 'eth_requestAccounts' 
        });
        
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          setIsConnected(true);
          
          const network = await w3.eth.getChainId();
          setChainId(network);
        }
      } catch (err) {
        console.error("连接钱包失败", err);
        setError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setConnecting(false);
      }
    } else {
      setError(new Error("MetaMask未安装"));
    }
  };

  return {
    web3,
    account,
    chainId,
    connectWallet,
    isConnected,
    connecting,
    error
  };
}
