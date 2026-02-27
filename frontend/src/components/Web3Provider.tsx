'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Web3 from 'web3';

interface Web3ContextProps {
  web3: Web3 | null;
  account: string | null;
  chainId: number | null;
  connectWallet: () => Promise<void>;
  isConnected: boolean;
}

const defaultContextValue: Web3ContextProps = {
  web3: null,
  account: null,
  chainId: null,
  connectWallet: async () => {},
  isConnected: false
};

const Web3Context = createContext<Web3ContextProps>(defaultContextValue);

export function useWeb3() {
  return useContext(Web3Context);
}

interface Web3ProviderProps {
  children: ReactNode;
}

export default function Web3Provider({ children }: Web3ProviderProps) {
  // 使用lazy initialization避免SSR问题
  const [web3, setWeb3] = useState<Web3 | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [mounted, setMounted] = useState(false);

  // 确保组件已挂载，避免水合不匹配
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // 仅在客户端执行，避免SSR问题
    if (!mounted) return;
    
    const init = async () => {
      // 确保window和ethereum对象存在
      if (typeof window !== 'undefined' && window.ethereum) {
        try {
          const web3Instance = new Web3(window.ethereum);
          setWeb3(web3Instance);

          // 检查是否已经连接
          const accounts = await web3Instance.eth.getAccounts();
          if (accounts.length > 0) {
            setAccount(accounts[0]);
            setIsConnected(true);
            const chainIdValue = await web3Instance.eth.getChainId();
            setChainId(Number(chainIdValue));
          }
        } catch (error) {
          console.error('Failed to get accounts:', error);
        }
      }
    };

    init();
  }, [mounted]);

  useEffect(() => {
    // 仅在客户端执行，避免SSR问题
    if (!mounted || typeof window === 'undefined' || !window.ethereum) return;
    
    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        setIsConnected(true);
      } else {
        setAccount(null);
        setIsConnected(false);
      }
    };

    const handleChainChanged = (chainIdHex: string) => {
      setChainId(Number(parseInt(chainIdHex, 16)));
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [mounted]);

  const connectWallet = async () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts',
        });
        
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          setIsConnected(true);
          
          if (web3) {
            const chainIdValue = await web3.eth.getChainId();
            setChainId(Number(chainIdValue));
          }
        }
      } catch (error) {
        console.error('Failed to connect wallet:', error);
      }
    } else {
      console.error('Please install MetaMask!');
      alert('Please install MetaMask to use this application!');
    }
  };

  // 如果组件尚未挂载，返回无状态的Provider，避免水合问题
  if (!mounted) {
    return <Web3Context.Provider value={defaultContextValue}>{children}</Web3Context.Provider>;
  }

  const value = {
    web3,
    account,
    chainId,
    connectWallet,
    isConnected
  };

  return (
    <Web3Context.Provider value={value}>{children}</Web3Context.Provider>
  );
}
