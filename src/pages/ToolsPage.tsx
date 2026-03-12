import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrowserProvider } from 'ethers';
import { useAuthStore } from '../store/authStore';
import {
  getEarningSites,
  getMyEarningAccess,
  purchaseEarningSite,
} from '../api/client';
import type { EarningSite } from '../types';

function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    </svg>
  );
}

function MetaMaskIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none">
      <path d="M36.011 3.333L22.5 13.456 24.733 8.09 36.011 3.333z" fill="#E17726"/>
      <path d="M4 3.333l13.378 10.167-2.29-5.411L4 3.333zM31.067 28.267l-4.267 6.534 9.134 2.512 2.623-8.99-7.49-.056zM3.378 28.333l2.612 8.978 9.122-2.512-4.256-6.466-7.478.056z" fill="#E27625"/>
      <path d="M12.878 17.433l-2.967 4.478 10.456 4.656.467-12.845-8.956 3.711zM27.133 17.433l-8.867-3.689.456 12.823 10.456-4.656-2.045-4.478zM14.667 34.8l5.589-2.689-4.845-3.778-.744 6.467zM29.333 34.8l-.744-6.467-4.833 3.778 5.577 2.689z" fill="#E27625"/>
      <path d="M34.8 34.8l-9.2-2.134.667 5.467-.089 2.667 8.622-6zM5.2 34.8l8.622 6-.09-2.667.668-5.467L5.2 34.8z" fill="#D5BFB2"/>
      <path d="M10.133 21.911l10.312 4.656-.467-2.267-9.845-4.389zM29.867 21.911l-9.845 4.389-.467 2.267 10.312-4.656z" fill="#CC6228"/>
      <path d="M22.5 13.456l2.233 10.767.5-5.2 2.4-6.267-5.133.7zM17.5 13.456l-2.4 6.267.5 5.2 2.233-10.767z" fill="#E27625"/>
      <path d="M24.733 8.09L22.5 13.456l2.4-6.267 5.133-.7-4.3-2.4zM11.467 6.489l5.133.7 2.4 6.267-2.233-5.367z" fill="#F5841F"/>
    </svg>
  );
}

function PhantomIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 128 128" fill="none">
      <path d="M94.2 128H33.8C15.1 128 0 112.9 0 94.2V33.8C0 15.1 15.1 0 33.8 0h60.4C112.9 0 128 15.1 128 33.8v60.4c0 18.7-15.1 33.8-33.8 33.8z" fill="url(#phantom-a)"/>
      <path d="M110.6 64.2H99.2c0-19.4-15.8-35.2-35.2-35.2S28.8 44.8 28.8 64.2H17.4C17.4 28.8 46.2 0 81.6 0S128 28.8 128 64.2h-17.4z" fill="url(#phantom-b)"/>
      <defs>
        <linearGradient id="phantom-a" x1="64" y1="0" x2="64" y2="128" gradientUnits="userSpaceOnUse">
          <stop stopColor="#534BB1"/>
          <stop offset="1" stopColor="#551BF9"/>
        </linearGradient>
        <linearGradient id="phantom-b" x1="72.8" y1="0" x2="72.8" y2="64.2" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff"/>
          <stop offset="1" stopColor="#fff" stopOpacity=".8"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

function WalletIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3" />
    </svg>
  );
}

type WalletConnectModalProps = {
  site: EarningSite;
  onClose: () => void;
  onSuccess: () => void;
};

function hasMetaMask(): boolean {
  return typeof window !== 'undefined' && !!(window as unknown as { ethereum?: unknown }).ethereum;
}

function hasPhantom(): boolean {
  return typeof window !== 'undefined' && !!(window as unknown as { phantom?: { solana?: unknown } }).phantom?.solana;
}

function hasWallet(): boolean {
  return hasMetaMask() || hasPhantom();
}

