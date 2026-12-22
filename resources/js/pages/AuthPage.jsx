import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

export default function AuthPage() {
    const { lang } = useLang();
    const { login, register } = useAuth();
    const navigate = useNavigate();

    const [mode, setMode] = useState('login');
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
            setError(err.response?.data?.message || 'Authentication failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto px-4 py-12">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-2.5 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-900">
                            {mode === 'login'
                                ? (lang === 'bn' ? 'অ্যাকাউন্টে লগইন করুন' : 'Sign In to ScamCheck BD')
                                : (lang === 'bn' ? 'নতুন অ্যাকাউন্ট তৈরি করুন' : 'Create an Account')}
                        </h1>
                        <p className="text-xs text-slate-500">Check • Report • Stay Safe</p>
                    </div>
                </div>

                {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                    {mode === 'login' ? (
                        <input
                            required
                            type="text"
                            placeholder={lang === 'bn' ? 'ফোন নম্বর বা ইমেইল *' : 'Phone Number or Email *'}
                            value={form.identifier}
                            onChange={(e) => setForm({ ...form, identifier: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                        />
                    ) : (
                        <>
                            <input
                                required
                                type="text"
                                placeholder={lang === 'bn' ? 'পূর্ণ নাম *' : 'Full Name *'}
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                            />
                            <input
                                required
                                type="text"
                                placeholder={lang === 'bn' ? 'ঠিকানা / জেলা *' : 'Location / District *'}
                                value={form.location}
                                onChange={(e) => setForm({ ...form, location: e.target.value })}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                            />
                            <input
                                required
                                type="tel"
                                placeholder={lang === 'bn' ? 'ফোন নম্বর (যেমন: 017XXXXXXXX) *' : 'Phone Number (e.g. 017XXXXXXXX) *'}
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                            />
                        </>
                    )}
                    <input required type="password" placeholder={lang === 'bn' ? 'পাসওয়ার্ড *' : 'Password *'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                    {mode === 'register' && (
                        <input required type="password" placeholder={lang === 'bn' ? 'পাসওয়ার্ড নিশ্চিত করুন *' : 'Confirm Password *'} value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                    )}

                    <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm cursor-pointer">
                        {loading ? '...' : mode === 'login' ? (lang === 'bn' ? 'লগইন' : 'Login') : (lang === 'bn' ? 'রেজিস্টার' : 'Register')}
                    </button>
                </form>

                <div className="mt-4 text-center text-xs text-slate-600">
                    {mode === 'login' ? (
                        <button type="button" onClick={() => setMode('register')} className="text-teal-700 font-semibold hover:underline cursor-pointer">
                            {lang === 'bn' ? 'নতুন অ্যাকাউন্ট খুলুন' : 'Need an account? Register'}
                        </button>
                    ) : (
                        <button type="button" onClick={() => setMode('login')} className="text-teal-700 font-semibold hover:underline cursor-pointer">
                            {lang === 'bn' ? 'ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন করুন' : 'Already registered? Login'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
