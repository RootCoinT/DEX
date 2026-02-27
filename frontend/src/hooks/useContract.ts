'use client';

import { useState, useEffect, useMemo } from 'react';
import Web3 from 'web3';
import type { Contract } from 'web3-eth-contract';
import { AbiItem } from 'web3-utils';
import DEXAbi from '@/abis/DEX.json';
import PolyUTokenAbi from '@/abis/PolyUToken.json';
import useWeb3 from './useWeb3';
import { getContractAddresses } from '@/config/contracts';

// 获取合约地址
const contractAddresses = getContractAddresses();
const POLYU_TOKEN_ADDRESS = contractAddresses.POLYU_TOKEN;
const DEX_ADDRESS = contractAddresses.DEX;

// 自定义合约类型
type CustomContract = {
  methods: Record<string, (...args: any[]) => any>;
  [key: string]: any;
};

interface ContractHookReturn {
  polyUToken: CustomContract | null;
  dex: CustomContract | null;
  isLoading: boolean;
  error: string | null;
}

const useContract = (): ContractHookReturn => {
  const { web3, account } = useWeb3();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // 创建PolyUToken合约实例
  const polyUToken = useMemo(() => {
    if (web3 && POLYU_TOKEN_ADDRESS) {
      try {
        console.log("连接PolyUToken合约，地址:", POLYU_TOKEN_ADDRESS);
        const contract = new web3.eth.Contract(
          PolyUTokenAbi as AbiItem[],
          POLYU_TOKEN_ADDRESS
        );
        
        // 验证合约连接
        contract.methods.balanceOf("0x0000000000000000000000000000000000000000").call()
          .then(() => console.log("PolyUToken合约连接正常"))
          .catch((err: any) => console.error("PolyUToken连接验证失败:", err));
          
        return contract as unknown as CustomContract;
      } catch (err) {
        console.error('创建PolyUToken合约实例失败:', err);
        setError('创建PolyUToken合约实例失败');
        return null;
      }
    }
    return null;
  }, [web3]);

  // 创建DEX合约实例
  const dex = useMemo(() => {
    if (web3 && DEX_ADDRESS) {
      try {
        console.log("连接DEX合约，地址:", DEX_ADDRESS);
        const contract = new web3.eth.Contract(
          DEXAbi as AbiItem[],
          DEX_ADDRESS
        );
        
        // 验证合约连接
        contract.methods.getReserves().call()
          .then(() => console.log("DEX合约连接正常"))
          .catch((err: any) => console.error("DEX连接验证失败:", err));
          
        return contract as unknown as CustomContract;
      } catch (err) {
        console.error('创建DEX合约实例失败:', err);
        setError('创建DEX合约实例失败');
        return null;
      }
    }
    return null;
  }, [web3]);

  // 当合约实例创建完成后，更新加载状态
  useEffect(() => {
    if (web3) {
      if (polyUToken && dex) {
        setIsLoading(false);
      } else {
        setIsLoading(true);
      }
    }
  }, [web3, polyUToken, dex]);

  return {
    polyUToken,
    dex,
    isLoading,
    error
  };
};

export default useContract;



