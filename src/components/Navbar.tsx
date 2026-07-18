'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Calendar, Star, LineChart, LayoutDashboard, User, Shield } from 'lucide-react';
import { useToast } from './Toast';

interface UserSession {
  id: string;
  email: string;
  name: string;
  role: string;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [user, setUser] = useState<UserSession | null>(null);

  useEffect(() => {
    // Fetch session details
    fetch('/api/auth/me')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Not authenticated');
      })
      .then((data) => {
        if (data.authenticated) {
          setUser(data.user);
        }
      })
      .catch(() => {
        // Redirection handled by middleware, but clear user state
        setUser(null);
      });
  }, [pathname]);

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        showToast('Logged out successfully', 'success');
        router.push('/login');
        router.refresh();
      } else {
        showToast('Failed to log out', 'error');
      }
    } catch (error) {
      showToast('Error during logout', 'error');
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['OWNER', 'MANAGER', 'STAFF'] },
    { name: 'Appointments', path: '/appointments', icon: Calendar, roles: ['OWNER', 'MANAGER', 'STAFF'] },
    { name: 'Reviews', path: '/reviews', icon: Star, roles: ['OWNER', 'MANAGER', 'STAFF'] },
    { name: 'Campaign Studio', path: '/campaigns', icon: LineChart, roles: ['OWNER', 'MANAGER'] },
  ];

  const getRoleBadgeColor = (role?: string) => {
    switch (role) {
      case 'OWNER':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'MANAGER':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      default:
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-card-border bg-card/65 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-accent-purple to-accent-pink flex items-center justify-center font-bold text-lg text-white shadow-lg shadow-accent-purple/20 transition-transform group-hover:scale-105">
            B
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent group-hover:text-white transition-colors">
            BizSync <span className="text-accent-purple">AI</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            const hasAccess = user ? item.roles.includes(user.role) : true;

            if (!hasAccess) {
              return (
                <div
                  key={item.path}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-zinc-600 cursor-not-allowed select-none"
                  title="Requires Owner or Manager role"
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.name}</span>
                  <Shield className="w-3. h-3" />
                </div>
              );
            }

            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-accent-purple/10 text-accent-purple border border-accent-purple/20'
                    : 'text-zinc-300 hover:bg-zinc-800/50 hover:text-white border border-transparent'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User profile & Actions */}
        <div className="flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-2 bg-zinc-900/80 px-3 py-1.5 rounded-full border border-zinc-800 text-xs">
              <User className="w-3.5 h-3.5 text-zinc-400" />
              <span className="font-medium text-zinc-200 max-w-[100px] truncate">{user.name}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getRoleBadgeColor(user.role)}`}>
                {user.role}
              </span>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="flex items-center justify-center p-2 rounded-md text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all duration-200 cursor-pointer"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
