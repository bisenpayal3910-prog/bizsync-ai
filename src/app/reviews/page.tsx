'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useToast } from '@/components/Toast';
import { Search, Star, MessageSquare, Trash2, ArrowUpRight, Check, X, ShieldAlert, Sparkles } from 'lucide-react';

interface Review {
  id: string;
  customerName: string;
  rating: number;
  content: string;
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
  status: 'PENDING' | 'REPLIED';
  replyContent?: string;
  repliedBy?: string;
  repliedAt?: string;
  createdAt: string;
}

export default function ReviewsHubPage() {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string>('STAFF');

  // Filter & Search states
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState<string>('ALL');
  const [sentimentFilter, setSentimentFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Reply modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeReview, setActiveReview] = useState<Review | null>(null);
  const [replyTone, setReplyTone] = useState<'EMPATHETIC' | 'PROFESSIONAL' | 'DEFENSIVE' | 'PROMOTIONAL'>('PROFESSIONAL');
  const [replyText, setReplyText] = useState('');
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [submittingReply, setSubmittingReply] = useState(false);

  const fetchSession = async () => {
    const res = await fetch('/api/auth/me');
    if (res.ok) {
      const data = await res.json();
      if (data.authenticated) setUserRole(data.user.role);
    }
  };

  const fetchReviews = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/reviews');
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (e) {
      showToast('Failed to load reviews', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
    fetchReviews();
  }, []);

  const openReplyModal = (review: Review) => {
    setActiveReview(review);
    setReplyText(review.replyContent || '');
    setReplyTone('PROFESSIONAL');
    setIsModalOpen(true);
  };

  const handleGenerateAIDraft = async () => {
    if (!activeReview) return;
    setGeneratingDraft(true);

    try {
      const res = await fetch('/api/reviews/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewContent: activeReview.content,
          reviewerName: activeReview.customerName,
          tone: replyTone
        })
      });

      if (res.ok) {
        const data = await res.json();
        setReplyText(data.draft);
        showToast('AI reply draft generated!', 'success');
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to generate draft', 'error');
      }
    } catch (e) {
      showToast('Error communicating with AI assistant', 'error');
    } finally {
      setGeneratingDraft(false);
    }
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReview) return;
    setSubmittingReply(true);

    try {
      const res = await fetch(`/api/reviews/${activeReview.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ replyContent: replyText })
      });

      if (res.ok) {
        showToast('Review reply saved', 'success');
        setIsModalOpen(false);
        fetchReviews();
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to save reply', 'error');
      }
    } catch (e) {
      showToast('Error saving response', 'error');
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!confirm('Are you sure you want to delete this review? This action cannot be undone.')) return;

    try {
      const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Review deleted successfully', 'success');
        fetchReviews();
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to delete review', 'error');
      }
    } catch (e) {
      showToast('Error deleting review', 'error');
    }
  };

  // Filter & Search computation
  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      review.customerName.toLowerCase().includes(search.toLowerCase()) ||
      review.content.toLowerCase().includes(search.toLowerCase());

    const matchesRating = ratingFilter === 'ALL' || review.rating === parseInt(ratingFilter);
    const matchesSentiment = sentimentFilter === 'ALL' || review.sentiment === sentimentFilter;
    const matchesStatus = statusFilter === 'ALL' || review.status === statusFilter;

    return matchesSearch && matchesRating && matchesSentiment && matchesStatus;
  });

  const getSentimentTag = (sentiment: string) => {
    switch (sentiment) {
      case 'POSITIVE':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'NEGATIVE':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-zinc-500/10 text-zinc-300 border-zinc-800';
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Review Sentiment Hub</h1>
          <p className="text-zinc-400 text-sm mt-1">Read reviews, filter by AI sentiment, and draft responses.</p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search reviewer or keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-accent-purple"
            />
            <Search className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
          </div>

          {/* Rating filter */}
          <div className="flex items-center gap-2">
            <label className="text-xs text-zinc-500 uppercase font-semibold">Stars:</label>
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm text-zinc-200 focus:outline-none focus:border-accent-purple flex-grow"
            >
              <option value="ALL">All Stars</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>

          {/* Sentiment filter */}
          <div className="flex items-center gap-2">
            <label className="text-xs text-zinc-500 uppercase font-semibold">Sentiment:</label>
            <select
              value={sentimentFilter}
              onChange={(e) => setSentimentFilter(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm text-zinc-200 focus:outline-none focus:border-accent-purple flex-grow"
            >
              <option value="ALL">All Sentiments</option>
              <option value="POSITIVE">Positive</option>
              <option value="NEUTRAL">Neutral</option>
              <option value="NEGATIVE">Negative</option>
            </select>
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-2">
            <label className="text-xs text-zinc-500 uppercase font-semibold">Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-sm text-zinc-200 focus:outline-none focus:border-accent-purple flex-grow"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending Reply</option>
              <option value="REPLIED">Replied</option>
            </select>
          </div>
        </div>

        {/* Reviews Feed */}
        {isLoading ? (
          <div className="py-20 flex justify-center items-center">
            <div className="w-8 h-8 border-2 border-accent-purple/30 border-t-accent-purple rounded-full animate-spin" />
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="py-20 border border-dashed border-zinc-800 rounded-xl text-center text-zinc-500 text-sm">
            No reviews found matching filters.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReviews.map((review) => (
              <div
                key={review.id}
                className="glass-card rounded-xl border border-zinc-800 p-6 flex flex-col justify-between gap-6 hover:border-zinc-700 transition-colors"
              >
                <div className="flex flex-col md:flex-row md:justify-between items-start md:items-center gap-4">
                  {/* Customer Info & Star ratings */}
                  <div>
                    <h3 className="font-bold text-lg text-zinc-100">{review.customerName}</h3>
                    <div className="flex items-center gap-1 mt-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < review.rating ? 'text-amber-400 fill-amber-400' : 'text-zinc-700'
                          }`}
                        />
                      ))}
                      <span className="text-xs text-zinc-500 ml-2">
                        {new Date(review.createdAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Sentiment & Status Badges */}
                  <div className="flex gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getSentimentTag(review.sentiment)}`}>
                      {review.sentiment}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        review.status === 'REPLIED'
                          ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {review.status}
                    </span>
                  </div>
                </div>

                {/* Review Text */}
                <p className="text-zinc-200 text-sm leading-relaxed">&ldquo;{review.content}&rdquo;</p>

                {/* Response section */}
                {review.replyContent ? (
                  <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between items-center text-xs text-zinc-500">
                      <span className="font-semibold text-zinc-300">
                        Response from {review.repliedBy || 'Owner'}
                      </span>
                      <span>
                        {review.repliedAt &&
                          new Date(review.repliedAt).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                      </span>
                    </div>
                    <p className="text-zinc-300 text-xs leading-relaxed italic">&ldquo;{review.replyContent}&rdquo;</p>
                  </div>
                ) : (
                  <div className="text-xs text-zinc-500 italic">No response drafted yet.</div>
                )}

                {/* Actions */}
                <div className="flex justify-between items-center pt-4 border-t border-zinc-900/50">
                  {userRole !== 'STAFF' ? (
                    <button
                      onClick={() => openReplyModal(review)}
                      className="flex items-center gap-1.5 text-xs text-accent-purple font-semibold hover:underline cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      {review.replyContent ? 'Edit Response' : 'Draft Response'}
                    </button>
                  ) : (
                    <div className="flex items-center gap-1 text-[11px] text-zinc-600">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Staff is read-only</span>
                    </div>
                  )}

                  {userRole === 'OWNER' && (
                    <button
                      onClick={() => handleDeleteReview(review.id)}
                      className="p-1.5 bg-zinc-900 border border-zinc-800 hover:border-rose-500/20 text-zinc-400 hover:text-rose-400 rounded transition-colors cursor-pointer"
                      title="Delete Customer Review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* AI Reply Modal */}
        {isModalOpen && activeReview && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl p-6 relative">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-xl font-bold mb-4">Draft Review Reply</h2>

              {/* Review Snippet */}
              <div className="p-4 bg-zinc-900 rounded-lg border border-zinc-850 mb-6 text-xs text-zinc-300">
                <span className="font-bold text-zinc-100 block mb-1">
                  {activeReview.customerName} ({activeReview.rating} Stars)
                </span>
                &ldquo;{activeReview.content}&rdquo;
              </div>

              {/* AI generator controller */}
              <div className="bg-gradient-to-r from-accent-purple/10 to-accent-pink/10 border border-accent-purple/20 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-1.5 mb-3 text-accent-purple">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider">AI Copilot Reply Generator</span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  {(['PROFESSIONAL', 'EMPATHETIC', 'DEFENSIVE', 'PROMOTIONAL'] as const).map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => setReplyTone(tone)}
                      className={`py-2 px-3 border rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        replyTone === tone
                          ? 'bg-accent-purple/15 text-accent-purple border-accent-purple/30'
                          : 'bg-zinc-900 border-zinc-850 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {tone}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleGenerateAIDraft}
                  disabled={generatingDraft}
                  className="w-full py-2 bg-gradient-to-r from-accent-purple to-accent-pink hover:scale-[1.01] text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-transform cursor-pointer"
                >
                  {generatingDraft ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Generate AI Draft
                    </>
                  )}
                </button>
              </div>

              {/* Edit text Form */}
              <form onSubmit={handleSubmitReply} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Review Reply Content
                  </label>
                  <textarea
                    required
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type or generate a response..."
                    rows={4}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 px-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-accent-purple"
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
                    disabled={submittingReply}
                    className="px-4 py-2 bg-gradient-to-r from-accent-purple to-accent-pink hover:scale-[1.01] text-white rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-transform cursor-pointer shadow-lg shadow-accent-purple/20"
                  >
                    {submittingReply ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        Save Response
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
