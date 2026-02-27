'use client';

import Link from 'next/link';
import WalletConnect from './WalletConnect';

export default function Header() {
  return (
    <header className="py-4 px-6 border-b-2 border-black relative z-10">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-10">
          <Link href="/" className="text-3xl doodle-title text-primary rotate-[-2deg] hover:rotate-[2deg] transition-transform">
            DoodleDEX
          </Link>
          
          <nav className="hidden md:flex space-x-8">
            <Link 
              href="/swap" 
              className="text-xl hover:text-primary relative after:content-[''] after:absolute after:w-full after:h-[3px] after:bg-primary after:bottom-[-5px] after:left-0 after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-bottom-right hover:after:origin-bottom-left"
            >
              Swap
            </Link>
            <Link 
              href="/pool" 
              className="text-xl hover:text-primary relative after:content-[''] after:absolute after:w-full after:h-[3px] after:bg-primary after:bottom-[-5px] after:left-0 after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-bottom-right hover:after:origin-bottom-left"
            >
              Liquidity
            </Link>
            <Link 
              href="/analytics" 
              className="text-xl hover:text-primary relative after:content-[''] after:absolute after:w-full after:h-[3px] after:bg-primary after:bottom-[-5px] after:left-0 after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-bottom-right hover:after:origin-bottom-left"
            >
              Analytics
            </Link>
            <Link 
              href="/cross-chain" 
              className="text-xl hover:text-primary relative after:content-[''] after:absolute after:w-full after:h-[3px] after:bg-primary after:bottom-[-5px] after:left-0 after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-bottom-right hover:after:origin-bottom-left"
            >
              Cross-Chain
            </Link>
          </nav>
        </div>
        
        <WalletConnect />
      </div>
    </header>
  );
}
