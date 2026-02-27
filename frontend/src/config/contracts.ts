// 合约地址配置

// 本地开发地址（使用Hardhat本地网络）
export const LOCAL_CONTRACTS = {
  POLYU_TOKEN: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
  DEX: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
};

// 测试网地址
export const TESTNET_CONTRACTS = {
  // 将来部署到测试网后更新这些地址
  POLYU_TOKEN: '',
  DEX: '',
};

// 主网地址
export const MAINNET_CONTRACTS = {
  // 将来部署到主网后更新这些地址
  POLYU_TOKEN: '',
  DEX: '',
};

// 获取当前环境的合约地址
export const getContractAddresses = () => {
  // 根据环境变量选择适当的合约地址
  if (process.env.NEXT_PUBLIC_NETWORK === 'testnet') {
    return TESTNET_CONTRACTS;
  } else if (process.env.NEXT_PUBLIC_NETWORK === 'mainnet') {
    return MAINNET_CONTRACTS;
  }
  
  // 默认使用本地开发地址
  return LOCAL_CONTRACTS;
}; 