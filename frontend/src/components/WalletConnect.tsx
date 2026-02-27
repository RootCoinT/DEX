'use client';

import React from 'react';
import useWeb3 from '@/hooks/useWeb3';
import Image from 'next/image';

export default function WalletConnect() {
  const { account, connectWallet, isConnected, connecting, error } = useWeb3();

  // 格式化地址，显示前6位和后4位
  const formatAddress = (address: string): string => {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return (
    <div className="relative">
      {isConnected && account ? (
        <button 
          className="btn btn-primary flex items-center space-x-2 transform hover:rotate-1"
          title={account}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 8H4V6C4 4.89543 4.89543 4 6 4H18C19.1046 4 20 4.89543 20 6V8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M18 12V16M18 20V16M18 16H14M18 16H22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="2" y="8" width="20" height="12" rx="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>{formatAddress(account)}</span>
        </button>
      ) : (
        <button 
          className="btn btn-primary flex items-center space-x-2 transform hover:-rotate-1"
          onClick={connectWallet}
          disabled={connecting}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 8H4V6C4 4.89543 4.89543 4 6 4H18C19.1046 4 20 4.89543 20 6V8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M18 12V16M18 20V16M18 16H14M18 16H22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="2" y="8" width="20" height="12" rx="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>{connecting ? '连接中...' : '连接钱包'}</span>
        </button>
      )}
      {error && <p className="text-red-500 text-sm mt-1 animate-bounce">{error.message}</p>}
    </div>
  );
}
