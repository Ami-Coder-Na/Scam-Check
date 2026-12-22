import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Bell, Bookmark, FileText, Check } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';

export default function UserDashboardPage() {
    const { user, loading } = useAuth();
    const { lang } = useLang();
    const [tab, setTab] = useState('reports');
    const [reports, setReports] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [notifications, setNotifications] = useState([]);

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

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        {lang === 'bn' ? 'আমার ড্যাশবোর্ড' : 'My Dashboard'}
                    </h1>
                    <p className="text-xs text-slate-500">{user?.name} ({user?.email})</p>
                </div>
                <Link to="/report" className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold">
                    + {lang === 'bn' ? 'নতুন রিপোর্ট' : 'New Report'}
                </Link>
            </div>

            <div className="flex gap-2 border-b border-slate-200 pb-2 text-xs font-semibold">
                <button onClick={() => setTab('reports')} className={`px-4 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${tab === 'reports' ? 'bg-teal-50 text-teal-800' : 'text-slate-600'}`}>
                    <FileText className="w-4 h-4" /> {lang === 'bn' ? 'আমার রিপোর্ট' : 'My Reports'} ({reports.length})
                </button>
                <button onClick={() => setTab('bookmarks')} className={`px-4 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${tab === 'bookmarks' ? 'bg-teal-50 text-teal-800' : 'text-slate-600'}`}>
                    <Bookmark className="w-4 h-4" /> {lang === 'bn' ? 'সংরক্ষিত' : 'Bookmarks'} ({bookmarks.length})
                </button>
                <button onClick={() => setTab('notifications')} className={`px-4 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${tab === 'notifications' ? 'bg-teal-50 text-teal-800' : 'text-slate-600'}`}>
                    <Bell className="w-4 h-4" /> {lang === 'bn' ? 'নোটিফিকেশন' : 'Notifications'} ({notifications.filter((n) => !n.read_at).length})
                </button>
            </div>

            {tab === 'reports' && (
                <div className="space-y-3">
                    {reports.map((r) => (
                        <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <div className="text-[11px] font-mono text-slate-400">{r.tracking_id}</div>
                                <div className="font-bold text-sm text-slate-900">{r.title}</div>
                                <Link to={`/track/${r.tracking_id}`} className="text-xs text-teal-700 hover:underline">
                                    {lang === 'bn' ? 'বিস্তারিত ট্র্যাক করুন' : 'Track Timeline'}
                                </Link>
                            </div>
                            <StatusBadge status={r.status} />
                        </div>
                    ))}
                    {reports.length === 0 && <p className="text-xs text-slate-500 py-6">{lang === 'bn' ? 'কোনো রিপোর্ট পাওয়া যায়নি।' : 'No submitted reports yet.'}</p>}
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
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
