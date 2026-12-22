import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Bell, Bookmark, FileText, Check, User, Lock, LogOut } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';

export default function UserDashboardPage() {
    const { user, loading, logout } = useAuth();
    const { lang } = useLang();
    const navigate = useNavigate();
    const [tab, setTab] = useState('reports');
    const [confirmLogout, setConfirmLogout] = useState(false);
    const [reports, setReports] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [pwForm, setPwForm] = useState({ current_password: '', password: '', password_confirmation: '' });
    const [pwMsg, setPwMsg] = useState('');
    const [pwErr, setPwErr] = useState('');

    useEffect(() => {
        if (!user) return;
        api.get('/my/reports').then((res) => setReports(res.data.reports?.data || [])).catch(() => {});
        api.get('/my/bookmarks').then((res) => setBookmarks(res.data.bookmarks || [])).catch(() => {});
        api.get('/notifications').then((res) => setNotifications(res.data.notifications || [])).catch(() => {});
    }, [user]);

    if (!loading && !user) return <Navigate to="/login" replace />;

    const markAllRead = async () => {
        await api.post('/notifications/read-all');
        setNotifications((list) => list.map((n) => ({ ...n, read_at: new Date().toISOString() })));
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPwMsg('');
        setPwErr('');
        try {
            const { data } = await api.post('/auth/change-password', pwForm);
            setPwMsg(lang === 'bn' ? 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!' : data.message);
            setPwForm({ current_password: '', password: '', password_confirmation: '' });
        } catch (err) {
            setPwErr(err.response?.data?.message || 'Failed to update password.');
        }
    };

    return (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        {lang === 'bn' ? 'আমার ড্যাশবোর্ড' : 'My Dashboard'}
                    </h1>
                    <p className="text-xs text-slate-500">{user?.name} ({user?.email})</p>
                    {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                <div className="flex items-center gap-2.5">
                    <Link to="/report" className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold">
                        + {lang === 'bn' ? 'নতুন রিপোর্ট' : 'New Report'}
                    </Link>
                    <button
                        type="button"
                        onClick={() => setConfirmLogout(true)}
                        className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                        <LogOut className="w-3.5 h-3.5" />
                        {lang === 'bn' ? 'লগআউট' : 'Logout'}
                    </button>
                </div>
                {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>

            {/* User Info & Stats Summary */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
                <div className="sm:col-span-2 flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                        <User className="w-6 h-6" />
                        {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                    <div className="text-xs">
                        <div className="text-base font-bold text-slate-900">{user?.name}</div>
                        <div className="text-slate-600">{user?.phone || user?.email}</div>
                        {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                    {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                <div className="bg-slate-50 rounded-xl p-3 text-center">
                    <div className="text-xl font-extrabold text-teal-700">{reports.length}</div>
                    <div className="text-[11px] font-medium text-slate-600">{lang === 'bn' ? 'মোট রিপোর্ট করেছেন' : 'Total Reports'}</div>
                    {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                <div className="bg-slate-50 rounded-xl p-3 text-center">
                    <div className="text-xl font-extrabold text-slate-900">{bookmarks.length}</div>
                    <div className="text-[11px] font-medium text-slate-600">{lang === 'bn' ? 'সংরক্ষিত রিপোর্ট' : 'Saved Reports'}</div>
                    {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>

            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2 text-xs font-semibold">
                <button onClick={() => setTab('reports')} className={`px-4 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${tab === 'reports' ? 'bg-teal-50 text-teal-800' : 'text-slate-600'}`}>
                    <FileText className="w-4 h-4" /> {lang === 'bn' ? 'আমার রিপোর্ট' : 'My Reports'} ({reports.length})
                </button>
                <button onClick={() => setTab('bookmarks')} className={`px-4 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${tab === 'bookmarks' ? 'bg-teal-50 text-teal-800' : 'text-slate-600'}`}>
                    <Bookmark className="w-4 h-4" /> {lang === 'bn' ? 'সংরক্ষিত' : 'Bookmarks'} ({bookmarks.length})
                </button>
                <button onClick={() => setTab('notifications')} className={`px-4 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${tab === 'notifications' ? 'bg-teal-50 text-teal-800' : 'text-slate-600'}`}>
                    <Bell className="w-4 h-4" /> {lang === 'bn' ? 'নোটিফিকেশন' : 'Notifications'} ({notifications.filter((n) => !n.read_at).length})
                </button>
                <button onClick={() => setTab('password')} className={`px-4 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${tab === 'password' ? 'bg-teal-50 text-teal-800' : 'text-slate-600'}`}>
                    <Lock className="w-4 h-4" /> {lang === 'bn' ? 'পাসওয়ার্ড পরিবর্তন' : 'Change Password'}
                </button>
                {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>

            {tab === 'reports' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {reports.map((r) => (
                        <div key={r.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-teal-400 hover-lift transition flex flex-col justify-between group">
                            <div>
                                <div className="h-36 w-full bg-teal-50 relative overflow-hidden border-b border-slate-100">
                                    <img
                                        src={`/images/categories/${r.category?.slug || 'online-shopping-scam'}.jpg`}
                                        alt={r.entity_name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    <div className="absolute top-2.5 right-2.5">
                                        <StatusBadge status={r.status} />
                                        {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                                    {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                                <div className="p-4 space-y-2">
                                    <div className="text-[11px] font-mono text-slate-500">{r.tracking_id}</div>
                                    <div className="font-bold text-sm text-slate-900 line-clamp-2 leading-snug">{r.title}</div>
                                    {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                                {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                            <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between text-xs font-semibold">
                                {r.is_public ? (
                                    <Link to={`/reports/${r.slug}`} className="text-teal-700 hover:underline">
                                        {lang === 'bn' ? 'বিস্তারিত দেখুন →' : 'View Details →'}
                                    </Link>
                                ) : (
                                    <span className="text-slate-400">{lang === 'bn' ? 'অপেক্ষমাণ' : 'Pending'}</span>
                                )}
                                <Link to={`/track/${r.tracking_id}`} className="text-slate-600 hover:text-teal-700">
                                    {lang === 'bn' ? 'ট্র্যাক' : 'Track'}
                                </Link>
                                {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                            {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                    ))}
                    {reports.length === 0 && <p className="text-xs text-slate-500 py-6 col-span-full">{lang === 'bn' ? 'কোনো রিপোর্ট পাওয়া যায়নি।' : 'No submitted reports yet.'}</p>}
                    {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
            )}

            {tab === 'bookmarks' && (
                <div className="space-y-3">
                    {bookmarks.map((b) => (
                        <Link key={b.id} to={`/reports/${b.report.slug}`} className="block bg-white rounded-xl border border-slate-200 p-4 hover:border-teal-400">
                            <div className="font-bold text-sm text-slate-900">{b.report.title}</div>
                            <div className="text-xs text-slate-500 mt-1">{b.report.tracking_id}</div>
                        </Link>
                    ))}
                    {bookmarks.length === 0 && <p className="text-xs text-slate-500 py-6">{lang === 'bn' ? 'কোনো বুকমার্ক নেই।' : 'No saved reports yet.'}</p>}
                    {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
            )}

            {tab === 'notifications' && (
                <div className="space-y-3">
                    {notifications.length > 0 && (
                        <button onClick={markAllRead} className="text-xs text-teal-700 font-semibold inline-flex items-center gap-1 cursor-pointer">
                            <Check className="w-3.5 h-3.5" /> {lang === 'bn' ? 'সব পঠিত হিসেবে চিহ্নিত করুন' : 'Mark all as read'}
                        </button>
                    )}
                    {notifications.map((n) => (
                        <div key={n.id} className={`p-4 rounded-xl border text-xs ${n.read_at ? 'bg-white border-slate-200' : 'bg-teal-50 border-teal-200'}`}>
                            <div className="font-bold text-slate-900">{lang === 'bn' ? n.title_bn : n.title_en}</div>
                            <p className="text-slate-600 mt-1">{lang === 'bn' ? n.message_bn : n.message_en}</p>
                            {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
                    ))}
                    {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
            )}

            {tab === 'password' && (
                <form onSubmit={handleChangePassword} className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md space-y-3 text-xs">
                    <h3 className="text-sm font-bold text-slate-900">{lang === 'bn' ? 'পাসওয়ার্ড পরিবর্তন করুন' : 'Change Your Password'}</h3>
                    {pwMsg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">{pwMsg}</div>}
                    {pwErr && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700">{pwErr}</div>}
                    <input required type="password" placeholder={lang === 'bn' ? 'বর্তমান পাসওয়ার্ড *' : 'Current Password *'} value={pwForm.current_password} onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                    <input required type="password" placeholder={lang === 'bn' ? 'নতুন পাসওয়ার্ড *' : 'New Password *'} value={pwForm.password} onChange={(e) => setPwForm({ ...pwForm, password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                    <input required type="password" placeholder={lang === 'bn' ? 'নতুন পাসওয়ার্ড নিশ্চিত করুন *' : 'Confirm New Password *'} value={pwForm.password_confirmation} onChange={(e) => setPwForm({ ...pwForm, password_confirmation: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                    <button type="submit" className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer">
                        {lang === 'bn' ? 'আপডেট করুন' : 'Update Password'}
                    </button>
                </form>
            )}
            {confirmLogout && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনি কি লগআউট করতে চান?' : 'Confirm Logout'}
                        </h3>
                        <p className="text-xs text-slate-600">
                            {lang === 'bn'
                                ? 'লগআউট করলে আপনাকে পুনরায় লগইন করতে হবে।'
                                : 'Are you sure you want to log out of your account?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={async () => { await logout(); navigate('/'); }}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'হ্যাঁ, লগআউট' : 'Yes, Logout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
