'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useToast } from '@/components/Toast';
import { Plus, Send, Mail, MessageSquare, Share2, Sparkles, Trash2, Check, X, ShieldAlert, BarChart3 } from 'lucide-react';

interface Campaign {
  id: string;
  title: string;
  goal: string;
  platform: 'EMAIL' | 'SMS' | 'SOCIAL';
  audience: string;
  generatedCopy?: string;
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED';
  metrics?: string; // JSON String
  createdAt: string;
}

export default function CampaignsPage() {
  const { showToast } = useToast();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string>('MANAGER');

  // Modal controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [generatingCopy, setGeneratingCopy] = useState(false);

  // Form fields
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState('');
  const [platform, setPlatform] = useState<'EMAIL' | 'SMS' | 'SOCIAL'>('EMAIL');
  const [audience, setAudience] = useState('');
  const [generatedCopy, setGeneratedCopy] = useState('');

  const fetchSession = async () => {
    const res = await fetch('/api/auth/me');
    if (res.ok) {
      const data = await res.json();
      if (data.authenticated) setUserRole(data.user.role);
    }
  };

  const fetchCampaigns = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/campaigns');
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data);
      }
    } catch (e) {
      showToast('Failed to load campaigns', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
    fetchCampaigns();
  }, []);

  const openCreateModal = () => {
    setTitle('');
    setGoal('');
    setPlatform('EMAIL');
    setAudience('');
    setGeneratedCopy('');
    setIsModalOpen(true);
  };

  const handleGenerateCopy = async () => {
    if (!title || !goal || !audience) {
      showToast('Please fill out Title, Goal, and Audience to generate AI copy', 'info');
      return;
    }
    setGeneratingCopy(true);

    try {
      const res = await fetch('/api/campaigns/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, goal, platform, audience })
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedCopy(data.copy);
        showToast('AI marketing copy generated!', 'success');
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to generate copy', 'error');
      }
    } catch (e) {
      showToast('Error communicating with copywriting AI', 'error');
    } finally {
      setGeneratingCopy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      title,
      goal,
      platform,
      audience,
      generatedCopy,
      status: 'DRAFT'
    };

    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast('Campaign draft created successfully', 'success');
        setIsModalOpen(false);
        fetchCampaigns();
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to create campaign', 'error');
      }
    } catch (err) {
      showToast('An error occurred', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLaunch = async (id: string) => {
    try {
      const res = await fetch(`/api/campaigns/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ACTIVE' })
      });

      if (res.ok) {
        showToast('Campaign launched! Performance metrics simulated.', 'success');
        fetchCampaigns();
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to launch campaign', 'error');
      }
    } catch (e) {
      showToast('Error launching campaign', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this campaign?')) return;

    try {
      const res = await fetch(`/api/campaigns/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Campaign deleted successfully', 'success');
        fetchCampaigns();
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to delete campaign', 'error');
      }
    } catch (e) {
      showToast('Error deleting campaign', 'error');
    }
  };

  const getPlatformIcon = (plat: string) => {
    switch (plat) {
      case 'EMAIL':
        return <Mail className="w-4 h-4 text-blue-400" />;
      case 'SMS':
        return <MessageSquare className="w-4 h-4 text-emerald-400" />;
      default:
        return <Share2 className="w-4 h-4 text-purple-400" />;
    }
  };

  const parseMetrics = (metricsStr?: string) => {
    if (!metricsStr) return null;
    try {
      return JSON.parse(metricsStr) as { sent: number; opened: number; clicked: number; converted: number };
    } catch (e) {
      return null;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Campaign Studio</h1>
            <p className="text-zinc-400 text-sm mt-1">Design marketing campaigns and write copies with AI.</p>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 bg-gradient-to-r from-accent-purple to-accent-pink hover:scale-[1.01] transition-transform text-white px-4 py-2.5 rounded-lg text-sm font-semibold cursor-pointer shadow-lg shadow-accent-purple/20"
          >
            <Plus className="w-4 h-4" />
            Create Campaign
          </button>
        </div>

        {/* Campaigns Feed */}
        {isLoading ? (
          <div className="py-20 flex justify-center items-center">
            <div className="w-8 h-8 border-2 border-accent-purple/30 border-t-accent-purple rounded-full animate-spin" />
          </div>
        ) : campaigns.length === 0 ? (
          <div className="py-20 border border-dashed border-zinc-800 rounded-xl text-center text-zinc-500 text-sm">
            No marketing campaigns found. Click &ldquo;Create Campaign&rdquo; to get started.
          </div>
        ) : (
          <div className="space-y-6">
            {campaigns.map((camp) => {
              const metrics = parseMetrics(camp.metrics);
              const ctr = metrics && metrics.opened > 0 ? ((metrics.clicked / metrics.opened) * 100).toFixed(1) : '0';
              const convRate = metrics && metrics.clicked > 0 ? ((metrics.converted / metrics.clicked) * 100).toFixed(1) : '0';

              return (
                <div
                  key={camp.id}
                  className="glass-card rounded-xl border border-zinc-800 p-6 hover:border-zinc-700 transition-colors flex flex-col lg:flex-row gap-6 justify-between"
                >
                  {/* Text Details */}
                  <div className="flex-grow space-y-4 max-w-2xl">
                    <div className="flex items-start md:items-center gap-3 flex-wrap">
                      <h3 className="font-extrabold text-lg text-zinc-100">{camp.title}</h3>
                      <div className="flex gap-1.5 items-center bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-full text-xs">
                        {getPlatformIcon(camp.platform)}
                        <span className="font-medium text-zinc-300">{camp.platform}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          camp.status === 'ACTIVE'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : camp.status === 'COMPLETED'
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                            : 'bg-zinc-850 text-zinc-400 border-zinc-800'
                        }`}
                      >
                        {camp.status}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <p className="text-zinc-400">
                        <span className="font-semibold text-zinc-300">Goal:</span> {camp.goal}
                      </p>
                      <p className="text-zinc-400">
                        <span className="font-semibold text-zinc-300">Audience:</span> {camp.audience}
                      </p>
                    </div>

                    {camp.generatedCopy && (
                      <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-4 font-mono text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap">
                        {camp.generatedCopy}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-4 pt-4 border-t border-zinc-900/50">
                      {camp.status === 'DRAFT' && (
                        <button
                          onClick={() => handleLaunch(camp.id)}
                          className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold hover:underline cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                          Launch Campaign
                        </button>
                      )}

                      {userRole === 'OWNER' && (
                        <button
                          onClick={() => handleDelete(camp.id)}
                          className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-rose-400 font-semibold transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Simulated Metrics Panel */}
                  {metrics && (
                    <div className="lg:w-80 bg-zinc-900/40 border border-zinc-850 rounded-xl p-5 space-y-4 flex flex-col justify-between">
                      <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-semibold border-b border-zinc-900 pb-2.5">
                        <BarChart3 className="w-4 h-4 text-purple-400" />
                        <span>OUTREACH PERFORMANCE</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-900">
                          <span className="text-[10px] text-zinc-500 font-semibold block uppercase">Sent</span>
                          <span className="text-lg font-bold text-zinc-200">{metrics.sent}</span>
                        </div>
                        <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-900">
                          <span className="text-[10px] text-zinc-500 font-semibold block uppercase">Opened</span>
                          <span className="text-lg font-bold text-zinc-200">{metrics.opened}</span>
                        </div>
                        <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-900">
                          <span className="text-[10px] text-zinc-500 font-semibold block uppercase">Clicks (CTR)</span>
                          <span className="text-sm font-extrabold text-zinc-200">
                            {metrics.clicked} <span className="text-[10px] text-zinc-500 font-medium">({ctr}%)</span>
                          </span>
                        </div>
                        <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-900">
                          <span className="text-[10px] text-zinc-500 font-semibold block uppercase">Conversions</span>
                          <span className="text-sm font-extrabold text-emerald-400">
                            {metrics.converted} <span className="text-[10px] text-zinc-500 font-medium">({convRate}%)</span>
                          </span>
                        </div>
                      </div>

                      <div className="text-[10px] text-zinc-500 text-center leading-relaxed">
                        Metrics are mock values simulated automatically post-launch to evaluate dashboard health.
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Create Campaign Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl p-6 relative">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-xl font-bold mb-6">Create New Campaign</h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Campaign Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Spring Brake Inspection discount"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-accent-purple"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Outreach Channel</label>
                    <select
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value as any)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-100 focus:outline-none focus:border-accent-purple"
                    >
                      <option value="EMAIL">EMAIL Campaign</option>
                      <option value="SMS">SMS Sequence</option>
                      <option value="SOCIAL">SOCIAL Blast</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Target Audience</label>
                    <input
                      type="text"
                      required
                      value={audience}
                      onChange={(e) => setAudience(e.target.value)}
                      placeholder="e.g. Inactive users (last 6m)"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-accent-purple"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Campaign Goal</label>
                  <textarea
                    required
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="Describe what you want this campaign to achieve..."
                    rows={2}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-accent-purple"
                  />
                </div>

                {/* AI Generator Button */}
                <div className="bg-gradient-to-r from-accent-purple/10 to-accent-pink/10 border border-accent-purple/20 rounded-xl p-4">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5 text-accent-purple">
                      <Sparkles className="w-4 h-4 animate-pulse" />
                      <span className="text-xs font-bold uppercase tracking-wider">AI Copilot Copywriter</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleGenerateCopy}
                      disabled={generatingCopy}
                      className="px-3 py-1.5 bg-gradient-to-r from-accent-purple to-accent-pink hover:scale-[1.01] text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-transform"
                    >
                      {generatingCopy ? (
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3" />
                          Generate Copy
                        </>
                      )}
                    </button>
                  </div>

                  <textarea
                    value={generatedCopy}
                    onChange={(e) => setGeneratedCopy(e.target.value)}
                    placeholder="Generated copy will appear here. You can manually edit it as well."
                    rows={4}
                    className="w-full bg-zinc-900/60 border border-zinc-800 rounded-lg py-2 px-3 font-mono text-xs text-zinc-300 focus:outline-none focus:border-accent-purple"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-zinc-900 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 rounded-lg text-sm transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 bg-gradient-to-r from-accent-purple to-accent-pink hover:scale-[1.01] text-white rounded-lg text-sm font-semibold flex items-center gap-1.5 cursor-pointer shadow-lg shadow-accent-purple/20"
                  >
                    {submitting ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        Save Draft
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
