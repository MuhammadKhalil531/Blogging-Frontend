import { Link } from 'react-router-dom';

const METAMASK_URL = 'https://metamask.io/download/';
const PHANTOM_URL = 'https://phantom.app/download';

export function InstallWalletPage() {
  return (
    <div className="animate-fade-in mx-auto max-w-lg">
      <h1 className="font-display text-2xl font-bold text-white">Wallet required</h1>
      <p className="mt-2 text-slate-400">
        Earning tools require a browser wallet to pay and unlock access. Install one of the following:
      </p>
      <div className="mt-8 flex flex-col gap-4">
        <a
          href={METAMASK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-4 rounded-2xl border border-orange-500/30 bg-orange-500/10 p-5 transition hover:border-orange-500/50 hover:bg-orange-500/20"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-500/20">
            <svg viewBox="0 0 40 40" className="h-7 w-7" fill="none">
              <path d="M36.011 3.333L22.5 13.456 24.733 8.09 36.011 3.333z" fill="#E17726"/>
              <path d="M4 3.333l13.378 10.167-2.29-5.411L4 3.333z" fill="#E27625"/>
            </svg>
          </div>
          <div>
            <p className="font-semibold text-orange-300">MetaMask</p>
            <p className="text-sm text-slate-500">Ethereum & EVM wallet</p>
          </div>
          <span className="ml-auto text-sm text-orange-400">Install →</span>
        </a>
        <a
          href={PHANTOM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-4 rounded-2xl border border-purple-500/30 bg-purple-500/10 p-5 transition hover:border-purple-500/50 hover:bg-purple-500/20"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-500/20">
            <svg viewBox="0 0 128 128" className="h-7 w-7" fill="none">
              <path d="M94.2 128H33.8C15.1 128 0 112.9 0 94.2V33.8C0 15.1 15.1 0 33.8 0h60.4C112.9 0 128 15.1 128 33.8v60.4c0 18.7-15.1 33.8-33.8 33.8z" fill="url(#phantom-install-a)"/>
              <defs>
                <linearGradient id="phantom-install-a" x1="64" y1="0" x2="64" y2="128" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#534BB1"/>
                  <stop offset="1" stopColor="#551BF9"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div>
            <p className="font-semibold text-purple-300">Phantom</p>
            <p className="text-sm text-slate-500">Solana & multi-chain wallet</p>
          </div>
          <span className="ml-auto text-sm text-purple-400">Install →</span>
        </a>
      </div>
      <p className="mt-6 text-xs text-slate-500">
        After installing, refresh this page or go back to Earning Tools and try again.
      </p>
      <Link
        to="/tools"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/15"
      >
        ← Back to Earning Tools
      </Link>
    </div>
  );
}
