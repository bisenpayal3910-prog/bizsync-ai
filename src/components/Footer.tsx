import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full py-6 mt-auto border-t border-card-border bg-card/40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-zinc-400">
        <div>
          <span className="font-semibold text-zinc-200">BizSync AI</span> &copy; 2026. All rights reserved.
        </div>
        <div className="flex items-center gap-2">
          <span>Developed by:</span>
          <span className="font-semibold text-accent-purple">Candidate (Fullstack Developer)</span>
        </div>
        <div className="flex gap-4 items-center">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-accent-purple transition-colors duration-200"
          >
            GitHub Profile
          </a>
          <span className="text-zinc-600">|</span>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-accent-blue transition-colors duration-200"
          >
            LinkedIn Profile
          </a>
        </div>
      </div>
    </footer>
  );
}