function WalletConnectModal({ site, onClose, onSuccess }: WalletConnectModalProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const sendRequestWithTxHash = async (txHash: string) => {
    await purchaseEarningSite(site._id, { txHash });
    setSuccess(true);
  };

  const handleMetaMaskPay = async () => {
    setError('');
    setBusy(true);
    try {
      const hasPaymentConfig = site.paymentAddress && site.paymentAmountWei;
      if (hasPaymentConfig) {
        const ethereum = (window as unknown as { ethereum?: { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> } }).ethereum;
        if (!ethereum) {
          setError('MetaMask not installed. Install the extension and try again.');
          return;
        }
        const provider = new BrowserProvider(ethereum);
        await provider.send('eth_requestAccounts', []);
        const signer = await provider.getSigner();
        const tx = await signer.sendTransaction({
          to: site.paymentAddress!,
          value: BigInt(site.paymentAmountWei!),
          gasLimit: 21000n,
        });
        const receipt = await provider.waitForTransaction(tx.hash);
        if (receipt && receipt.status === 1) {
          await sendRequestWithTxHash(receipt.hash);
        } else {
          setError('Transaction failed or was reverted.');
        }
      } else {
        await purchaseEarningSite(site._id);
        setSuccess(true);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('user rejected') || msg.includes('User denied')) {
        setError('You rejected the transaction.');
      } else {
        setError(msg || 'Payment failed. Try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePhantomPay = async () => {
    setError('');
    setBusy(true);
    try {
      await purchaseEarningSite(site._id);
      setSuccess(true);
    } catch {
      setError('Request failed. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const handlePay = (wallet: 'metamask' | 'phantom') => {
    if (wallet === 'metamask') handleMetaMaskPay();
    else handlePhantomPay();
  };

  const amountText =
    site.price === 0
      ? 'Free'
      : `${site.currency} ${typeof site.price === 'number' ? site.price.toFixed(2) : site.price}`;

  if (success) {
    return (
      <div className="fixed inset-0 z-50 flex min-h-screen items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-md" aria-hidden onClick={onClose} />
        <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 ring-2 ring-emerald-500/30">
              <svg className="h-7 w-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <h3 className="mt-5 font-display text-xl font-semibold text-white">Request sent</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Your payment has been received. You can see the earning tool in 30 mins, or once an admin approves your request.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-500"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex min-h-screen items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" aria-hidden onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20">
              <WalletIcon className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">Connect wallet & pay</h3>
              <p className="text-xs text-slate-500">Unlock: {site.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="mt-4 rounded-xl bg-gradient-to-br from-white/5 to-white/[0.02] p-4 ring-1 ring-white/10">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Amount to pay</p>
          <p className="mt-1 text-2xl font-bold text-white">{amountText}</p>
          {site.paymentAddress && site.paymentAmountWei && (
            <p className="mt-2 text-xs text-slate-500">MetaMask will open to confirm the transaction.</p>
          )}
        </div>
        <p className="mt-4 text-sm text-slate-400">Choose a wallet to complete payment:</p>
        <div className="mt-3 flex flex-col gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => handlePay('metamask')}
            className="flex items-center justify-center gap-3 rounded-xl border border-orange-500/30 bg-orange-500/10 px-4 py-3.5 text-sm font-medium text-orange-300 transition hover:border-orange-500/50 hover:bg-orange-500/20 disabled:opacity-50"
          >
            <MetaMaskIcon className="h-6 w-6 shrink-0" />
            {site.paymentAddress && site.paymentAmountWei ? 'Pay with MetaMask' : 'Request access (MetaMask)'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handlePay('phantom')}
            className="flex items-center justify-center gap-3 rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-3.5 text-sm font-medium text-purple-300 transition hover:border-purple-500/50 hover:bg-purple-500/20 disabled:opacity-50"
          >
            <PhantomIcon className="h-6 w-6 shrink-0" />
            Request access (Phantom)
          </button>
        </div>
        {error && (
          <p className="mt-3 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>
        )}
      </div>
    </div>
  );
}

export function ToolsPage() {
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const [sites, setSites] = useState<EarningSite[]>([]);
  const [accessIds, setAccessIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentModalSite, setPaymentModalSite] = useState<EarningSite | null>(null);

  useEffect(() => {
    getEarningSites()
      .then(setSites)
      .catch(() => setSites([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!token) {
      setAccessIds([]);
      return;
    }
    getMyEarningAccess()
      .then(setAccessIds)
      .catch(() => setAccessIds([]));
  }, [token]);

  const hasAccess = (id: string) => accessIds.includes(id);

  const openPaymentModal = (site: EarningSite) => {
    if (!token) return;
    if (!hasWallet()) {
      navigate('/tools/install-wallet');
      return;
    }
    setPaymentModalSite(site);
  };

  const refreshAccess = () => {
    if (!token) return;
    getMyEarningAccess()
      .then(setAccessIds)
      .catch(() => setAccessIds([]));
  };

  if (loading) {
    return (
      <div className="animate-fade-in">
        <h1 className="font-display text-2xl font-bold text-white">Earning Tools</h1>
        <p className="mt-2 text-slate-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-white">Earning Tools</h1>
      <p className="mt-1 text-slate-400">
        Curated sites and tools to make money online. Connect your wallet and pay to unlock each card.
      </p>
      {!token && (
        <p className="mt-4 rounded-lg bg-amber-500/10 px-4 py-2 text-sm text-amber-400">
          Sign in to unlock tools. Then click a card and connect your wallet to pay.
        </p>
      )}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {sites.map((site) => {
          const unlocked = hasAccess(site._id);
          const amountText =
            site.price === 0 ? 'Free' : `${site.currency} ${typeof site.price === 'number' ? site.price : site.price}`;
          return (
            <div
              key={site._id}
              role={!unlocked && token ? 'button' : undefined}
              tabIndex={!unlocked && token ? 0 : undefined}
              onClick={!unlocked && token ? () => openPaymentModal(site) : undefined}
              onKeyDown={!unlocked && token ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPaymentModal(site); } } : undefined}
              className={`glass-card rounded-2xl p-6 ${unlocked ? 'ring-1 ring-emerald-500/30' : 'opacity-95'} ${!unlocked && token ? 'cursor-pointer hover:ring-1 hover:ring-white/20' : ''}`}
            >
              {!unlocked && (
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/20 px-2.5 py-1 text-xs font-medium text-slate-400">
                    <LockIcon className="h-3.5 w-3.5" />
                    Locked
                  </span>
                  <span className="text-sm font-medium text-slate-500">{amountText}</span>
                </div>
              )}
              <h3 className="font-display text-lg font-semibold text-white">{site.title}</h3>
              <p className="mt-2 line-clamp-3 text-sm text-slate-400">
                {site.description || 'No description.'}
              </p>
              <div className="mt-4 flex items-center justify-between gap-4">
                {unlocked ? (
                  <>
                    <span className="text-sm text-slate-500">Unlocked</span>
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary text-sm"
                    >
                      Open →
                    </a>
                  </>
                ) : (
                  <>
                    <span className="text-sm font-medium text-slate-500">{amountText}</span>
                    <button
                      type="button"
                      disabled={!token}
                      onClick={(e) => { e.stopPropagation(); openPaymentModal(site); }}
                      className="flex items-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-400 transition hover:bg-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <LockIcon className="h-4 w-4" />
                      Pay to unlock
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {sites.length === 0 && (
        <p className="mt-12 text-center text-slate-500">No earning tools yet. Check back later.</p>
      )}
      {paymentModalSite && (
        <WalletConnectModal
          site={paymentModalSite}
          onClose={() => setPaymentModalSite(null)}
          onSuccess={refreshAccess}
        />
      )}
    </div>
  );
}
