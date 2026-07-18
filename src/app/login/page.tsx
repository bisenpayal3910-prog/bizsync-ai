'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogIn, Key, Sparkles, User, Shield } from 'lucide-react';
import { useToast } from '@/components/Toast';
import Footer from '@/components/Footer';

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e?: React.FormEvent, customCredentials?: { email: string }) => {
    if (e) e.preventDefault();
    setIsLoading(true);

    const loginEmail = customCredentials ? customCredentials.email : email;
    const loginPassword = customCredentials ? 'password123' : password;

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        showToast(`Welcome back, ${data.user.name}!`, 'success');
        router.push('/dashboard');
        router.refresh();
      } else {
        showToast(data.error || 'Invalid credentials', 'error');
      }
    } catch (error) {
      showToast('Something went wrong during login', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const demoAccounts = [
    { name: 'Sarah Jenkins', role: 'OWNER', email: 'owner@bizsync.com', color: 'border-rose-500/30 hover:border-rose-500 bg-rose-500/5 hover:bg-rose-500/10 text-rose-300' },
    { name: 'Alex Rivera', role: 'MANAGER', email: 'manager@bizsync.com', color: 'border-amber-500/30 hover:border-amber-500 bg-amber-500/5 hover:bg-amber-500/10 text-amber-300' },
    { name: 'Emma Chen', role: 'STAFF', email: 'staff@bizsync.com', color: 'border-blue-500/30 hover:border-blue-500 bg-blue-500/5 hover:bg-blue-500/10 text-blue-300' },
  ];

  return (
    <div className="min-h-screen flex flex-col justify-between bg-zinc-950 text-zinc-100 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent-purple/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-accent-pink/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main card */}
      <div className="flex-grow flex items-center justify-center p-4">
        <div className="w-full max-w-md glass-card rounded-2xl p-8 border border-zinc-800 shadow-2xl relative z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-accent-purple to-accent-pink flex items-center justify-center font-bold text-xl text-white shadow-xl shadow-accent-purple/20 mb-4">
              B
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              BizSync <span className="text-accent-purple">AI</span>
            </h1>
            <p className="text-zinc-400 text-sm mt-1">Local Business Digital Manager & Copilot</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@business.com"
                  required
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-accent-purple transition-all"
                />
                <User className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-accent-purple transition-all"
                />
                <Key className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-accent-purple to-accent-pink hover:from-purple-600 hover:to-pink-600 text-white rounded-lg font-semibold text-sm flex items-center justify-center gap-2 hover:scale-[1.01] transition-all cursor-pointer shadow-lg shadow-accent-purple/20"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Section */}
          <div className="mt-8 border-t border-zinc-900 pt-6">
            <div className="flex items-center gap-1.5 justify-center mb-4 text-zinc-400">
              <Sparkles className="w-3.5 h-3.5 text-accent-purple" />
              <span className="text-xs font-semibold uppercase tracking-wider">Quick Demo Login</span>
            </div>
            
            <div className="flex flex-col gap-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  onClick={() => handleLogin(undefined, { email: account.email })}
                  disabled={isLoading}
                  className={`w-full py-2.5 px-4 border text-left rounded-lg text-xs font-medium flex items-center justify-between transition-all cursor-pointer ${account.color}`}
                >
                  <div className="flex flex-col">
                    <span className="font-semibold text-zinc-100">{account.name}</span>
                    <span className="opacity-80 font-normal">{account.email}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5" />
                    <span>{account.role}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
