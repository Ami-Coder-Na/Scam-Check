import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, PlusCircle, BookOpen, User } from 'lucide-react';
import { useLang } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function MobileBottomNav() {
    const { lang } = useLang();
    const { user } = useAuth();

    const itemClass = ({ isActive }) =>
        `flex flex-col items-center justify-center gap-0.5 py-1.5 px-2 text-[10px] font-semibold transition-colors ${
            isActive ? 'text-teal-700' : 'text-slate-500 hover:text-slate-800'
        }`;

    return (
        <nav
            aria-label="Mobile Navigation"
            className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
        >
            <div className="grid grid-cols-5 items-center h-16 max-w-md mx-auto px-1">
                <NavLink to="/" end className={itemClass}>
                    <Home className="w-5 h-5" />
                    <span>{lang === 'bn' ? 'হোম' : 'Home'}</span>
                </NavLink>

                <NavLink to="/search" className={itemClass}>
                    <Search className="w-5 h-5" />
                    <span>{lang === 'bn' ? 'খুঁজুন' : 'Search'}</span>
                </NavLink>

                <NavLink
                    to="/report"
                    className="flex flex-col items-center justify-center -mt-5"
                >
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-600 to-cyan-700 text-white shadow-lg flex items-center justify-center border-4 border-white active:scale-95 transition-transform">
                        <PlusCircle className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold text-teal-800 mt-0.5">
                        {lang === 'bn' ? 'রিপোর্ট' : 'Report'}
                    </span>
                </NavLink>

                <NavLink to="/blog" className={itemClass}>
                    <BookOpen className="w-5 h-5" />
                    <span>{lang === 'bn' ? 'সতর্কতা' : 'Alerts'}</span>
                </NavLink>

                <NavLink to={user ? '/dashboard' : '/login'} className={itemClass}>
                    <User className="w-5 h-5" />
                    <span>{user ? (lang === 'bn' ? 'প্রোফাইল' : 'Profile') : (lang === 'bn' ? 'লগইন' : 'Login')}</span>
                </NavLink>
            </div>
        </nav>
    );
}
