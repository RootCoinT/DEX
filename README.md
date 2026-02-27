# Implementation of a DEX

## Presentation Time
**Date:** 16 Apr 2025  
**Time:** 18:30 - 21:20  

## Report Due
**Due Date:** TBD (Maybe one week after the final exam)

## Project Requirements

### 1. Blockchain Platform
- Ethereum, or other you prefer

### 2. Select a Proper Testnet
- Sepolia (public testnet), Hardhat (local testnet), or other you prefer

### 3. Basic Functionalities
- Integrate Web3 wallet, like MetaMask
- Token exchange, at least two types of ERC-20 tokens
- A UI interface:
  - Select liquidity pool (if AMM)
  - Select token to exchange
  - Enter amount to exchange
  - Show transaction records

### 4. Basic Functionalities (cont'd)
- If LOB (on-chain):
  - Limited price order and market price order
  - Show depth and orders
  - Implement how the bids and asks are matched
- If AMM:
  - Curve AMM or others
  - Add/remove liquidity
  - Exchange fees

### 5. Bonus Functionalities
- Cross-chain
- Advanced data analytics, like history price, volume, Candlestick chart

## Project Structure

```
dex-project/
│
├── README.md                   # 项目说明文档
├── package.json                # 项目依赖和脚本
├── .gitignore                  # Git忽略文件
├── .env                        # 环境变量配置（已加入.gitignore）
├── .env.example                # 环境变量示例
│
├── contracts/                  # 智能合约目录
│   ├── tokens/                 # 代币合约
│   │   └── PolyUToken.sol      # 示例代币PolyUToken
│   │   
│   ├── dex/                    # 交易所合约
│   │   ├── AMM.sol             # 自动做市商合约
│   │   ├── Liquidity.sol       # 流动性管理合约
│   │   └── DEX.sol             # 交易所核心合约
│   └── interfaces/             # 接口定义
│       ├── IERC20.sol
│       └── IDex.sol
│
├── scripts/                    # 部署和测试脚本
│   ├── deploy.js               # 部署脚本
│   ├── seed.js                 # 测试数据填充脚本
│   └── verify.js               # 合约验证脚本
│
├── test/                       # 测试文件
│   ├── amm.test.js             # AMM合约测试
│   └── tokens.test.js          # 代币合约测试
│
├── frontend/                   # 前端应用
│   ├── public/                 # 静态资源
│   │   ├── index.html
│   │   ├── favicon.ico
│   │   └── assets/
│   │       └── images/
│   ├── src/                    # 源代码
│   │   ├── App.js              # 主应用组件
│   │   ├── index.js            # 应用入口点
│   │   ├── components/         # UI组件
│   │   │   ├── Header.js
│   │   │   ├── Footer.js
│   │   │   ├── WalletConnect.js
│   │   │   ├── TokenSwap.js
│   │   │   ├── LiquidityPool.js
│   │   │   ├── TradeHistory.js
│   │   │   └── Charts/
│   │   │       ├── PriceChart.js
│   │   │       └── VolumeChart.js
│   │   ├── pages/              # 页面组件
│   │   │   ├── Home.js
│   │   │   ├── Swap.js
│   │   │   ├── Pool.js
│   │   │   └── Analytics.js
│   │   ├── hooks/              # 自定义React钩子
│   │   │   ├── useWeb3.js
│   │   │   ├── useContract.js
│   │   │   └── useTokenBalance.js
│   │   ├── contexts/           # React上下文
│   │   │   ├── Web3Context.js
│   │   │   └── DexContext.js
│   │   ├── utils/              # 工具函数
│   │   │   ├── formatters.js
│   │   │   ├── calculations.js
│   │   │   └── constants.js
│   │   ├── abis/               # 合约ABI
│   │   └── styles/             # 样式文件
│   │       ├── global.css
│   │       └── components/
│   └── package.json            # 前端依赖
│
├── hardhat.config.js           # Hardhat配置
├── .solhint.json               # Solidity代码规范
├── .prettierrc                 # 代码格式化配置
│
└── docs/                       # 项目文档
    ├── architecture.md         # 架构文档
    ├── smart-contracts.md      # 合约文档
    ├── api.md                  # API文档
    └── user-guide.md           # 用户指南
```

## 技术栈

### 智能合约开发
- **框架**: Hardhat
- **语言**: Solidity
- **库**: 
  - OpenZeppelin Contracts
  - Chainlink (如需预言机)

### 前端开发
- **框架**: React
- **Web3交互**: 
  - ethers.js
  - Web3Modal
- **UI库**: 
  - Chakra UI / Tailwind CSS
  - recharts / Chart.js (图表)

### 测试和部署
- **测试**: Mocha & Chai
- **网络**: 
  - 本地: Hardhat Network
  - 测试网: Sepolia