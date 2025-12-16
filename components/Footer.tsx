import React from 'react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="text-center py-6 mt-12 border-t border-slate-200">
      <p className="text-sm text-slate-500">
        © {currentYear} JoyLab. All rights reserved.
      </p>
      <div className="text-sm text-slate-500 mt-2 flex justify-center items-center gap-x-4">
        <a 
          href="https://blog.naver.com/joy014" 
          target="_blank" 
          rel="noopener noreferrer"
          className="hover:text-indigo-600 transition-colors"
        >
          Blog
        </a>
        <span className="text-slate-300">|</span>
        <a 
          href="https://www.threads.net/@ohbeopseok" 
          target="_blank" 
          rel="noopener noreferrer"
          className="hover:text-indigo-600 transition-colors"
        >
          Threads
        </a>
      </div>
    </footer>
  );
};

export default Footer;
