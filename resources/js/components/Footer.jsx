import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Send, Mail, ChevronRight } from 'lucide-react';
import { useLang } from '../context/LanguageContext';
import api from '../lib/api';

export default function Footer() {
    const { lang, t } = useLang();
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('');

    const handleSubscribe = async (e) => {
        e.preventDefault();
        if (!email) return;
        try {
            await api.post('/newsletter/subscribe', { email, locale: lang });
            setStatus(t('subscribe_success'));
            setEmail('');
        } catch {
            setStatus(lang === 'bn' ? 'সঠিক ইমেইল দিন।' : 'Please enter a valid email.');
        }
    };

    const linkCls = 'inline-flex items-center gap-1.5 text-slate-300 hover:text-teal-300 transition-colors group';

    return (
        <footer className="bg-gradient-to-b from-[#072538] to-[#041521] text-slate-300 mt-16 border-t-2 border-teal-500/40">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
                {/* Brand Column */}
                <div className="lg:col-span-4 space-y-4">
                    <div className="flex items-center gap-3 text-white">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-700 flex items-center justify-center shadow-md">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                        <div>
                            <div className="font-bold text-lg tracking-tight">{t('brand')}</div>
                            <div className="text-[11px] text-teal-300 font-medium">{t('tagline')}</div>
                        </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed max-w-sm">
                        {lang === 'bn'
                            ? 'অনলাইনের প্রতারণা, ভুয়া ব্যবসা ও বিভিন্ন ধরনের জালিয়াতি প্রতিরোধে বাংলাদেশের একটি কমিউনিটি-ভিত্তিক সচেতনতা ও যাচাইকরণ প্ল্যাটফর্ম।'
                            : 'A community-driven scam reporting and awareness platform helping citizens in Bangladesh verify before transacting.'}
                    </p>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-300">
                        <Mail className="w-3.5 h-3.5 text-teal-400" />
                        <span>support@scamcheckbd.org</span>
                    </div>
                </div>

                {/* Quick Links */}
                <div className="lg:col-span-2">
                    <h4 className="text-sm font-bold text-white mb-4">
                        {lang === 'bn' ? 'দ্রুত লিংক' : 'Quick Links'}
                    </h4>
                    <ul className="space-y-2.5 text-xs">
                        {[
                            { to: '/', label: t('nav_home') },
                            { to: '/search', label: t('nav_reports') },
                            { to: '/report', label: t('nav_submit') },
                            { to: '/categories', label: t('nav_categories') },
                            { to: '/blog', label: t('nav_blog') },
                            { to: '/track', label: t('nav_track') },
                        ].map((item) => (
                            <li key={item.to}>
                                <Link to={item.to} className={linkCls}>
                                    <ChevronRight className="w-3 h-3 text-teal-500 transition-transform group-hover:translate-x-0.5" />
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Legal & Policies */}
                <div className="lg:col-span-2">
                    <h4 className="text-sm font-bold text-white mb-4">
                        {lang === 'bn' ? 'গুরুত্বপূর্ণ নীতিমালা' : 'Legal & Policies'}
                    </h4>
                    <ul className="space-y-2.5 text-xs">
                        {[
                            { to: '/about', label: t('nav_about') },
                            { to: '/legal#terms', label: lang === 'bn' ? 'ব্যবহারের শর্তাবলি' : 'Terms of Service' },
                            { to: '/legal#privacy', label: lang === 'bn' ? 'গোপনীয়তা নীতি' : 'Privacy Policy' },
                            { to: '/legal#guidelines', label: lang === 'bn' ? 'কমিউনিটি নির্দেশিকা' : 'Community Guidelines' },
                            { to: '/legal#disclaimer', label: lang === 'bn' ? 'দায়মুক্তি ও আপিল নীতি' : 'Disclaimer & Takedown' },
                        ].map((item) => (
                            <li key={item.to}>
                                <Link to={item.to} className={linkCls}>
                                    <ChevronRight className="w-3 h-3 text-teal-500 transition-transform group-hover:translate-x-0.5" />
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Newsletter Card */}
                <div className="lg:col-span-4">
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-xs">
                        <h4 className="text-sm font-bold text-white mb-1.5">{t('newsletter_title')}</h4>
                        <p className="text-xs text-slate-300 mb-4 leading-relaxed">{t('newsletter_desc')}</p>
                        <form onSubmit={handleSubscribe} className="flex gap-2">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={t('email_placeholder')}
                                required
                                className="w-full px-3.5 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-400"
                            />
                            <button
                                type="submit"
                                className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold shrink-0 transition cursor-pointer"
                                aria-label="Subscribe"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </form>
                        {status && <p className="text-xs text-teal-300 mt-2.5 font-medium">{status}</p>}
                    </div>
                </div>
            </div>

            <div className="border-t border-white/10 bg-[#031019] py-5 px-4 text-center text-xs text-slate-300">
                <p className="max-w-4xl mx-auto mb-1.5 text-slate-300 leading-relaxed">{t('disclaimer_short')}</p>
                <p className="text-slate-400">© {new Date().getFullYear()} ScamCheck BD. All rights reserved.</p>
            </div>
        </footer>
    );
}
