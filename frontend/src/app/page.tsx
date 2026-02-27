'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow">
        <section className="py-20 relative overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-10">
            <svg width="100%" height="100%" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
              <path d="M500,320 Q600,200 700,300 T900,300 T1000,220" fill="none" stroke="var(--color-primary)" strokeWidth="6" />
              <path d="M0,400 Q100,300 200,400 T400,500 T600,400" fill="none" stroke="var(--color-secondary)" strokeWidth="6" />
              <path d="M400,700 Q500,600 600,700 T800,800 T1000,700" fill="none" stroke="var(--color-accent)" strokeWidth="6" />
            </svg>
          </div>
          <div className="container mx-auto px-6 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-5xl md:text-7xl mb-6 transform -rotate-1" style={{ fontFamily: 'Permanent Marker, cursive' }}>
                DoodleDEX
              </h1>
              <p className="text-2xl mb-10 transform rotate-1" style={{ fontFamily: 'Comic Neue, sans-serif' }}>
                有趣、安全、快速地交换以太坊代币，无需信任第三方
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-6">
                <Link href="/swap" className="btn btn-primary text-xl">
                  开始交易
                </Link>
                <Link href="/pool" className="btn btn-outline text-xl">
                  提供流动性
                </Link>
              </div>
            </div>
          </div>
        </section>
        
        <section className="py-16 mt-8">
          <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="doodle-card transform rotate-[-1deg]">
                <div className="absolute top-[-10px] right-[-10px] bg-primary text-white py-1 px-3 rounded-full border-2 border-black">
                  轻松交易
                </div>
                <h2 className="text-2xl mb-4 doodle-title">无需信任</h2>
                <p className="text-lg">
                  所有交易都在区块链上执行，无需信任任何中介机构，完全透明。就像你画的涂鸦一样自由！
                </p>
              </div>
              
              <div className="doodle-card transform rotate-[1deg]">
                <div className="absolute top-[-10px] right-[-10px] bg-secondary text-white py-1 px-3 rounded-full border-2 border-black">
                  省钱
                </div>
                <h2 className="text-2xl mb-4 doodle-title">低手续费</h2>
                <p className="text-lg">
                  相比传统交易所，我们的手续费更低，且全部分配给流动性提供者。每次交易都是一次小确幸！
                </p>
              </div>
              
              <div className="doodle-card transform rotate-[-0.5deg]">
                <div className="absolute top-[-10px] right-[-10px] bg-accent text-black py-1 px-3 rounded-full border-2 border-black">
                  赚钱
                </div>
                <h2 className="text-2xl mb-4 doodle-title">流动性挖矿</h2>
                <p className="text-lg">
                  通过提供流动性，赚取交易费用和额外的奖励代币。把你的资产变成会下金蛋的鹅！
                </p>
              </div>
            </div>
          </div>
        </section>
        
        <section className="py-10">
          <div className="container mx-auto px-6 text-center">
            <h2 className="text-3xl mb-8 doodle-title">支持的代币</h2>
            <div className="flex flex-wrap justify-center gap-6">
              {['ETH', 'USDT', 'USDC', 'DAI', 'WBTC', 'LINK'].map((token) => (
                <div key={token} className="border-2 border-black rounded-full px-5 py-2 bg-white shadow-md transform hover:rotate-6 transition-transform">
                  {token}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}
