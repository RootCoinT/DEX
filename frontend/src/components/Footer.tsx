'use client';

export default function Footer() {
  return (
    <footer className="py-6 px-6 border-t-2 border-black mt-10 relative">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <p className="text-xl font-medium" style={{ fontFamily: 'Comic Neue, sans-serif' }}>
              &copy; {new Date().getFullYear()} DoodleDEX
            </p>
            <p className="text-sm mt-1 italic">Powered by imagination & blockchain</p>
          </div>
          
          <div className="flex space-x-6">
            <a 
              href="https://github.com/your-repo" 
              target="_blank" 
              rel="noopener noreferrer"
              className="relative group"
            >
              <span className="text-lg font-medium">GitHub</span>
              <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </a>
            <a 
              href="https://etherscan.io" 
              target="_blank" 
              rel="noopener noreferrer"
              className="relative group"
            >
              <span className="text-lg font-medium">Etherscan</span>
              <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </a>
            <a 
              href="#" 
              target="_blank" 
              rel="noopener noreferrer"
              className="relative group"
            >
              <span className="text-lg font-medium">Docs</span>
              <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </a>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary opacity-20"></div>
    </footer>
  );
}
