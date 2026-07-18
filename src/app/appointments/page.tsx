'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useToast } from '@/components/Toast';
import { Plus, Search, Calendar, User, Clock, Trash2, Edit2, Check, AlertCircle, X } from 'lucide-react';

interface Appointment {
  id: string;
  customerName: string;
  customerEmail: string;
  serviceType: string;
  dateTime: string;
  status: 'CONFIRMED' | 'RESCHEDULED' | 'CANCELLED';
  assignedStaff: string;
  notes?: string;
  createdAt: string;
}

export default function AppointmentsPage() {
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string>('STAFF');
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  // Form modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppt, setEditingAppt] = useState<Appointment | null>(null);
  
  // Form fields
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [assignedStaff, setAssignedStaff] = useState('Emma Chen');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'CONFIRMED' | 'RESCHEDULED' | 'CANCELLED'>('CONFIRMED');
  const [submitting, setSubmitting] = useState(false);

  const fetchSession = async () => {
    const res = await fetch('/api/auth/me');
    if (res.ok) {
      const data = await res.json();
      if (data.authenticated) setUserRole(data.user.role);
    }
  };

  const fetchAppointments = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/appointments');
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      }
    } catch (e) {
      showToast('Failed to load appointments', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
    fetchAppointments();
  }, []);

  const openAddModal = () => {
    setEditingAppt(null);
    setCustomerName('');
    setCustomerEmail('');
    setServiceType('');
    setDateTime('');
    setAssignedStaff('Emma Chen');
    setNotes('');
    setStatus('CONFIRMED');
    setIsModalOpen(true);
  };

  const openEditModal = (appt: Appointment) => {
    setEditingAppt(appt);
    setCustomerName(appt.customerName);
    setCustomerEmail(appt.customerEmail);
    setServiceType(appt.serviceType);
    
    // Format date string to match input datetime-local format: YYYY-MM-DDTHH:MM
    const date = new Date(appt.dateTime);
    const tzOffset = date.getTimezoneOffset() * 60000; // in ms
    const localISOTime = new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
    
    setDateTime(localISOTime);
    setAssignedStaff(appt.assignedStaff);
    setNotes(appt.notes || '');
    setStatus(appt.status);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      customerName,
      customerEmail,
      serviceType,
      dateTime: new Date(dateTime).toISOString(),
      assignedStaff,
      notes,
      status: editingAppt ? status : 'CONFIRMED'
    };

    try {
      const url = editingAppt ? `/api/appointments/${editingAppt.id}` : '/api/appointments';
      const method = editingAppt ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        showToast(editingAppt ? 'Appointment updated' : 'Appointment booked successfully', 'success');
        
        if (data.conflictDetected) {
          showToast(data.conflictDetail, 'info');
        }
        
        setIsModalOpen(false);
        fetchAppointments();
      } else {
        showToast(data.error || 'Failed to submit', 'error');
      }
    } catch (err) {
      showToast('An error occurred', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this appointment?')) return;

    try {
      const res = await fetch(`/api/appointments/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Appointment deleted', 'success');
        fetchAppointments();
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to delete', 'error');
      }
    } catch (e) {
      showToast('Error deleting appointment', 'error');
    }
  };

  // Filter & Search appointments list
  const filteredAppointments = appointments.filter((appt) => {
    const matchesSearch =
      appt.customerName.toLowerCase().includes(search.toLowerCase()) ||
      appt.serviceType.toLowerCase().includes(search.toLowerCase()) ||
      appt.assignedStaff.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || appt.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'RESCHEDULED':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default: // CANCELLED
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Smart Scheduler</h1>
            <p className="text-zinc-400 text-sm mt-1">Book customer visits, assign staff, and check for conflicts.</p>
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 bg-gradient-to-r from-accent-purple to-accent-pink hover:scale-[1.01] transition-transform text-white px-4 py-2.5 rounded-lg text-sm font-semibold cursor-pointer shadow-lg shadow-accent-purple/20"
          >
            <Plus className="w-4 h-4" />
            Book Appointment
          </button>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search customer, service or staff..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-accent-purple"
            />
            <Search className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
          </div>

          {/* Status Filter */}
          <div className="flex gap-2">
            {['ALL', 'CONFIRMED', 'RESCHEDULED', 'CANCELLED'].map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  statusFilter === filter
                    ? 'bg-accent-purple/10 text-accent-purple border-accent-purple/30'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Appointments List Grid */}
        {isLoading ? (
          <div className="py-20 flex justify-center items-center">
            <div className="w-8 h-8 border-2 border-accent-purple/30 border-t-accent-purple rounded-full animate-spin" />
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="py-20 border border-dashed border-zinc-800 rounded-xl text-center text-zinc-500 text-sm">
            No appointments found matching filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAppointments.map((appt) => (
              <div
                key={appt.id}
                className="glass-card rounded-xl border border-zinc-800 p-5 hover:border-zinc-700 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Customer Info & Status */}
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-bold text-md text-zinc-100">{appt.customerName}</h3>
                      <p className="text-xs text-zinc-500">{appt.customerEmail}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusStyle(appt.status)}`}>
                      {appt.status}
                    </span>
                  </div>

                  {/* Service Detail */}
                  <div className="p-3 bg-zinc-900/60 rounded-lg border border-zinc-800 text-xs font-medium text-zinc-200">
                    {appt.serviceType}
                  </div>

                  {/* Schedule details */}
                  <div className="space-y-2 text-xs text-zinc-400">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" />
                      <span>
                        {new Date(appt.dateTime).toLocaleDateString([], {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        at{' '}
                        {new Date(appt.dateTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-zinc-500" />
                      <span>Assigned to: <span className="text-zinc-200 font-semibold">{appt.assignedStaff}</span></span>
                    </div>
                  </div>

                  {appt.notes && (
                    <div className="text-xs text-zinc-500 bg-zinc-950/40 p-2.5 rounded border border-zinc-900 italic">
                      &ldquo;{appt.notes}&rdquo;
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-zinc-900">
                  <button
                    onClick={() => openEditModal(appt)}
                    className="p-2 bg-zinc-900 border border-zinc-800 rounded hover:border-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                    title="Edit Details"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {(userRole === 'OWNER' || userRole === 'MANAGER') && (
                    <button
                      onClick={() => handleDelete(appt.id)}
                      className="p-2 bg-zinc-900 border border-zinc-800 rounded hover:border-rose-500/20 text-zinc-400 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Delete Appointment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create/Edit Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl p-6 relative">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-xl font-bold mb-6">
                {editingAppt ? 'Edit Appointment' : 'Book New Appointment'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Customer Name</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-accent-purple"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Customer Email</label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="jane@example.com"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-accent-purple"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Service Description</label>
                  <input
                    type="text"
                    required
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    placeholder="e.g. Premium Auto Detailing"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-accent-purple"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Date & Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={dateTime}
                      onChange={(e) => setDateTime(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-100 focus:outline-none focus:border-accent-purple"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Assign Staff</label>
                    <select
                      value={assignedStaff}
                      onChange={(e) => setAssignedStaff(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-100 focus:outline-none focus:border-accent-purple"
                    >
                      <option value="Emma Chen">Emma Chen (Dental Specialist)</option>
                      <option value="Alex Rivera">Alex Rivera (Auto Lead Tech)</option>
                      <option value="Sarah Jenkins">Sarah Jenkins (Lawn Designer)</option>
                    </select>
                  </div>
                </div>

                {editingAppt && (
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Booking Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-100 focus:outline-none focus:border-accent-purple"
                    >
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="RESCHEDULED">RESCHEDULED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Internal Notes</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Specific requests, gate codes, sensitivities..."
                    rows={3}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-accent-purple"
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
                    className="px-4 py-2 bg-gradient-to-r from-accent-purple to-accent-pink hover:scale-[1.01] transition-transform text-white rounded-lg text-sm font-semibold flex items-center gap-1.5 cursor-pointer shadow-lg shadow-accent-purple/20"
                  >
                    {submitting ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        {editingAppt ? 'Save Changes' : 'Book Slot'}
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
