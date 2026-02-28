import React from 'react';
import { Clock, CreditCard, ShieldCheck, RefreshCw, AlertCircle, Home, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';
import vetLogo from '../images/Vet forum india logo final.svg';

export const PaymentPolicy: React.FC = () => {
    return (
        <div className="min-h-screen bg-slate-50">
            {/* Simple Public Navbar */}
            <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 md:px-8 h-20 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 group">
                    <img src={vetLogo} alt="Logo" className="h-10 transition-transform group-hover:scale-105" />
                </Link>
                <div className="flex items-center gap-4">
                    <Link to="/" className="text-slate-500 hover:text-slate-900 font-bold text-sm flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-slate-50 transition-all">
                        <Home size={18} /> <span className="hidden sm:inline">Home</span>
                    </Link>
                    <Link to="/login" className="bg-[#0065bd] text-white font-black text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-blue-100 hover:bg-[#004a8b] transition-all flex items-center gap-2">
                        <LogIn size={18} /> Login
                    </Link>
                </div>
            </nav>

            <div className="py-12 px-4 md:px-8">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 text-blue-600 font-bold text-xs uppercase tracking-widest mb-4">
                            <ShieldCheck size={14} /> Security & Transparency
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">
                            Payment <span className="text-blue-600">Policy</span>
                        </h1>
                        <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-2xl mx-auto">
                            Everything you need to know about consultation fees, cancellations, and our commitment to fair refunds.
                        </p>
                    </div>

                    {/* Policy Sections */}
                    <div className="grid gap-8">
                        {/* Section 1: Consultation Fees */}
                        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                            <div className="flex items-start gap-6">
                                <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-blue-100">
                                    <CreditCard className="text-white" size={28} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800 mb-3">1. Consultation Fees & Payments</h2>
                                    <p className="text-slate-600 leading-relaxed mb-4">
                                        All consultation fees are set by the specialists and are clearly displayed before booking. Payments are processed securely via our integrated payment gateway.
                                    </p>
                                    <ul className="space-y-3">
                                        <li className="flex items-center gap-3 text-sm text-slate-500 font-bold">
                                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div> Pre-payment is required to confirm a video consultation.
                                        </li>
                                        <li className="flex items-center gap-3 text-sm text-slate-500 font-bold">
                                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div> We support Credit/Debit Cards, UPI, and Net Banking.
                                        </li>
                                        <li className="flex items-center gap-3 text-sm text-slate-500 font-bold">
                                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div> Invoices are automatically generated and sent to your profile.
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Cancellation & Rescheduling */}
                        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                            <div className="flex items-start gap-6">
                                <div className="w-14 h-14 bg-orange-500 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-orange-100">
                                    <Clock className="text-white" size={28} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800 mb-3">2. Cancellation & Rescheduling</h2>
                                    <p className="text-slate-600 leading-relaxed mb-4">
                                        We understand that plans can change. You can reschedule or cancel your appointment through the Consultations dashboard.
                                    </p>
                                    <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100">
                                        <p className="text-orange-800 text-sm font-black flex items-center gap-2">
                                            <AlertCircle size={16} /> 2-Hour Window
                                        </p>
                                        <p className="text-orange-600 text-xs mt-1 font-bold">
                                            Rescheduling is free up to 2 hours before the start time. Cancellations within less than 2 hours may incur a small convenience fee.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Refund Policy */}
                        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                            <div className="flex items-start gap-6">
                                <div className="w-14 h-14 bg-green-500 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-green-100">
                                    <RefreshCw className="text-white" size={28} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800 mb-3">3. Refund Policy</h2>
                                    <p className="text-slate-600 leading-relaxed mb-4">
                                        Refunds are issued based on the following criteria to ensure fairness for both users and veterinarians.
                                    </p>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="p-4 bg-slate-50 rounded-2xl">
                                            <p className="text-slate-800 text-sm font-black mb-1">Full Refund</p>
                                            <p className="text-slate-500 text-xs font-semibold">If the veterinarian cancels or doesn't join the call within 10 minutes.</p>
                                        </div>
                                        <div className="p-4 bg-slate-50 rounded-2xl">
                                            <p className="text-slate-800 text-sm font-black mb-1">Technical Failure</p>
                                            <p className="text-slate-500 text-xs font-semibold">If chronic platform issues prevent the call from occurring.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Note */}
                    <div className="mt-16 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                        Last Updated: February 2026 • Vet Forum India Platform
                    </div>
                </div>
            </div>
        </div>
    );
};
