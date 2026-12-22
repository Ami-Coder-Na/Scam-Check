import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Send } from 'lucide-react';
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

    return (
        <footer className="bg-[#072538] text-slate-300 mt-16 border-t border-slate-800">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <div>
                    <div className="flex items-center gap-2.5 text-white mb-3">
                        <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center">
                            <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="font-bold text-base">{t('brand')}</div>
                            <div className="text-[11px] text-teal-300">{t('tagline')}</div>
                        </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'bn'
                            ? 'অনলাইনের প্রতারণা, ভুয়া ব্যবসা ও বিভিন্ন ধরনের জালিয়াতি প্রতিরোধে একটি কমিউনিটি-ভিত্তিক সচেতনতা প্ল্যাটফর্ম।'
                            : 'A community-driven scam reporting and awareness platform helping citizens verify before transacting.'}
                    </p>
                </div>

                <div>
                    <h4 className="text-sm font-semibold text-white mb-3">
                        {lang === 'bn' ? 'দ্রুত লিংক' : 'Quick Links'}
                    </h4>
                    <ul className="space-y-2 text-xs">
                        <li><Link to="/" className="hover:text-teal-300">{t('nav_home')}</Link></li>
                        <li><Link to="/search" className="hover:text-teal-300">{t('nav_reports')}</Link></li>
                        <li><Link to="/report" className="hover:text-teal-300">{t('nav_submit')}</Link></li>
                        <li><Link to="/categories" className="hover:text-teal-300">{t('nav_categories')}</Link></li>
                        <li><Link to="/blog" className="hover:text-teal-300">{t('nav_blog')}</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-sm font-semibold text-white mb-3">
                        {lang === 'bn' ? 'গুরুত্বপূর্ণ নীতিমালা' : 'Legal & Policies'}
                    </h4>
                    <ul className="space-y-2 text-xs">
                        <li><Link to="/about" className="hover:text-teal-300">{t('nav_about')}</Link></li>
                        <li><Link to="/legal#terms" className="hover:text-teal-300">{lang === 'bn' ? 'ব্যবহারের শর্তাবলি' : 'Terms of Service'}</Link></li>
                        <li><Link to="/legal#privacy" className="hover:text-teal-300">{lang === 'bn' ? 'গোপনীয়তা নীতি' : 'Privacy Policy'}</Link></li>
                        <li><Link to="/legal#guidelines" className="hover:text-teal-300">{lang === 'bn' ? 'কমিউনিটি নির্দেশিকা' : 'Community Guidelines'}</Link></li>
                        <li><Link to="/legal#disclaimer" className="hover:text-teal-300">{lang === 'bn' ? 'দায়মুক্তি ও আপিল নীতি' : 'Disclaimer & Takedown Policy'}</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-sm font-semibold text-white mb-2">{t('newsletter_title')}</h4>
                    <p className="text-xs text-slate-400 mb-3">{t('newsletter_desc')}</p>
                    <form onSubmit={handleSubscribe} className="flex gap-2">
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t('email_placeholder')}
                            required
                            className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                        <button
                            type="submit"
                            className="px-3 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white shrink-0 cursor-pointer"
                            aria-label="Subscribe"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                    {status && <p className="text-xs text-teal-300 mt-2">{status}</p>}
                </div>
            </div>

            <div className="border-t border-slate-800/80 py-4 px-4 text-center text-xs text-slate-400">
                <p className="max-w-4xl mx-auto mb-1 text-slate-400">{t('disclaimer_short')}</p>
                <p>© {new Date().getFullYear()} ScamCheck BD. All rights reserved.</p>
            </div>
        </footer>
    );
}
