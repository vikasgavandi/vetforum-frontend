
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { MOCK_CONSULTATIONS, MOCK_USERS } from '../services/mockDatabase';
import { Consultation, UserRole, VetType } from '../types';
import { Calendar, Clock, Search, Filter, Video, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Consultations: React.FC = () => {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState<Consultation[]>(MOCK_CONSULTATIONS);
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'completed'>('all');
  
  // For booking modal
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedVet, setSelectedVet] = useState<string>('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingReason, setBookingReason] = useState('');

  const availableVets = MOCK_USERS.filter(u => u.role === UserRole.VET);

  const filteredConsultations = consultations.filter(c => {
    if (filter === 'all') return true;
    return c.status === filter;
  });

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const vet = availableVets.find(v => v.id === selectedVet);
    if (!vet) return;

    const newConsultation: Consultation = {
        id: `c-${Date.now()}`,
        userId: user.id,
        userName: `${user.firstName} ${user.lastName}`,
        vetId: vet.id,
        vetName: `${vet.firstName} ${vet.lastName}`,
        date: new Date(bookingDate).toISOString(),
        reason: bookingReason,
        status: 'scheduled',
        fee: 50 // Fixed fee for demo
    };

    setConsultations([...consultations, newConsultation]);
    setIsBookingOpen(false);
    // Reset form
    setSelectedVet('');
    setBookingDate('');
    setBookingReason('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900">Consultations</h1>
           <p className="text-slate-500">Manage your appointments and history.</p>
        </div>
        {user?.role === UserRole.USER && (
          <button 
            onClick={() => setIsBookingOpen(true)}
            className="mt-4 md:mt-0 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-sm font-medium transition-all"
          >
            + Book New Consultation
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-1 bg-white p-1 rounded-lg border border-slate-200 w-fit">
        {(['all', 'scheduled', 'completed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
              filter === f ? 'bg-teal-50 text-teal-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Doctor / Patient</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Date & Time</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Reason</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredConsultations.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">
                        {user?.role === UserRole.VET ? (
                            c.userName 
                        ) : (
                            <Link to={`/vet/${c.vetId}`} className="hover:text-green-600 hover:underline">
                                {c.vetName}
                            </Link>
                        )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 text-sm">
                    <div className="flex flex-col">
                        <span>{new Date(c.date).toLocaleDateString()}</span>
                        <span className="text-xs text-slate-400">{new Date(c.date).toLocaleTimeString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                        ${c.status === 'scheduled' ? 'bg-blue-100 text-blue-800' : 
                          c.status === 'completed' ? 'bg-green-100 text-green-800' : 
                          'bg-red-100 text-red-800'}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate">
                    {c.reason}
                  </td>
                  <td className="px-6 py-4">
                    {c.status === 'scheduled' ? (
                       <Link 
                        to={`/consultation/${c.id}/room`}
                        className="inline-flex items-center text-green-600 hover:text-green-800 font-medium text-sm"
                       >
                         <Video size={16} className="mr-1.5" /> Join
                       </Link>
                    ) : (
                        <button className="inline-flex items-center text-slate-500 hover:text-slate-700 font-medium text-sm">
                            <FileText size={16} className="mr-1.5" /> Summary
                        </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredConsultations.length === 0 && (
                <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                        No consultations found.
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Modal */}
      {isBookingOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Book a Consultation</h2>
            <form onSubmit={handleBook} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Select Veterinarian</label>
                    <select 
                        required
                        value={selectedVet}
                        onChange={(e) => setSelectedVet(e.target.value)}
                        className="w-full rounded-lg border-slate-300 border p-2.5 focus:ring-2 focus:ring-green-500 outline-none"
                    >
                        <option value="">-- Choose a Vet --</option>
                        {availableVets.map(v => (
                            <option key={v.id} value={v.id}>Dr. {v.lastName} ({v.specialization || 'General'})</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Date & Time</label>
                    <input 
                        type="datetime-local"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full rounded-lg border-slate-300 border p-2.5 focus:ring-2 focus:ring-green-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Reason for Visit</label>
                    <textarea 
                        required
                        rows={3}
                        value={bookingReason}
                        onChange={(e) => setBookingReason(e.target.value)}
                        className="w-full rounded-lg border-slate-300 border p-2.5 focus:ring-2 focus:ring-green-500 outline-none"
                        placeholder="Describe symptoms..."
                    />
                </div>
                <div className="pt-2 flex space-x-3">
                    <button 
                        type="button" 
                        onClick={() => setIsBookingOpen(false)}
                        className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium"
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                    >
                        Confirm Booking
                    </button>
                </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
