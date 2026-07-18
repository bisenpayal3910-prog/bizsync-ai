'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useToast } from '@/components/Toast';
import { Star, Calendar, MessageSquare, TrendingUp, Sparkles, RefreshCw, AlertCircle, ArrowUpRight, BarChart3 } from 'lucide-react';
import Link from 'next/link';

interface DashboardMetrics {
  totalReviews: number;
  avgRating: number;
  pendingReviews: number;
  confirmedAppts: number;
  activeCampaigns: number;
  sentimentStats: {
    POSITIVE: number;
    NEUTRAL: number;
    NEGATIVE: number;
  };
  revenueEstimation: number;
}

export default function DashboardPage() {
  const { showToast } = useToast();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [advice, setAdvice] = useState<string[]>([]);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [userRole, setUserRole] = useState<string>('STAFF');

  const fetchDashboardData = async () => {
    setLoadingMetrics(true);
    try {
      // 1. Fetch Session to get user role
      const meRes = await fetch('/api/auth/me');
      if (meRes.ok) {
        const meData = await meRes.ok ? await meRes.json() : null;
        if (meData?.user) setUserRole(meData.user.role);
      }

      // 2. Fetch Reviews & Appointments to calculate dashboard metrics
      const [reviewsRes, apptsRes, campaignsRes] = await Promise.all([
        fetch('/api/reviews'),
        fetch('/api/appointments'),
        fetch('/api/campaigns').catch(() => null) // Staff might get 403, handle gracefully
      ]);

      const reviews = reviewsRes.ok ? await reviewsRes.json() : [];
      const appointments = apptsRes.ok ? await apptsRes.json() : [];
      const campaigns = campaignsRes && campaignsRes.ok ? await campaignsRes.json() : [];

      // Calculate aggregates
      const totalReviews = reviews.length;
      const avgRating = totalReviews > 0 ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / totalReviews : 5;
      const pendingReviews = reviews.filter((r: any) => r.status === 'PENDING').length;
      
      const confirmedAppts = appointments.filter((a: any) => a.status === 'CONFIRMED' || a.status === 'RESCHEDULED').length;
      const activeCampaigns = campaigns.filter((c: any) => c.status === 'ACTIVE').length;

      // Sentiment distribution
      const sentimentStats = { POSITIVE: 0, NEUTRAL: 0, NEGATIVE: 0 };
      reviews.forEach((r: any) => {
        if (r.sentiment === 'POSITIVE') sentimentStats.POSITIVE++;
        else if (r.sentiment === 'NEGATIVE') sentimentStats.NEGATIVE++;
        else sentimentStats.NEUTRAL++;
      });

      // Simple mock revenue estimation ($150 per confirmed appt)
      const revenueEstimation = confirmedAppts * 150;

      setMetrics({
        totalReviews,
        avgRating,
        pendingReviews,
        confirmedAppts,
        activeCampaigns,
        sentimentStats,
        revenueEstimation
      });

    } catch (error) {
      showToast('Error loading dashboard metrics', 'error');
    } finally {
      setLoadingMetrics(false);
    }
  };

  const fetchAIRecommendations = async () => {
    setLoadingAdvice(true);
    try {
      const res = await fetch('/api/advisor');
      if (res.ok) {
        const data = await res.json();
        setAdvice(data.recommendations);
      } else {
        setAdvice(['AI advisor recommendations are temporarily unavailable.']);
      }
    } catch (e) {
      setAdvice(['Failed to load advisor suggestions. Please check your internet connection.']);
    } finally {
      setLoadingAdvice(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchAIRecommendations();
  }, []);

  // Sentiment percentages
  const getSentimentPercent = (val: number) => {
    if (!metrics || metrics.totalReviews === 0) return 0;
    return Math.round((val / metrics.totalReviews) * 100);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col relative">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Business Overview</h1>
            <p className="text-zinc-400 text-sm mt-1">Real-time performance and AI-driven recommendations.</p>
          </div>
          
          <button
            onClick={() => {
              fetchDashboardData();
              fetchAIRecommendations();
              showToast('Data refreshed', 'success');
            }}
            className="self-start md:self-center flex items-center gap-2 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 px-4 py-2 rounded-lg text-sm transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Dashboard
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Star Rating */}
          <div className="glass-card rounded-xl p-6 border border-zinc-800 flex items-center justify-between hover:scale-[1.01] transition-transform">
            <div>
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Average Review Rating</p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-extrabold">{loadingMetrics ? '...' : metrics?.avgRating.toFixed(1)}</span>
                <span className="text-sm text-zinc-500">/ 5.0</span>
              </div>
              {!loadingMetrics && metrics && (
                <div className="flex items-center gap-0.5 mt-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.round(metrics.avgRating) ? 'text-amber-400 fill-amber-400' : 'text-zinc-600'
                      }`}
                    />
                  ))}
                  <span className="text-xs text-zinc-400 ml-1.5">{metrics.totalReviews} total</span>
                </div>
              )}
            </div>
            <div className="w-12 h-12 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Star className="w-6 h-6 text-amber-400 fill-amber-400/20" />
            </div>
          </div>

          {/* Card 2: Bookings */}
          <div className="glass-card rounded-xl p-6 border border-zinc-800 flex items-center justify-between hover:scale-[1.01] transition-transform">
            <div>
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Confirmed Bookings</p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-extrabold">{loadingMetrics ? '...' : metrics?.confirmedAppts}</span>
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-0.5">
                  Active
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-2">Scheduled services load</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-400" />
            </div>
          </div>

          {/* Card 3: Campaigns */}
          <div className="glass-card rounded-xl p-6 border border-zinc-800 flex items-center justify-between hover:scale-[1.01] transition-transform">
            <div>
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Active Campaigns</p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-extrabold">
                  {loadingMetrics ? '...' : userRole === 'STAFF' ? 'N/A' : metrics?.activeCampaigns}
                </span>
                <span className="text-xs text-zinc-500">running</span>
              </div>
              <p className="text-xs text-zinc-500 mt-2">
                {userRole === 'STAFF' ? 'Requires Manager role' : 'Marketing outreach active'}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-400" />
            </div>
          </div>

          {/* Card 4: Revenue Estimate */}
          <div className="glass-card rounded-xl p-6 border border-zinc-800 flex items-center justify-between hover:scale-[1.01] transition-transform">
            <div>
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Estimated Revenue</p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-extrabold">
                  ${loadingMetrics ? '...' : metrics?.revenueEstimation.toLocaleString()}
                </span>
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-0.5">
                  +$450 <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-2">Based on scheduled bookings</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
        </div>

        {/* Main Section Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* SVG Analytics Charts (Col-span 2) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Chart 1: Revenue Trend Custom SVG */}
            <div className="glass-card rounded-xl p-6 border border-zinc-800">
              <h2 className="text-lg font-bold mb-4">Estimated Bookings Trend</h2>
              <div className="w-full h-64 bg-zinc-900/40 rounded-lg p-4 flex flex-col justify-between border border-zinc-800 relative">
                {/* Custom SVG Line Chart */}
                <svg className="w-full h-44 mt-4" viewBox="0 0 500 100" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Filled Area */}
                  <path
                    d="M0,80 L80,75 L160,85 L240,40 L320,55 L400,20 L500,30 L500,100 L0,100 Z"
                    fill="url(#chartGradient)"
                  />
                  
                  {/* Line */}
                  <path
                    d="M0,80 L80,75 L160,85 L240,40 L320,55 L400,20 L500,30"
                    fill="none"
                    stroke="#8b5cf6"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  
                  {/* Grid Lines */}
                  <line x1="0" y1="20" x2="500" y2="20" stroke="#27272a" strokeWidth="1" strokeDasharray="5,5" />
                  <line x1="0" y1="50" x2="500" y2="50" stroke="#27272a" strokeWidth="1" strokeDasharray="5,5" />
                  <line x1="0" y1="80" x2="500" y2="80" stroke="#27272a" strokeWidth="1" strokeDasharray="5,5" />
                </svg>

                {/* X Axis Labels */}
                <div className="flex justify-between text-[10px] text-zinc-500 font-semibold px-2">
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                  <span>Sun</span>
                </div>
              </div>
            </div>

            {/* Chart 2: Sentiment Analysis Custom SVG Bars */}
            <div className="glass-card rounded-xl p-6 border border-zinc-800">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold">Review Sentiment Profile</h2>
                <Link href="/reviews" className="text-xs text-accent-purple hover:underline flex items-center gap-0.5">
                  Reviews Hub <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {loadingMetrics ? (
                <div className="h-32 flex items-center justify-center text-zinc-500">Loading sentiment data...</div>
              ) : (
                <div className="space-y-4">
                  {/* POSITIVE */}
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold text-emerald-400">Positive Sentiment</span>
                      <span className="text-zinc-400">
                        {metrics?.sentimentStats.POSITIVE} ({getSentimentPercent(metrics?.sentimentStats.POSITIVE || 0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-zinc-900 rounded-full h-3.5 overflow-hidden border border-zinc-800">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${getSentimentPercent(metrics?.sentimentStats.POSITIVE || 0)}%` }}
                      />
                    </div>
                  </div>

                  {/* NEUTRAL */}
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold text-zinc-300">Neutral Sentiment</span>
                      <span className="text-zinc-400">
                        {metrics?.sentimentStats.NEUTRAL} ({getSentimentPercent(metrics?.sentimentStats.NEUTRAL || 0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-zinc-900 rounded-full h-3.5 overflow-hidden border border-zinc-800">
                      <div
                        className="bg-zinc-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${getSentimentPercent(metrics?.sentimentStats.NEUTRAL || 0)}%` }}
                      />
                    </div>
                  </div>

                  {/* NEGATIVE */}
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold text-rose-400">Negative Sentiment</span>
                      <span className="text-zinc-400">
                        {metrics?.sentimentStats.NEGATIVE} ({getSentimentPercent(metrics?.sentimentStats.NEGATIVE || 0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-zinc-900 rounded-full h-3.5 overflow-hidden border border-zinc-800">
                      <div
                        className="bg-rose-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${getSentimentPercent(metrics?.sentimentStats.NEGATIVE || 0)}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* AI Advisor Column (Col-span 1) */}
          <div className="space-y-6">
            <div className="glass-card rounded-xl p-6 border border-zinc-800 glow-purple relative overflow-hidden flex flex-col min-h-[400px]">
              {/* Decorative light reflection */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-accent-purple/10 rounded-full blur-xl pointer-events-none" />

              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-accent-purple animate-pulse" />
                <h2 className="text-lg font-bold bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent">
                  AI Business Advisor
                </h2>
              </div>

              <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
                Strategic recommendations dynamically calculated from your current rating, bookings, and active campaigns.
              </p>

              {loadingAdvice ? (
                <div className="flex-grow flex flex-col justify-center items-center gap-3">
                  <div className="w-8 h-8 border-2 border-accent-purple/30 border-t-accent-purple rounded-full animate-spin" />
                  <span className="text-xs text-zinc-500">Consulting AI model...</span>
                </div>
              ) : (
                <div className="flex-grow space-y-4">
                  {advice.length > 0 ? (
                    advice.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex gap-3 p-3 bg-zinc-900/60 rounded-lg border border-zinc-800 text-xs text-zinc-200 leading-relaxed hover:border-zinc-700 transition-colors"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-accent-purple flex-shrink-0 mt-1.5" />
                        <span>{item}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-zinc-500 text-xs italic">No suggestions calculated. Try adding reviews.</div>
                  )}
                </div>
              )}

              <button
                onClick={fetchAIRecommendations}
                disabled={loadingAdvice}
                className="mt-6 w-full py-2 bg-accent-purple/10 hover:bg-accent-purple/20 text-accent-purple border border-accent-purple/20 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingAdvice ? 'animate-spin' : ''}`} />
                Re-Analyze Operations
              </button>
            </div>

            {/* Quick Actions Panel */}
            <div className="glass-card rounded-xl p-6 border border-zinc-800">
              <h2 className="text-md font-bold mb-4">Quick Operations</h2>
              <div className="grid grid-cols-2 gap-3 text-center">
                <Link
                  href="/appointments"
                  className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 hover:bg-zinc-850 transition-all text-xs font-semibold flex flex-col items-center gap-1.5"
                >
                  <Calendar className="w-5 h-5 text-blue-400" />
                  <span>Book Appointment</span>
                </Link>
                
                <Link
                  href="/reviews"
                  className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 hover:bg-zinc-850 transition-all text-xs font-semibold flex flex-col items-center gap-1.5"
                >
                  <MessageSquare className="w-5 h-5 text-amber-400" />
                  <span>Respond to Reviews</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
