import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, Globe, Menu, X, FilePlus2, User, LogOut, LayoutDashboard, ShieldAlert } from 'lucide-react';
import { useLang } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { lang, toggleLang, t } = useLang();
    const { user, logout } = useAuth();
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const navLinkClass = ({ isActive }) =>
        `text-sm font-medium transition-colors ${
            isActive ? 'text-teal-700 font-semibold' : 'text-slate-600 hover:text-teal-700'
        }`;

    return (
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
                <Link to="/" className="flex items-center gap-2.5 shrink-0">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-cyan-800 flex items-center justify-center text-white shadow-sm">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                        <div className="text-base font-bold text-slate-900 leading-tight">{t('brand')}</div>
                        <div className="text-[11px] text-teal-700 font-medium tracking-wide">{t('tagline')}</div>
                    </div>
                </Link>

                <nav className="hidden lg:flex items-center gap-6">
                    <NavLink to="/" end className={navLinkClass}>{t('nav_home')}</NavLink>
                    <NavLink
                        to="/search"
                        className="px-3.5 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-sm font-semibold hover:bg-teal-100 transition-colors"
                    >
                        {t('nav_reports')}
                    </NavLink>
                    <NavLink to="/categories" className={navLinkClass}>{t('nav_categories')}</NavLink>
                    <NavLink to="/blog" className={navLinkClass}>{t('nav_blog')}</NavLink>
                    <NavLink to="/news" className={navLinkClass}>{t('nav_news')}</NavLink>
                </nav>

                <div className="hidden lg:flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => toggleLang()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                        <Globe className="w-3.5 h-3.5 text-teal-600" />
                        {lang === 'bn' ? 'বাংলা | EN' : 'EN | বাংলা'}
                    </button>

                    {user ? (
                        <div className="flex items-center gap-2">
                            <Link
                                to="/report"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-bold hover:bg-teal-800 shadow-xs"
                            >
                                <FilePlus2 className="w-3.5 h-3.5" />
                                {t('nav_submit')}
                            </Link>
                            {user.is_staff && (
                                <Link
                                    to="/admin"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                                >
                                    <ShieldAlert className="w-3.5 h-3.5 text-teal-400" />
                                    {t('nav_admin')}
                                </Link>
                            )}
                            <Link
                                to="/dashboard"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold hover:bg-teal-100"
                            >
                                <LayoutDashboard className="w-3.5 h-3.5" />
                                {t('nav_dashboard')}
                            </Link>
                            <button
                                onClick={handleLogout}
                                title={t('nav_logout')}
                                className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link
                                to="/login"
                                title={t('nav_login')}
                                aria-label={t('nav_login')}
                                className="p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-300 hover:bg-teal-50 transition-colors"
                            >
                                <User className="w-4 h-4" />
                            </Link>
                            <Link
                                to="/report"
                                className="inline-flex items-center gap-1.5 px-4.5 py-2.5 rounded-lg bg-teal-700 text-white text-xs font-bold hover:bg-teal-800 shadow-xs"
                            >
                                <FilePlus2 className="w-3.5 h-3.5" />
                                {t('nav_submit')}
                            </Link>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                    aria-label="Toggle Menu"
                >
                    {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {open && (
                <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2">
                    <Link to="/" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-slate-700">{t('nav_home')}</Link>
                    <Link to="/search" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-slate-700">{t('nav_reports')}</Link>
                    <Link to="/categories" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-slate-700">{t('nav_categories')}</Link>
                    <Link to="/blog" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-slate-700">{t('nav_blog')}</Link>
                    <Link to="/news" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-slate-700">{t('nav_news')}</Link>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <button onClick={() => toggleLang()} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold">
                            {lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}
                        </button>
                        {user ? (
                            <div className="flex gap-2">
                                {user.is_staff && <Link to="/admin" onClick={() => setOpen(false)} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs">{t('nav_admin')}</Link>}
                                <Link to="/dashboard" onClick={() => setOpen(false)} className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs">{t('nav_dashboard')}</Link>
                            </div>
                        ) : (
                            <Link to="/report" onClick={() => setOpen(false)} className="px-4 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold">{t('nav_submit')}</Link>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
