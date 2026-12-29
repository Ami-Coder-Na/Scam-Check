import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    BarChart3, FileText, Scale, Users, BookOpen, ShieldAlert, Check, X, Eye, Link2, Lock, Settings, LogOut, ExternalLink, Menu, Image as ImageIcon
} from 'lucide-react';
import PhotoCardGenerator from '../components/PhotoCardGenerator';
import NewsRewriter from '../components/NewsRewriter';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';

export default function AdminDashboardPage() {
    const { user, loading, login, logout, refreshUser } = useAuth();
    const { lang } = useLang();

    const [adminEmail, setAdminEmail] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [loginLoading, setLoginLoading] = useState(false);

    const [tab, setTabState] = useState(() => localStorage.getItem('admin_active_tab') || 'overview');
    const setTab = (nextTab) => {
        localStorage.setItem('admin_active_tab', nextTab);
        setTabState(nextTab);
    };
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [pwForm, setPwForm] = useState({ current_password: '', password: '', password_confirmation: '' });
    const [pwMsg, setPwMsg] = useState('');
    const [pwErr, setPwErr] = useState('');
    const [dpMsg, setDpMsg] = useState('');
    const [overview, setOverview] = useState(null);
    const [reports, setReports] = useState([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [selectedReport, setSelectedReport] = useState(null);
    const [returnTab, setReturnTab] = useState('reports');
    const [allReportSearch, setAllReportSearch] = useState('');
    const [modNote, setModNote] = useState('');
    const [confirmMod, setConfirmMod] = useState(null);
    const [disputesData, setDisputesData] = useState(null);
    const [usersData, setUsersData] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [auditLogs, setAuditLogs] = useState([]);
    const [categories, setCategories] = useState([]);
    const [articles, setArticles] = useState([]);
    const [articleCategories, setArticleCategories] = useState([]);
    const [settingsList, setSettingsList] = useState([]);
    const [settingsMsg, setSettingsMsg] = useState('');
    const [newArticle, setNewArticle] = useState({
        article_category_id: '1', title_en: '', title_bn: '', content_en: '', content_bn: '', content_type: 'guide', status: 'published',
    });
    const [editingArticleId, setEditingArticleId] = useState(null);
    const [newCategory, setNewCategory] = useState({ name_en: '', name_bn: '', icon: 'shield-alert' });

    const [period, setPeriod] = useState('monthly');
    const [selectedReportIds, setSelectedReportIds] = useState([]);
    const [reportSearch, setReportSearch] = useState('');
    const [perPage, setPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [userSearch, setUserSearch] = useState('');
    const [userStatusFilter, setUserStatusFilter] = useState('');
    const [userPerPage, setUserPerPage] = useState(10);
    const [userPage, setUserPage] = useState(1);
    const [cacheMsg, setCacheMsg] = useState('');

    const loadOverview = (p = period) => api.get('/admin/overview', { params: { period: p } }).then((r) => setOverview(r.data)).catch(() => {});
    const loadReports = () => api.get('/admin/reports', { params: { status: statusFilter } }).then((r) => setReports(r.data.reports?.data || [])).catch(() => {});
    const loadDisputes = () => api.get('/admin/disputes').then((r) => setDisputesData(r.data)).catch(() => {});
    const loadUsers = () => api.get('/admin/users').then((r) => setUsersData(r.data.users?.data || [])).catch(() => {});
    const loadLogs = () => api.get('/admin/audit-logs').then((r) => setAuditLogs(r.data.logs?.data || [])).catch(() => {});
    const loadSettings = () => api.get('/admin/settings').then((r) => setSettingsList(r.data.settings || [])).catch(() => {});
    const loadContent = () => {
        api.get('/admin/categories').then((r) => setCategories(r.data.categories || [])).catch(() => {});
        api.get('/admin/articles').then((r) => {
            setArticles(r.data.articles?.data || []);
            setArticleCategories(r.data.article_categories || []);
        }).catch(() => {});
    };

    useEffect(() => {
        if (!user?.is_staff) return;
        loadOverview();
        loadReports();
        loadDisputes();
        if (user.is_admin) {
            loadUsers();
            loadLogs();
            loadContent();
            loadSettings();
        }
    }, [user, statusFilter]);

    const handleAdminLogin = async (e) => {
        e.preventDefault();
        setLoginError('');
        setLoginLoading(true);
        try {
            const loggedIn = await login(adminEmail, adminPassword);
            if (!loggedIn.is_staff) {
                await logout();
                setLoginError('Access denied. Staff or Admin privileges required.');
            }
        } catch (err) {
            setLoginError(err.response?.data?.message || 'Invalid admin credentials.');
        } finally {
            setLoginLoading(false);
        }
    };

    const saveSettings = async (e) => {
        e.preventDefault();
        setSettingsMsg('');
        await api.post('/admin/settings', {
            settings: settingsList.map((s) => ({ key: s.key, value: s.value })),
        });
        setSettingsMsg('Website settings saved successfully!');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100 text-sm font-medium text-slate-600">
                Loading Admin Portal...
            </div>
        );
    }

    if (!user || !user.is_staff) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#03111c] via-[#062234] to-[#0a364c] flex items-center justify-center p-4 relative overflow-hidden">
                <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

                <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl max-w-md w-full p-8 sm:p-9 shadow-2xl border border-white/20 space-y-6">
                    <div className="flex flex-col items-center text-center space-y-3">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-900 to-teal-900 text-teal-400 flex items-center justify-center shadow-lg ring-4 ring-teal-50">
                            <ShieldAlert className="w-7 h-7" />
                        </div>
                        <div>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                                <Lock className="w-3 h-3" /> Secure Portal
                            </span>
                            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">ScamCheck BD Admin</h1>
                            <p className="text-xs text-slate-500 mt-0.5">Authorized Staff &amp; Moderator Access Only</p>
                        </div>
                    </div>

                    {loginError && (
                        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{loginError}</span>
                        </div>
                    )}

                    <form onSubmit={handleAdminLogin} className="space-y-4 text-xs">
                        <div className="space-y-1.5">
                            <label className="font-bold text-slate-700 block">Admin Email or Username</label>
                            <div className="relative">
                                <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    required
                                    type="text"
                                    placeholder="admin"
                                    value={adminEmail}
                                    onChange={(e) => setAdminEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 focus:outline-none transition"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="font-bold text-slate-700 block">Password</label>
                            <div className="relative">
                                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    required
                                    type="password"
                                    placeholder="••••••••"
                                    value={adminPassword}
                                    onChange={(e) => setAdminPassword(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 focus:outline-none transition"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loginLoading}
                            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-slate-900 via-slate-800 to-teal-900 hover:from-slate-800 hover:to-teal-800 text-white font-bold text-sm shadow-md hover:shadow-lg transition cursor-pointer disabled:opacity-60"
                        >
                            {loginLoading ? 'Signing in...' : 'Sign In to Admin Panel'}
                        </button>
                    </form>

                    <div className="text-center pt-3 border-t border-slate-100">
                        <Link to="/" className="text-xs text-teal-700 font-semibold hover:text-teal-800 hover:underline inline-flex items-center gap-1">
                            ← Back to Public Website
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const openReport = async (id) => {
        setReturnTab(tab);
        const { data } = await api.get(`/admin/reports/${id}`);
        setSelectedReport(data.report);
        setTab('reports');
    };

    const moderateReport = async (decision) => {
        if (!selectedReport) return;
        try {
            await api.post(`/admin/reports/${selectedReport.id}/moderate`, { decision, note: modNote });
            setModNote('');
            setSelectedReport(null);
            loadReports();
            loadOverview();
        } catch (err) {
            window.alert(err.response?.data?.message || 'Moderation action failed.');
        }
    };

    const toggleEvidencePublic = async (evId) => {
        await api.post(`/admin/evidence/${evId}/toggle-public`);
        await openReport(selectedReport.id);
    };

    const createEntityForReport = async () => {
        await api.post(`/admin/reports/${selectedReport.id}/link-entity`, { create_new: true });
        await openReport(selectedReport.id);
    };

    const resolveDispute = async (id, status, markReport = false) => {
        await api.post(`/admin/disputes/${id}/resolve`, { status, mark_report_disputed: markReport });
        loadDisputes();
        loadOverview();
    };

    const moderateComment = async (id, status) => {
        await api.post(`/admin/comments/${id}/moderate`, { status });
        loadDisputes();
    };

    const moderateResponse = async (id, status) => {
        await api.post(`/admin/responses/${id}/moderate`, { status });
        loadDisputes();
    };

    const openUser = async (id) => {
        const { data } = await api.get(`/admin/users/${id}`);
        setSelectedUser(data);
    };

    const toggleUser = async (id) => {
        await api.post(`/admin/users/${id}/toggle-status`);
        loadUsers();
    };

    const createArticle = async (e) => {
        e.preventDefault();
        if (editingArticleId) {
            await api.put(`/admin/articles/${editingArticleId}`, newArticle);
            setEditingArticleId(null);
        } else {
            await api.post('/admin/articles', newArticle);
        }
        setNewArticle({ article_category_id: '1', title_en: '', title_bn: '', content_en: '', content_bn: '', content_type: 'guide', status: 'published' });
        loadContent();
    };

    const startEditArticle = (a) => {
        setEditingArticleId(a.id);
        setNewArticle({
            article_category_id: String(a.article_category_id || '1'),
            title_en: a.title_en || '',
            title_bn: a.title_bn || '',
            content_en: a.content_en || '',
            content_bn: a.content_bn || '',
            content_type: a.content_type || 'guide',
            status: a.status || 'published',
        });
    };

    const deleteArticle = async (id) => {
        if (!window.confirm('Delete this article?')) return;
        await api.delete(`/admin/articles/${id}`);
        loadContent();
    };

    const createCategory = async (e) => {
        e.preventDefault();
        await api.post('/admin/categories', newCategory);
        setNewCategory({ name_en: '', name_bn: '', icon: 'shield-alert' });
        loadContent();
    };

    const toggleCategory = async (cat) => {
        await api.put(`/admin/categories/${cat.id}`, { is_active: !cat.is_active });
        loadContent();
    };

    const bulkModerateReports = async (action) => {
        if (selectedReportIds.length === 0) return;
        await api.post('/admin/reports/bulk-moderate', { ids: selectedReportIds, action });
        setSelectedReportIds([]);
        loadReports();
        loadOverview();
    };

    const exportReportsCsv = () => {
        const headers = ['ID', 'Tracking ID', 'Title', 'Phone', 'District', 'Status', 'Loss BDT', 'Created At'];
        const rows = reports.map((r) => [
            r.id,
            r.tracking_id || '',
            `"${(r.title || '').replace(/"/g, '""')}"`,
            r.phone_number || '',
            r.district || '',
            r.status || '',
            r.loss_amount_bdt || 0,
            r.created_at || '',
        ]);
        const csv = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `scamcheck-reports-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const clearSystemCache = async () => {
        const res = await api.post('/admin/system/clear-cache');
        setCacheMsg(res.data?.message || 'Cache cleared!');
        setTimeout(() => setCacheMsg(''), 3000);
    };

    const navItems = [
        { id: 'overview', icon: BarChart3, label: 'Overview' },
        { id: 'reports', icon: FileText, label: 'Reports & Moderation', badge: overview?.stats?.pending_reports || 0 },
        { id: 'all_reports', icon: ShieldAlert, label: 'All Reports' },
        { id: 'disputes', icon: Scale, label: 'Disputes & Comments', badge: overview?.stats?.pending_disputes || 0 },
        ...(user?.is_admin ? [
            { id: 'content', icon: BookOpen, label: 'Categories & News' },
            { id: 'photo_card', icon: ImageIcon, label: 'Photo Card' },
            { id: 'news_rewriter', icon: FileText, label: 'News Rewriter' },
            { id: 'users', icon: Users, label: 'Users' },
            { id: 'settings', icon: Settings, label: 'Site Settings' },
            { id: 'logs', icon: ShieldAlert, label: 'Error Logs' },
        ] : []),
    ];

    return (
        <div className="min-h-screen flex bg-slate-50">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden" />
            )}

            {/* Admin Sidebar (Modern White Mode) */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white text-slate-800 border-r border-slate-200/80 shadow-xs flex flex-col justify-between transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                <div>
                    <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-100">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-teal-600/20">
                            <ShieldAlert className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-sm font-bold text-slate-900 leading-tight">ScamCheck BD</div>
                            <div className="text-[10px] text-teal-700 font-semibold uppercase tracking-wider">Admin Portal</div>
                        </div>
                    </div>

                    <nav className="p-3 space-y-1">
                        {navItems.map((tItem) => {
                            const active = tab === tItem.id;
                            return (
                                <button
                                    key={tItem.id}
                                    onClick={() => { setTab(tItem.id); setSidebarOpen(false); }}
                                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                                        active
                                            ? 'bg-gradient-to-r from-teal-50 to-emerald-50/60 text-teal-800 border border-teal-200/80 shadow-2xs'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                                    }`}
                                >
                                    <span className="inline-flex items-center gap-2.5">
                                        <tItem.icon className="w-4 h-4" />
                                        {tItem.label}
                                    </span>
                                    {tItem.badge > 0 && (
                                        <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                                            {tItem.badge}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                <div className="p-4 border-t border-slate-200 space-y-2 text-xs">
                    <button
                        type="button"
                        onClick={() => { setTab('profile'); setSidebarOpen(false); }}
                        className="w-full px-2 py-1.5 rounded-xl hover:bg-slate-100 flex items-center gap-2.5 text-left transition cursor-pointer"
                    >
                        {user?.avatar_url ? (
                            <img src={user.avatar_url} alt={user.name} className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0" />
                        ) : (
                            <div className="w-9 h-9 rounded-full bg-teal-700 text-white font-bold flex items-center justify-center shrink-0 uppercase">
                                {(user?.name || 'A')[0]}
                            </div>
                        )}
                        <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{user?.name}</div>
                            <div className="text-[11px] text-teal-700 font-medium capitalize">{user?.roles?.join(', ')} • Profile</div>
                        </div>
                    </button>
                    <Link to="/" className="w-full px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold flex items-center gap-2">
                        <ExternalLink className="w-3.5 h-3.5" /> Public Website
                    </Link>
                    <button onClick={logout} className="w-full px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-semibold flex items-center gap-2 cursor-pointer">
                        <LogOut className="w-3.5 h-3.5" /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
                <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100" aria-label="Open sidebar">
                            <Menu className="w-5 h-5" />
                        </button>
                        <h1 className="text-base sm:text-lg font-bold text-slate-900">
                            {navItems.find((i) => i.id === tab)?.label || 'Dashboard'}
                        </h1>
                    </div>
                    <span className="text-xs text-slate-500 hidden sm:inline">
                        {new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { dateStyle: 'full' })}
                    </span>
                </header>

                <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">

            {/* OVERVIEW TAB */}
            {tab === 'overview' && overview && (
                <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">Dashboard Overview</h2>
                            <p className="text-xs text-slate-500">Traffic, user growth & moderation summary</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={clearSystemCache}
                                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                            >
                                Clear Cache
                            </button>
                            {cacheMsg && <span className="text-xs text-emerald-700 font-semibold">{cacheMsg}</span>}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                        {[
                            { label: 'Today Visitor', val: overview.stats.today_visitors ?? 0, highlight: 'text-teal-700', bg: 'bg-teal-50 text-teal-600', Icon: Users },
                            { label: 'Active User', val: overview.stats.active_users ?? 0, highlight: 'text-emerald-700', bg: 'bg-emerald-50 text-emerald-600', Icon: Users },
                            { label: 'Inactive User', val: overview.stats.inactive_users ?? 0, highlight: 'text-rose-600', bg: 'bg-rose-50 text-rose-600', Icon: Lock },
                            { label: 'Total Report', val: overview.stats.total_reports ?? 0, highlight: 'text-slate-900', bg: 'bg-slate-100 text-slate-700', Icon: FileText },
                            { label: 'Pending Report', val: overview.stats.pending_reports ?? 0, highlight: 'text-amber-700', bg: 'bg-amber-50 text-amber-600', Icon: ShieldAlert },
                            { label: 'Total Traffic', val: overview.stats.total_traffic ?? 0, highlight: 'text-indigo-700', bg: 'bg-indigo-50 text-indigo-600', Icon: BarChart3 },
                        ].map((s, i) => (
                            <div key={i} className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs hover:shadow-sm transition flex items-start justify-between gap-2">
                                <div>
                                    <div className="text-xs font-medium text-slate-500">{s.label}</div>
                                    <div className={`text-2xl font-bold mt-1 tabular-nums ${s.highlight}`}>{s.val}</div>
                                </div>
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${s.bg}`}>
                                    <s.Icon className="w-4 h-4" />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* User & Report Growth Graph */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                            <div>
                                <h3 className="text-sm font-bold text-slate-900">User & Report Growth ({period})</h3>
                                <p className="text-xs text-slate-500">New registered users vs submitted reports</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                                <div className="inline-flex bg-slate-100 border border-slate-200/80 rounded-xl p-0.5 text-xs font-semibold">
                                    {[
                                        { id: 'today', label: 'Today' },
                                        { id: 'weekly', label: 'Weekly' },
                                        { id: 'monthly', label: 'Monthly' },
                                        { id: 'yearly', label: 'Yearly' },
                                    ].map((p) => (
                                        <button
                                            key={p.id}
                                            type="button"
                                            onClick={() => { setPeriod(p.id); loadOverview(p.id); }}
                                            className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                                                period === p.id ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                                            }`}
                                        >
                                            {p.label}
                                        </button>
                                    ))}
                                </div>
                                <span className="inline-flex items-center gap-1.5 text-slate-700">
                                    <span className="w-2.5 h-2.5 rounded-sm bg-teal-600" /> Users
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-slate-700">
                                    <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" /> Reports
                                </span>
                            </div>
                        </div>
                        {(() => {
                            const series = overview.user_growth || [];
                            if (series.length === 0) {
                                return <p className="text-xs text-slate-400 py-8 text-center">No growth data available.</p>;
                            }
                            const w = 700;
                            const h = 190;
                            const padX = 28;
                            const padY = 20;
                            const maxVal = Math.max(1, ...series.flatMap((d) => [d.users, d.reports]));
                            const stepX = series.length > 1 ? (w - padX * 2) / (series.length - 1) : 0;

                            const getPt = (val, idx) => {
                                const x = padX + idx * stepX;
                                const y = h - padY - ((val / maxVal) * (h - padY * 2));
                                return [x, y];
                            };

                            const buildPath = (key) => {
                                const pts = series.map((d, i) => getPt(d[key], i));
                                if (pts.length === 0) return '';
                                if (pts.length === 1) return `M ${pts[0][0]} ${pts[0][1]}`;
                                let path = `M ${pts[0][0]} ${pts[0][1]}`;
                                for (let i = 0; i < pts.length - 1; i++) {
                                    const [x1, y1] = pts[i];
                                    const [x2, y2] = pts[i + 1];
                                    const cx = (x1 + x2) / 2;
                                    path += ` C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
                                }
                                return path;
                            };

                            const buildArea = (key) => {
                                if (series.length === 0) return '';
                                const line = buildPath(key);
                                const [lastX] = getPt(series[series.length - 1][key], series.length - 1);
                                const [firstX] = getPt(series[0][key], 0);
                                return `${line} L ${lastX} ${h - padY} L ${firstX} ${h - padY} Z`;
                            };

                            return (
                                <div className="w-full">
                                    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="w-full h-48 overflow-visible">
                                        <defs>
                                            <linearGradient id="usersGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#0d9488" stopOpacity="0.28" />
                                                <stop offset="100%" stopColor="#0d9488" stopOpacity="0.0" />
                                            </linearGradient>
                                            <linearGradient id="reportsGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                                                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                                            </linearGradient>
                                        </defs>
                                        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
                                            const y = padY + t * (h - padY * 2);
                                            return <line key={i} x1={padX} y1={y} x2={w - padX} y2={y} stroke="#f1f5f9" strokeWidth="1" vectorEffect="non-scaling-stroke" />;
                                        })}
                                        <path d={buildArea('reports')} fill="url(#reportsGrad)" />
                                        <path d={buildArea('users')} fill="url(#usersGrad)" />
                                        <path d={buildPath('reports')} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                                        <path d={buildPath('users')} fill="none" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                                    </svg>
                                    <div className="flex items-center justify-between px-4 pt-2 text-[11px] font-medium text-slate-500">
                                        {series.map((d, i) => (
                                            <div key={i} className="text-center">
                                                <div>{d.label}</div>
                                                <div className="text-[10px] text-slate-400">{d.users}u / {d.reports}r</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })()}
                    </div>

                    {/* Top Districts & Top Repeat Offenders */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">Top Districts by Reports</h3>
                                    <p className="text-xs text-slate-500">কোন জেলা থেকে সবচেয়ে বেশি রিপোর্ট আসছে</p>
                                </div>
                            </div>
                            {(() => {
                                const districts = overview?.by_district || [];
                                const maxDistrict = Math.max(1, ...districts.map((d) => d.total || 0));
                                if (districts.length === 0) {
                                    return <p className="text-xs text-slate-400">No district data available yet.</p>;
                                }
                                return (
                                    <div className="grid grid-cols-2 gap-3">
                                        {districts.map((d, idx) => (
                                            <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                                                <div>
                                                    <div className="text-[10px] font-bold text-slate-400 uppercase">#{idx + 1} District</div>
                                                    <div className="text-xs font-bold text-slate-900 mt-0.5">{d.district}</div>
                                                </div>
                                                <span className="px-2.5 py-1 rounded-lg bg-teal-600 text-white text-xs font-bold">
                                                    {d.total}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                            <h3 className="text-sm font-bold text-slate-900 mb-1">Reports by Category</h3>
                            <p className="text-xs text-slate-500 mb-4">কোন ক্যাটাগরির রিপোর্ট সবচেয়ে বেশি আসছে</p>
                            {(() => {
                                const cats = overview.by_category || [];
                                const maxCat = Math.max(1, ...cats.map((c) => c.reports_count || 0));
                                if (cats.length === 0) {
                                    return <p className="text-xs text-slate-400">No category data available yet.</p>;
                                }
                                return (
                                    <div className="space-y-3 text-xs">
                                        {cats.map((c) => (
                                            <div key={c.id} className="space-y-1">
                                                <div className="flex items-center justify-between">
                                                    <span className="font-semibold text-slate-800">{lang === 'bn' ? c.name_bn : c.name_en}</span>
                                                    <span className="font-bold text-indigo-700">{c.reports_count}</span>
                                                </div>
                                                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                                    <div
                                                        style={{ width: c.reports_count > 0 ? `${Math.round((c.reports_count / maxCat) * 100)}%` : '0%' }}
                                                        className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all duration-500"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}

            {/* REPORTS & MODERATION TAB */}
            {tab === 'reports' && (() => {
                const q = reportSearch.trim().toLowerCase();
                const filteredReports = reports.filter((r) =>
                    !q ||
                    (r.tracking_id || '').toLowerCase().includes(q) ||
                    (r.title || '').toLowerCase().includes(q) ||
                    (r.entity_name || '').toLowerCase().includes(q) ||
                    (r.district || '').toLowerCase().includes(q)
                );
                const totalPages = Math.max(1, Math.ceil(filteredReports.length / perPage));
                const safePage = Math.min(currentPage, totalPages);
                const pagedReports = filteredReports.slice((safePage - 1) * perPage, safePage * perPage);

                return (
                <div className="space-y-6">
                    {!selectedReport && (
                    <>
                    <div className="flex flex-wrap gap-2">
                        {[
                            { val: '', label: 'All Reports' },
                            { val: 'pending_review', label: 'Pending' },
                            { val: 'approved', label: 'Approved' },
                            { val: 'rejected', label: 'Rejected' },
                        ].map((pill) => (
                            <button
                                key={pill.val || 'all'}
                                type="button"
                                onClick={() => { setStatusFilter(pill.val); setCurrentPage(1); }}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                                    statusFilter === pill.val
                                        ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                                        : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400'
                                }`}
                            >
                                {pill.label}
                            </button>
                        ))}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                            <div className="text-xs text-slate-500">Total Reports</div>
                            <div className="text-2xl font-bold text-slate-900 mt-1">{reports.length}</div>
                        </div>
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                            <div className="text-xs text-slate-500">Pending Review</div>
                            <div className="text-2xl font-bold text-amber-700 mt-1">{reports.filter((r) => r.status === 'pending_review').length}</div>
                        </div>
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                            <div className="text-xs text-slate-500">Approved / Public</div>
                            <div className="text-2xl font-bold text-emerald-700 mt-1">{reports.filter((r) => r.is_public || ['reviewed_evidence_available', 'approved'].includes(r.status)).length}</div>
                        </div>
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                            <div className="text-xs text-slate-500">Disputed / Rejected</div>
                            <div className="text-2xl font-bold text-rose-600 mt-1">{reports.filter((r) => ['disputed', 'rejected'].includes(r.status)).length}</div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
                                <input
                                    type="text"
                                    placeholder="Search tracking ID, title, entity, district..."
                                    value={reportSearch}
                                    onChange={(e) => { setReportSearch(e.target.value); setCurrentPage(1); }}
                                    className="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:border-teal-600 outline-none"
                                />
                                <select
                                    value={statusFilter}
                                    onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                                >
                                    <option value="">All Statuses</option>
                                    <option value="pending_review">Pending</option>
                                    <option value="approved">Approved</option>
                                    <option value="rejected">Rejected</option>
                                </select>
                                <select
                                    value={perPage}
                                    onChange={(e) => { setPerPage(Number(e.target.value)); setCurrentPage(1); }}
                                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                                >
                                    <option value={10}>10 / page</option>
                                    <option value={20}>20 / page</option>
                                    <option value={50}>50 / page</option>
                                </select>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                {selectedReportIds.length > 0 && (
                                    <>
                                        <button type="button" onClick={() => bulkModerateReports('approve')} className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
                                            Approve ({selectedReportIds.length})
                                        </button>
                                        <button type="button" onClick={() => bulkModerateReports('reject')} className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer">
                                            Reject ({selectedReportIds.length})
                                        </button>
                                    </>
                                )}
                                <button type="button" onClick={exportReportsCsv} className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer">
                                    Export CSV
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-500">
                                        <th className="py-2.5 px-2 w-8">
                                            <input
                                                type="checkbox"
                                                checked={pagedReports.length > 0 && pagedReports.every((r) => selectedReportIds.includes(r.id))}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedReportIds([...new Set([...selectedReportIds, ...pagedReports.map((r) => r.id)])]);
                                                    } else {
                                                        const pageIds = new Set(pagedReports.map((r) => r.id));
                                                        setSelectedReportIds(selectedReportIds.filter((id) => !pageIds.has(id)));
                                                    }
                                                }}
                                            />
                                        </th>
                                        <th className="py-2.5 px-2">Tracking ID</th>
                                        <th className="py-2.5 px-2">Title & Entity</th>
                                        <th className="py-2.5 px-2">District</th>
                                        <th className="py-2.5 px-2">Loss (BDT)</th>
                                        <th className="py-2.5 px-2">Status</th>
                                        <th className="py-2.5 px-2">Date & Time</th>
                                        <th className="py-2.5 px-2 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pagedReports.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="py-8 text-center text-slate-400">No reports found.</td>
                                        </tr>
                                    ) : (
                                        pagedReports.map((r) => (
                                            <tr key={r.id} className={`border-b border-slate-100 hover:bg-slate-50/80 transition ${selectedReport?.id === r.id ? 'bg-teal-50/40' : ''}`}>
                                                <td className="py-3 px-2">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedReportIds.includes(r.id)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) setSelectedReportIds([...selectedReportIds, r.id]);
                                                            else setSelectedReportIds(selectedReportIds.filter((id) => id !== r.id));
                                                        }}
                                                    />
                                                </td>
                                                <td className="py-3 px-2 font-mono text-slate-500 whitespace-nowrap">{r.tracking_id}</td>
                                                <td className="py-3 px-2">
                                                    <div className="font-semibold text-slate-900 line-clamp-1">{r.title}</div>
                                                    <div className="text-slate-500 text-[11px]">{r.entity_name}</div>
                                                </td>
                                                <td className="py-3 px-2 text-slate-600">{r.district || '—'}</td>
                                                <td className="py-3 px-2 font-semibold text-slate-800">৳{(r.loss_amount_bdt || 0).toLocaleString()}</td>
                                                <td className="py-3 px-2">
                                                    {r.is_public ? (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                                            Approved
                                                        </span>
                                                    ) : ['rejected', 'removed'].includes(r.status) ? (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-800 border border-red-200">
                                                            Rejected
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                                            Pending
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-2 text-slate-500 whitespace-nowrap">
                                                    {new Date(r.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                                                </td>
                                                <td className="py-3 px-2 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => openReport(r.id)}
                                                            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold cursor-pointer"
                                                        >
                                                            Details
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
                            <span>Showing {pagedReports.length} of {filteredReports.length} reports</span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={safePage <= 1}
                                    onClick={() => setCurrentPage(safePage - 1)}
                                    className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                                >
                                    Prev
                                </button>
                                <span className="font-semibold text-slate-700">Page {safePage} / {totalPages}</span>
                                <button
                                    type="button"
                                    disabled={safePage >= totalPages}
                                    onClick={() => setCurrentPage(safePage + 1)}
                                    className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                    </>
                    )}

                    {selectedReport && (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-5 text-xs">
                                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                                    <button
                                        type="button"
                                        onClick={() => { setSelectedReport(null); setTab(returnTab); }}
                                        className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer"
                                    >
                                        ← Back to List
                                    </button>
                                    <StatusBadge status={selectedReport.status} />
                                </div>
                                <div>
                                    <div className="font-mono text-slate-400 mb-1">{selectedReport.tracking_id}</div>
                                    <h2 className="text-xl font-bold text-slate-900">{selectedReport.title}</h2>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                                    <div><strong>Entity:</strong> {selectedReport.entity_name}</div>
                                    <div><strong>Category:</strong> {selectedReport.category?.name_bn || selectedReport.category?.name_en || 'N/A'}</div>
                                    <div><strong>Reported Phone:</strong> {selectedReport.phone_number || 'N/A'}</div>
                                    <div><strong>MFS:</strong> {selectedReport.mfs_account_type || 'N/A'} {selectedReport.mfs_account_number || ''}</div>
                                    <div><strong>District:</strong> {selectedReport.district || 'N/A'}</div>
                                    <div><strong>Incident Date:</strong> {selectedReport.incident_date || 'N/A'}</div>
                                    <div><strong>Financial Loss:</strong> {selectedReport.financial_loss_bdt ? `৳ ${Number(selectedReport.financial_loss_bdt).toLocaleString()}` : 'N/A'}</div>
                                    <div><strong>Facebook URL:</strong> {selectedReport.facebook_url ? <a href={selectedReport.facebook_url} target="_blank" rel="noreferrer" className="text-teal-700 hover:underline break-all">{selectedReport.facebook_url}</a> : 'N/A'}</div>
                                    <div><strong>Website URL:</strong> {selectedReport.website_url ? <a href={selectedReport.website_url} target="_blank" rel="noreferrer" className="text-teal-700 hover:underline break-all">{selectedReport.website_url}</a> : 'N/A'}</div>
                                </div>

                                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="sm:col-span-3 text-[11px] font-bold text-amber-900 uppercase tracking-wider">Reporter Private Info (Admin Only — Hidden Publicly)</div>
                                    <div><strong>Reporter Phone:</strong> {selectedReport.reporter_phone || 'N/A'}</div>
                                    <div><strong>Reporter Email:</strong> {selectedReport.reporter_email || 'N/A'}</div>
                                    <div><strong>Reporter Address:</strong> {selectedReport.location_details || 'N/A'}</div>
                                </div>

                                <p className="text-slate-700 leading-relaxed whitespace-pre-line">{selectedReport.description}</p>

                                {/* Evidence Files */}
                                <div>
                                    <h4 className="font-bold text-slate-900 mb-2">Uploaded Evidence ({selectedReport.evidence_files?.length || 0})</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {(selectedReport.evidence_files || []).map((ev) => {
                                            const evUrl = `/api/v1/evidence/${ev.id}?token=${encodeURIComponent(localStorage.getItem('scamcheck_token') || '')}`;
                                            return (
                                                <div key={ev.id} className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col justify-between">
                                                    {ev.mime_type?.startsWith('image/') && (
                                                        <a href={evUrl} target="_blank" rel="noreferrer" className="block h-40 bg-slate-200 overflow-hidden">
                                                            <img src={evUrl} alt={ev.original_name} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                                                        </a>
                                                    )}
                                                    <div className="p-2.5 flex items-center justify-between gap-2">
                                                        <a href={evUrl} target="_blank" rel="noreferrer" className="text-teal-700 font-semibold hover:underline inline-flex items-center gap-1 truncate">
                                                            <Eye className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{ev.original_name}</span>
                                                        </a>
                                                        <button onClick={() => toggleEvidencePublic(ev.id)} className={`px-2 py-1 rounded text-[10px] font-semibold shrink-0 cursor-pointer ${ev.is_public_approved ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                                                            {ev.is_public_approved ? 'Public' : 'Private'}
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Link Entity */}
                                <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl">
                                    <span><strong>Linked Entity:</strong> {selectedReport.entity ? `${selectedReport.entity.entity_uid} (${selectedReport.entity.name})` : 'Not linked'}</span>
                                    {!selectedReport.entity && (
                                        <button onClick={createEntityForReport} className="px-3 py-1.5 rounded-lg bg-slate-800 text-white font-semibold inline-flex items-center gap-1 cursor-pointer">
                                            <Link2 className="w-3.5 h-3.5" /> Create & Link Entity
                                        </button>
                                    )}
                                </div>

                                {/* Moderation Controls */}
                                <div className="pt-3 border-t border-slate-100 space-y-3">
                                    <textarea
                                        rows={2}
                                        value={modNote}
                                        onChange={(e) => setModNote(e.target.value)}
                                        placeholder="Moderation decision note / reason..."
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                                    />
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        {!selectedReport.is_public && (
                                            <button type="button" onClick={() => setConfirmMod('approve_reviewed')} className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">
                                                Approve
                                            </button>
                                        )}
                                        {!['rejected', 'removed'].includes(selectedReport.status) && (
                                            <button type="button" onClick={() => setConfirmMod('reject')} className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer">
                                                Reject
                                            </button>
                                        )}
                                        {selectedReport.is_public && (
                                            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold">
                                                ✓ Already Approved
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                    )}
                </div>
                );
            })()}

            {/* ALL APPROVED REPORTS TAB */}
            {tab === 'all_reports' && (() => {
                const baseApproved = reports.filter((r) => r.is_public || ['reviewed_evidence_available', 'approved', 'community_reported'].includes(r.status));
                const aq = allReportSearch.trim().toLowerCase();
                const approvedList = baseApproved.filter((r) =>
                    !aq ||
                    (r.tracking_id || '').toLowerCase().includes(aq) ||
                    (r.title || '').toLowerCase().includes(aq) ||
                    (r.entity_name || '').toLowerCase().includes(aq) ||
                    (r.district || '').toLowerCase().includes(aq)
                );
                const totalLoss = baseApproved.reduce((sum, r) => sum + Number(r.financial_loss_bdt || 0), 0);
                const districtsCount = new Set(baseApproved.map((r) => r.district).filter(Boolean)).size;

                return (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                                <div className="text-xs text-slate-500">Total Approved Reports</div>
                                <div className="text-2xl font-bold text-emerald-700 mt-1">{baseApproved.length}</div>
                            </div>
                            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                                <div className="text-xs text-slate-500">Total Reported Loss</div>
                                <div className="text-2xl font-bold text-rose-700 mt-1">৳ {totalLoss.toLocaleString()}</div>
                            </div>
                            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                                <div className="text-xs text-slate-500">Districts Covered</div>
                                <div className="text-2xl font-bold text-slate-900 mt-1">{districtsCount}</div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <input
                                    type="text"
                                    value={allReportSearch}
                                    onChange={(e) => setAllReportSearch(e.target.value)}
                                    placeholder="Search approved reports by ID, title, entity, district..."
                                    className="w-full sm:w-80 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-teal-500"
                                />
                                <span className="text-xs text-slate-500">Showing {approvedList.length} of {baseApproved.length}</span>
                            </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">All Approved Reports</h2>
                                <p className="text-xs text-slate-500">সকল অনুমোদিত ও পাবলিক রিপোর্টের তালিকা ({approvedList.length})</p>
                            </div>
                            <button type="button" onClick={exportReportsCsv} className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer">
                                Export CSV
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-500">
                                        <th className="py-2.5 px-2">Tracking ID</th>
                                        <th className="py-2.5 px-2">Title & Entity</th>
                                        <th className="py-2.5 px-2">District</th>
                                        <th className="py-2.5 px-2">Loss (BDT)</th>
                                        <th className="py-2.5 px-2">Status</th>
                                        <th className="py-2.5 px-2">Date & Time</th>
                                        <th className="py-2.5 px-2 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {approvedList.length === 0 ? (
                                        <tr><td colSpan={6} className="py-8 text-center text-slate-400">No approved reports found.</td></tr>
                                    ) : (
                                        approvedList.map((r) => (
                                            <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                                                <td className="py-3 px-2 font-mono text-slate-500">{r.tracking_id}</td>
                                                <td className="py-3 px-2">
                                                    <div className="font-semibold text-slate-900">{r.title}</div>
                                                    <div className="text-slate-500 text-[11px]">{r.entity_name}</div>
                                                </td>
                                                <td className="py-3 px-2 text-slate-600">{r.district || '—'}</td>
                                                <td className="py-3 px-2 font-semibold text-slate-800">৳{(r.loss_amount_bdt || 0).toLocaleString()}</td>
                                                <td className="py-3 px-2">
                                                    {r.is_public ? (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                                            Approved
                                                        </span>
                                                    ) : ['rejected', 'removed'].includes(r.status) ? (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-800 border border-red-200">
                                                            Rejected
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                                            Pending
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-2 text-slate-500 whitespace-nowrap">
                                                    {new Date(r.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                                                </td>
                                                <td className="py-3 px-2 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => { openReport(r.id); setTab('reports'); }}
                                                        className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer"
                                                    >
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                        </div>
                    </div>
                );
            })()}

            {/* DISPUTES & COMMENTS TAB */}
            {tab === 'disputes' && disputesData && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                        <h3 className="text-sm font-bold text-slate-900">Dispute Requests</h3>
                        {disputesData.disputes.map((d) => (
                            <div key={d.id} className="p-3 rounded-xl border border-slate-200 space-y-2">
                                <div className="flex justify-between font-bold">
                                    <span>{d.claimant_name} ({d.relationship})</span>
                                    <span className="uppercase text-amber-700">{d.status}</span>
                                </div>
                                <div className="text-slate-600">{d.reason}: {d.details}</div>
                                <div className="flex gap-2">
                                    <button onClick={() => resolveDispute(d.id, 'accepted', true)} className="px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer">Accept & Mark Report Disputed</button>
                                    <button onClick={() => resolveDispute(d.id, 'rejected', false)} className="px-2.5 py-1 rounded bg-red-600 text-white cursor-pointer">Reject</button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                            <h3 className="text-sm font-bold text-slate-900">Pending Comments</h3>
                            {disputesData.pending_comments.map((c) => (
                                <div key={c.id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                                    <div>
                                        <div className="font-bold">{c.user?.name}</div>
                                        <div className="text-slate-600">{c.body}</div>
                                    </div>
                                    <div className="flex gap-1">
                                        <button onClick={() => moderateComment(c.id, 'approved')} className="p-1.5 rounded bg-emerald-100 text-emerald-700 cursor-pointer"><Check className="w-3.5 h-3.5" /></button>
                                        <button onClick={() => moderateComment(c.id, 'rejected')} className="p-1.5 rounded bg-red-100 text-red-700 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                            <h3 className="text-sm font-bold text-slate-900">Official Party Responses</h3>
                            {disputesData.responses.map((resp) => (
                                <div key={resp.id} className="p-3 rounded-xl border border-slate-200 space-y-2">
                                    <div className="font-bold">{resp.respondent_name} ({resp.status})</div>
                                    <p className="text-slate-600">{resp.response_text}</p>
                                    {resp.status === 'pending' && (
                                        <div className="flex gap-2">
                                            <button onClick={() => moderateResponse(resp.id, 'approved')} className="px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer">Approve</button>
                                            <button onClick={() => moderateResponse(resp.id, 'rejected')} className="px-2.5 py-1 rounded bg-red-600 text-white cursor-pointer">Reject</button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* CONTENT TAB */}
            {tab === 'content' && (
                <div className="space-y-6 text-xs">
                    {/* Top Districts & Top Repeat Offenders */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">Top Districts by Reports</h3>
                                    <p className="text-xs text-slate-500">কোন জেলা থেকে সবচেয়ে বেশি রিপোর্ট আসছে</p>
                                </div>
                            </div>
                            {(() => {
                                const districts = overview?.by_district || [];
                                const maxDistrict = Math.max(1, ...districts.map((d) => d.total || 0));
                                if (districts.length === 0) {
                                    return <p className="text-xs text-slate-400">No district data available yet.</p>;
                                }
                                return (
                                    <div className="grid grid-cols-2 gap-3">
                                        {districts.map((d, idx) => (
                                            <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                                                <div>
                                                    <div className="text-[10px] font-bold text-slate-400 uppercase">#{idx + 1} District</div>
                                                    <div className="text-xs font-bold text-slate-900 mt-0.5">{d.district}</div>
                                                </div>
                                                <span className="px-2.5 py-1 rounded-lg bg-teal-600 text-white text-xs font-bold">
                                                    {d.total}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <form onSubmit={createArticle} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-bold text-slate-900">
                                    {editingArticleId ? 'Edit Awareness Article' : 'Publish Awareness Article'}
                                </h3>
                                {editingArticleId && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingArticleId(null);
                                            setNewArticle({ article_category_id: '1', title_en: '', title_bn: '', content_en: '', content_bn: '', content_type: 'guide', status: 'published' });
                                        }}
                                        className="text-slate-500 hover:text-slate-800 underline cursor-pointer"
                                    >
                                        Cancel Edit
                                    </button>
                                )}
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <select value={newArticle.article_category_id} onChange={(e) => setNewArticle({ ...newArticle, article_category_id: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg">
                                    {articleCategories.map((ac) => <option key={ac.id} value={ac.id}>{ac.name_en} / {ac.name_bn}</option>)}
                                </select>
                                <select value={newArticle.status} onChange={(e) => setNewArticle({ ...newArticle, status: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg">
                                    <option value="published">Published</option>
                                    <option value="draft">Draft</option>
                                </select>
                            </div>
                            <input required placeholder="Title (English)" value={newArticle.title_en} onChange={(e) => setNewArticle({ ...newArticle, title_en: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                            <input required placeholder="Title (Bangla)" value={newArticle.title_bn} onChange={(e) => setNewArticle({ ...newArticle, title_bn: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                            <textarea required rows={3} placeholder="Content (English)" value={newArticle.content_en} onChange={(e) => setNewArticle({ ...newArticle, content_en: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                            <textarea required rows={3} placeholder="Content (Bangla)" value={newArticle.content_bn} onChange={(e) => setNewArticle({ ...newArticle, content_bn: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                            <button type="submit" className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer">
                                {editingArticleId ? 'Update Article' : 'Publish Article'}
                            </button>
                        </form>

                        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
                            <h3 className="text-sm font-bold text-slate-900 mb-2">Articles ({articles.length})</h3>
                            <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
                                {articles.map((a) => (
                                    <div key={a.id} className="p-3 border border-slate-100 rounded-xl flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="font-semibold text-slate-900 truncate">{a.title_en}</div>
                                            <div className="text-slate-500 truncate">{a.title_bn}</div>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${a.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{a.status}</span>
                                            <button type="button" onClick={() => startEditArticle(a)} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer">Edit</button>
                                            <button type="button" onClick={() => deleteArticle(a.id)} className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-medium cursor-pointer">Delete</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Top Districts & Top Repeat Offenders */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">Top Districts by Reports</h3>
                                    <p className="text-xs text-slate-500">কোন জেলা থেকে সবচেয়ে বেশি রিপোর্ট আসছে</p>
                                </div>
                            </div>
                            {(() => {
                                const districts = overview?.by_district || [];
                                const maxDistrict = Math.max(1, ...districts.map((d) => d.total || 0));
                                if (districts.length === 0) {
                                    return <p className="text-xs text-slate-400">No district data available yet.</p>;
                                }
                                return (
                                    <div className="grid grid-cols-2 gap-3">
                                        {districts.map((d, idx) => (
                                            <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                                                <div>
                                                    <div className="text-[10px] font-bold text-slate-400 uppercase">#{idx + 1} District</div>
                                                    <div className="text-xs font-bold text-slate-900 mt-0.5">{d.district}</div>
                                                </div>
                                                <span className="px-2.5 py-1 rounded-lg bg-teal-600 text-white text-xs font-bold">
                                                    {d.total}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <form onSubmit={createCategory} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                            <h3 className="text-sm font-bold text-slate-900">Add Scam Category</h3>
                            <input required placeholder="Category Name (English)" value={newCategory.name_en} onChange={(e) => setNewCategory({ ...newCategory, name_en: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                            <input required placeholder="Category Name (Bangla)" value={newCategory.name_bn} onChange={(e) => setNewCategory({ ...newCategory, name_bn: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                            <input placeholder="Icon name (e.g. shield-alert)" value={newCategory.icon} onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                            <button type="submit" className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer">Add Category</button>
                        </form>

                        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
                            <h3 className="text-sm font-bold text-slate-900 mb-2">Scam Categories ({categories.length})</h3>
                            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                                {categories.map((c) => (
                                    <div key={c.id} className="p-2.5 border border-slate-100 rounded-xl flex items-center justify-between gap-2">
                                        <div>
                                            <span className="font-semibold text-slate-900">{c.name_en}</span>
                                            <span className="text-slate-500 ml-2">({c.name_bn})</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => toggleCategory(c)}
                                            className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${c.is_active ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                        >
                                            {c.is_active ? 'Active' : 'Inactive'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* USERS TAB */}
            {tab === 'users' && !selectedUser && (() => {
                const totalUsers = usersData.length;
                const activeUsers = usersData.filter((u) => u.is_active).length;
                const suspendedUsers = totalUsers - activeUsers;
                const uq = userSearch.trim().toLowerCase();
                const filteredUsers = usersData.filter((u) => {
                    const matchQ = !uq || (u.name || '').toLowerCase().includes(uq) || (u.email || '').toLowerCase().includes(uq);
                    const matchStatus = !userStatusFilter || (userStatusFilter === 'active' ? u.is_active : !u.is_active);
                    return matchQ && matchStatus;
                });
                const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / userPerPage));
                const safeUserPage = Math.min(userPage, totalUserPages);
                const pagedUsers = filteredUsers.slice((safeUserPage - 1) * userPerPage, safeUserPage * userPerPage);

                return (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                            <div className="text-xs text-slate-500">Total User</div>
                            <div className="text-2xl font-bold text-slate-900 mt-1">{totalUsers}</div>
                        </div>
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                            <div className="text-xs text-slate-500">Active User</div>
                            <div className="text-2xl font-bold text-emerald-700 mt-1">{activeUsers}</div>
                        </div>
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                            <div className="text-xs text-slate-500">Suspend User</div>
                            <div className="text-2xl font-bold text-rose-600 mt-1">{suspendedUsers}</div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <input
                                    type="text"
                                    placeholder="Search name or email..."
                                    value={userSearch}
                                    onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
                                    className="w-full sm:w-60 px-3.5 py-2 rounded-xl border border-slate-200 focus:border-teal-600 outline-none"
                                />
                                <select
                                    value={userStatusFilter}
                                    onChange={(e) => { setUserStatusFilter(e.target.value); setUserPage(1); }}
                                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
                                >
                                    <option value="">All Statuses</option>
                                    <option value="active">Active</option>
                                    <option value="suspended">Suspended</option>
                                </select>
                                <select
                                    value={userPerPage}
                                    onChange={(e) => { setUserPerPage(Number(e.target.value)); setUserPage(1); }}
                                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
                                >
                                    <option value={10}>10 / page</option>
                                    <option value={20}>20 / page</option>
                                    <option value={50}>50 / page</option>
                                </select>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-500">
                                        <th className="py-2.5 px-2">Name</th>
                                        <th className="py-2.5 px-2">Email</th>
                                        <th className="py-2.5 px-2">Roles</th>
                                        <th className="py-2.5 px-2">Status</th>
                                        <th className="py-2.5 px-2">Date & Time</th>
                                        <th className="py-2.5 px-2 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pagedUsers.length === 0 ? (
                                        <tr><td colSpan={5} className="py-8 text-center text-slate-400">No users found.</td></tr>
                                    ) : (
                                        pagedUsers.map((u) => (
                                            <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                                                <td className="py-3 px-2 font-semibold text-slate-900">{u.name}</td>
                                                <td className="py-3 px-2 text-slate-600">{u.email}</td>
                                                <td className="py-3 px-2">{u.roles?.map((r) => r.name).join(', ')}</td>
                                                <td className="py-3 px-2">
                                                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${u.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                                        {u.is_active ? 'Active' : 'Suspended'}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2 text-slate-500 whitespace-nowrap">
                                                    {new Date(u.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                                                </td>
                                                <td className="py-3 px-2 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button onClick={() => openUser(u.id)} title="View User Details" className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 font-semibold inline-flex items-center gap-1 cursor-pointer">
                                                            <Eye className="w-3.5 h-3.5" /> Details
                                                        </button>
                                                        <button onClick={() => toggleUser(u.id)} className="px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 font-semibold cursor-pointer">
                                                            {u.is_active ? 'Suspend' : 'Activate'}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex items-center justify-between pt-2 text-slate-500">
                            <span>Showing {pagedUsers.length} of {filteredUsers.length} users</span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={safeUserPage <= 1}
                                    onClick={() => setUserPage(safeUserPage - 1)}
                                    className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                                >
                                    Prev
                                </button>
                                <span className="font-semibold text-slate-700">Page {safeUserPage} / {totalUserPages}</span>
                                <button
                                    type="button"
                                    disabled={safeUserPage >= totalUserPages}
                                    onClick={() => setUserPage(safeUserPage + 1)}
                                    className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                );
            })()}

            {/* USER DETAILS MODAL / VIEW */}
            {tab === 'users' && selectedUser && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 text-xs shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                        <button type="button" onClick={() => setSelectedUser(null)} className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer">
                            ← Back to Users List
                        </button>
                        <span className={`px-3 py-1 rounded-full font-semibold ${selectedUser.user.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                            {selectedUser.user.is_active ? 'Active' : 'Suspended'}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                        <div><strong>Name:</strong> {selectedUser.user.name}</div>
                        <div><strong>Email:</strong> {selectedUser.user.email}</div>
                        <div><strong>Phone:</strong> {selectedUser.user.phone || 'N/A'}</div>
                        <div><strong>Joined:</strong> {new Date(selectedUser.user.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <div className="text-slate-500">Total Submitted</div>
                            <div className="text-2xl font-bold text-slate-900 mt-1">{selectedUser.stats.total}</div>
                        </div>
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                            <div className="text-emerald-800">Approved</div>
                            <div className="text-2xl font-bold text-emerald-950 mt-1">{selectedUser.stats.approved}</div>
                        </div>
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                            <div className="text-amber-800">Pending</div>
                            <div className="text-2xl font-bold text-amber-950 mt-1">{selectedUser.stats.pending}</div>
                        </div>
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                            <div className="text-red-800">Rejected</div>
                            <div className="text-2xl font-bold text-red-950 mt-1">{selectedUser.stats.rejected}</div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-bold text-slate-900 mb-3">Submitted Reports ({selectedUser.reports.length})</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-500">
                                        <th className="py-2">Tracking ID</th>
                                        <th className="py-2">Title</th>
                                        <th className="py-2">Status</th>
                                        <th className="py-2">Date & Time</th>
                                        <th className="py-2 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedUser.reports.map((r) => (
                                        <tr key={r.id} className="border-b border-slate-100">
                                            <td className="py-2.5 font-mono text-slate-500">{r.tracking_id}</td>
                                            <td className="py-2.5 font-semibold text-slate-900">{r.title}</td>
                                            <td className="py-2.5">
                                                {r.is_public ? (
                                                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">Approved</span>
                                                ) : ['rejected', 'removed'].includes(r.status) ? (
                                                    <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-800 border border-red-200 font-semibold">Rejected</span>
                                                ) : (
                                                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">Pending</span>
                                                )}
                                            </td>
                                            <td className="py-2.5 text-slate-500">{new Date(r.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                                            <td className="py-2.5 text-right">
                                                <button onClick={() => { setSelectedUser(null); openReport(r.id); }} className="px-2.5 py-1 rounded-lg bg-teal-700 text-white font-semibold cursor-pointer">
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* PHOTO CARD GENERATOR TAB */}
            {tab === 'photo_card' && <PhotoCardGenerator />}
            {tab === 'news_rewriter' && <NewsRewriter />}

            {/* SITE SETTINGS TAB */}
            {tab === 'settings' && (
                <div className="space-y-6 max-w-4xl">
                    {/* Brand Assets: Logo & Favicon */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {[
                            { key: 'site_logo', title: 'Website Logo', fallback: '/favicon.svg' },
                            { key: 'site_favicon', title: 'Website Favicon', fallback: '/favicon.svg' },
                        ].map((asset) => {
                            const current = settingsList.find((s) => s.key === asset.key)?.value || asset.fallback;
                            return (
                                <div key={asset.key} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between gap-4 text-xs shadow-2xs">
                                    <div className="flex items-center gap-3">
                                        <img src={current} alt={asset.title} className="w-12 h-12 rounded-xl object-contain bg-slate-100 border border-slate-200 p-1" />
                                        <div>
                                            <div className="font-bold text-slate-900">{asset.title}</div>
                                            <div className="text-[11px] text-slate-500">PNG, SVG, WEBP, ICO</div>
                                        </div>
                                    </div>
                                    <label className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer">
                                        Upload
                                        <input
                                            type="file"
                                            accept=".png,.jpg,.jpeg,.webp,.svg,.ico"
                                            className="hidden"
                                            onChange={async (e) => {
                                                const file = e.target.files?.[0];
                                                if (!file) return;
                                                const fd = new FormData();
                                                fd.append('key', asset.key);
                                                fd.append('file', file);
                                                await api.post('/admin/settings/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                                                loadSettings();
                                                setSettingsMsg(`${asset.title} updated!`);
                                            }}
                                        />
                                    </label>
                                </div>
                            );
                        })}
                    </div>

                    <form onSubmit={saveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-xs shadow-2xs">
                        <h3 className="text-sm font-bold text-slate-900">General & Contact Settings</h3>
                        {settingsMsg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium">{settingsMsg}</div>}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {settingsList.filter((s) => !['site_logo', 'site_favicon'].includes(s.key)).map((s) => (
                                <div key={s.key} className="space-y-1">
                                    <label className="font-mono font-semibold text-slate-700 block">{s.key}</label>
                                    <input
                                        value={s.value || ''}
                                        onChange={(e) => {
                                            setSettingsList((prev) => prev.map((item) => item.key === s.key ? { ...item, value: e.target.value } : item));
                                        }}
                                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                                    />
                                </div>
                            ))}
                        </div>
                        <button type="submit" className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer">
                            Save Settings
                        </button>
                    </form>
                </div>
            )}

            {/* ADMIN PROFILE TAB */}
            {tab === 'profile' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-xs">
                        <h3 className="text-sm font-bold text-slate-900">Admin Profile Picture (DP)</h3>
                        <div className="flex items-center gap-4">
                            {user?.avatar_url ? (
                                <img src={user.avatar_url} alt={user.name} className="w-20 h-20 rounded-full object-cover border-2 border-teal-500" />
                            ) : (
                                <div className="w-20 h-20 rounded-full bg-teal-700 text-white text-2xl font-bold flex items-center justify-center uppercase">
                                    {(user?.name || 'A')[0]}
                                </div>
                            )}
                            <div>
                                <div className="font-bold text-sm text-slate-900">{user?.name}</div>
                                <div className="text-slate-500">{user?.email}</div>
                            </div>
                        </div>
                        {dpMsg && <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">{dpMsg}</div>}
                        <label className="inline-block px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer">
                            Upload New DP
                            <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp"
                                className="hidden"
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const fd = new FormData();
                                    fd.append('avatar', file);
                                    await api.post('/auth/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                                    await refreshUser();
                                    setDpMsg('Profile picture updated!');
                                }}
                            />
                        </label>
                    </div>

                    <form
                        onSubmit={async (e) => {
                            e.preventDefault();
                            setPwMsg('');
                            setPwErr('');
                            try {
                                const { data } = await api.post('/auth/change-password', pwForm);
                                setPwMsg(data.message);
                                setPwForm({ current_password: '', password: '', password_confirmation: '' });
                            } catch (err) {
                                setPwErr(err.response?.data?.message || 'Failed to update password.');
                            }
                        }}
                        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 text-xs"
                    >
                        <h3 className="text-sm font-bold text-slate-900">Change Admin Password</h3>
                        {pwMsg && <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">{pwMsg}</div>}
                        {pwErr && <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700">{pwErr}</div>}
                        <input required type="password" placeholder="Current Password *" value={pwForm.current_password} onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                        <input required type="password" placeholder="New Password *" value={pwForm.password} onChange={(e) => setPwForm({ ...pwForm, password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                        <input required type="password" placeholder="Confirm New Password *" value={pwForm.password_confirmation} onChange={(e) => setPwForm({ ...pwForm, password_confirmation: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                        <button type="submit" className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer">
                            Update Password
                        </button>
                    </form>
                </div>
            )}

            {/* ERROR LOGS TAB */}
            {tab === 'logs' && (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 text-xs space-y-2.5">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <span className="font-bold text-slate-900">System Error Logs (Auto-deleted after 7 days)</span>
                        <span className="text-[11px] text-slate-500">{auditLogs.length} entries</span>
                    </div>
                    {auditLogs.map((l) => (
                        <div key={l.id} className="p-3 rounded-xl bg-rose-50/50 border border-rose-200/70 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono font-bold text-rose-800">
                                    [{l.method || 'ERR'}] {l.url || 'N/A'}
                                </span>
                                <span className="text-slate-500">{new Date(l.created_at).toLocaleString()}</span>
                            </div>
                            <div className="text-slate-800 font-medium">{l.message}</div>
                            {l.file && <div className="text-[11px] font-mono text-slate-500">{l.file}:{l.line}</div>}
                        </div>
                    ))}
                    {auditLogs.length === 0 && <p className="text-slate-400 py-6 text-center">No system errors recorded in the last 7 days.</p>}
                </div>
            )}
            {/* Moderation Confirmation Popup */}
            {confirmMod && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
                        <h3 className="text-base font-bold text-slate-900">
                            {confirmMod === 'approve_reviewed' ? 'Confirm Approval' : 'Confirm Rejection'}
                        </h3>
                        <p className="text-slate-600">
                            {confirmMod === 'approve_reviewed'
                                ? 'Are you sure you want to approve and publish this report?'
                                : 'Are you sure you want to reject this report?'}
                        </p>
                        <div className="flex justify-end gap-2 pt-2 font-semibold">
                            <button type="button" onClick={() => setConfirmMod(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer">
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={async () => {
                                    const d = confirmMod;
                                    setConfirmMod(null);
                                    await moderateReport(d);
                                }}
                                className={`px-4 py-2 rounded-xl text-white cursor-pointer ${confirmMod === 'approve_reviewed' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}`}
                            >
                                {confirmMod === 'approve_reviewed' ? 'Yes, Approve' : 'Yes, Reject'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
                </main>
            </div>
        </div>
    );
}
