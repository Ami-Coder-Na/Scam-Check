import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, User, Phone, MapPin, Eye, EyeOff, ArrowRight, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

export default function AuthPage() {
    const { lang } = useLang();
    const { login, register } = useAuth();
    const navigate = useNavigate();

    const [mode, setMode] = useState('login');
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({ name: '', location: '', identifier: '', phone: '', password: '', password_confirmation: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const user = mode === 'login'
                ? await login(form.identifier, form.password)
                : await register({ name: form.name, phone: form.phone, password: form.password, password_confirmation: form.password_confirmation, locale: lang });
            navigate(user.is_staff ? '/admin' : '/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || (lang === 'bn' ? 'লগইন ব্যর্থ হয়েছে। তথ্য যাচাই করুন।' : 'Authentication failed. Please check your credentials.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-10 bg-gradient-to-br from-slate-50 via-teal-50/40 to-slate-100">
            <div className="w-full max-w-4xl grid md:grid-cols-5 bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-200/50 overflow-hidden">
                {/* Left Brand / Admin Info Panel */}
                <div className="md:col-span-2 bg-gradient-to-br from-teal-800 via-teal-900 to-slate-900 text-white p-8 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-teal-500/10 blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-emerald-400/10 blur-2xl pointer-events-none" />

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-teal-100 mb-6">
                            <ShieldCheck className="w-4 h-4 text-emerald-300" />
                            <span>ScamCheck BD Portal</span>
                        </div>
                        <h2 className="text-2xl font-bold leading-snug mb-3">
                            {mode === 'login'
                                ? (lang === 'bn' ? 'নিরাপদ লগইন ও অ্যাডমিন পোর্টাল' : 'Secure Login & Admin Portal')
                                : (lang === 'bn' ? 'নতুন অ্যাকাউন্ট তৈরি করুন' : 'Create Your Account')}
                        </h2>
                        <p className="text-sm text-teal-100/80 leading-relaxed">
                            {lang === 'bn'
                                ? 'প্রতারণা রিপোর্ট যাচাই, ডিসপিউট পরিচালনা এবং কমিউনিটি সুরক্ষায় আপনার অ্যাকাউন্টে প্রবেশ করুন।'
                                : 'Access your dashboard to verify scam reports, manage disputes, and keep the community safe.'}
                        </p>
                    </div>

                    <div className="relative z-10 mt-8 pt-6 border-t border-white/10 space-y-2.5 text-xs text-teal-100/80">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            <span>{lang === 'bn' ? 'অ্যাডমিন ও মডারেটর অ্যাক্সেস' : 'Admin & Moderator Access'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            <span>{lang === 'bn' ? 'এনক্রিপ্টেড সেশন সুরক্ষা' : 'Encrypted Session Protection'}</span>
                        </div>
                    </div>
                </div>

                {/* Right Form Panel */}
                <div className="md:col-span-3 p-6 sm:p-10 flex flex-col justify-center">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">
                                {mode === 'login'
                                    ? (lang === 'bn' ? 'সাইন ইন করুন' : 'Sign In')
                                    : (lang === 'bn' ? 'রেজিস্ট্রেশন করুন' : 'Register')}
                            </h1>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {mode === 'login'
                                    ? (lang === 'bn' ? 'আপনার ইমেইল বা ফোন নম্বর দিন' : 'Enter your email or phone number')
                                    : (lang === 'bn' ? 'নিচের তথ্যগুলো পূরণ করুন' : 'Fill in your details below')}
                            </p>
                        </div>
                        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-medium">
                            <button
                                type="button"
                                onClick={() => { setMode('login'); setError(''); }}
                                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                            >
                                {lang === 'bn' ? 'লগইন' : 'Login'}
                            </button>
                            <button
                                type="button"
                                onClick={() => { setMode('register'); setError(''); }}
                                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                            >
                                {lang === 'bn' ? 'রেজিস্টার' : 'Register'}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5">
                            <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                        {mode === 'login' ? (
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                                    {lang === 'bn' ? 'ফোন নম্বর বা ইমেইল' : 'Phone Number or Email'}
                                </label>
                                <div className="relative">
                                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        required
                                        type="text"
                                        placeholder={lang === 'bn' ? 'admin@scamcheck.bd বা 017XXXXXXXX' : 'admin@scamcheck.bd or 017XXXXXXXX'}
                                        value={form.identifier}
                                        onChange={(e) => setForm({ ...form, identifier: e.target.value })}
                                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 outline-none transition text-sm"
                                    />
                                </div>
                            </div>
                        ) : (
                            <>
                                <div>
                                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                                        {lang === 'bn' ? 'পূর্ণ নাম' : 'Full Name'}
                                    </label>
                                    <div className="relative">
                                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        <input
                                            required
                                            type="text"
                                            placeholder={lang === 'bn' ? 'আপনার নাম' : 'Your full name'}
                                            value={form.name}
                                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                                            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 outline-none transition text-sm"
                                        />
                                    </div>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700 mb-1.5">
                                            {lang === 'bn' ? 'ঠিকানা / জেলা' : 'Location / District'}
                                        </label>
                                        <div className="relative">
                                            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                            <input
                                                required
                                                type="text"
                                                placeholder={lang === 'bn' ? 'ঢাকা' : 'Dhaka'}
                                                value={form.location}
                                                onChange={(e) => setForm({ ...form, location: e.target.value })}
                                                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 outline-none transition text-sm"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700 mb-1.5">
                                            {lang === 'bn' ? 'ফোন নম্বর' : 'Phone Number'}
                                        </label>
                                        <div className="relative">
                                            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                            <input
                                                required
                                                type="tel"
                                                placeholder="017XXXXXXXX"
                                                value={form.phone}
                                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 outline-none transition text-sm"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1.5">
                                {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                            </label>
                            <div className="relative">
                                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    required
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 outline-none transition text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        {mode === 'register' && (
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                                    {lang === 'bn' ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm Password'}
                                </label>
                                <div className="relative">
                                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        required
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        value={form.password_confirmation}
                                        onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
                                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 outline-none transition text-sm"
                                    />
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                        >
                            <span>
                                {loading
                                    ? (lang === 'bn' ? 'অপেক্ষা করুন...' : 'Signing in...')
                                    : mode === 'login'
                                        ? (lang === 'bn' ? 'লগইন করুন' : 'Sign In')
                                        : (lang === 'bn' ? 'অ্যাকাউন্ট খুলুন' : 'Create Account')}
                            </span>
                            {!loading && <ArrowRight className="w-4 h-4" />}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
