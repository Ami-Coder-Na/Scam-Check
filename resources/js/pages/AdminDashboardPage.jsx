import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    BarChart3, FileText, Scale, Users, BookOpen, ShieldAlert, Check, X, Eye, Link2, Lock, Settings, LogOut, ExternalLink, Menu
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';

export default function AdminDashboardPage() {
    const { user, loading, login, logout } = useAuth();
    const { lang } = useLang();

    const [adminEmail, setAdminEmail] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [loginLoading, setLoginLoading] = useState(false);

    const [tab, setTab] = useState('overview');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [overview, setOverview] = useState(null);
    const [reports, setReports] = useState([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [selectedReport, setSelectedReport] = useState(null);
    const [modNote, setModNote] = useState('');
    const [disputesData, setDisputesData] = useState(null);
    const [usersData, setUsersData] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);
    const [categories, setCategories] = useState([]);
    const [articles, setArticles] = useState([]);
    const [articleCategories, setArticleCategories] = useState([]);
    const [settingsList, setSettingsList] = useState([]);
    const [settingsMsg, setSettingsMsg] = useState('');
    const [newArticle, setNewArticle] = useState({
        article_category_id: '1', title_en: '', title_bn: '', content_en: '', content_bn: '', content_type: 'guide', status: 'published',
    });

    const loadOverview = () => api.get('/admin/overview').then((r) => setOverview(r.data)).catch(() => {});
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

    if (!loading && (!user || !user.is_staff)) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#041521] via-[#072538] to-[#0b3b52] flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl space-y-5">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-slate-900 text-teal-400 flex items-center justify-center">
                            <ShieldAlert className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-slate-900">ScamCheck BD Admin</h1>
                            <p className="text-xs text-slate-500">Authorized Staff & Moderator Portal</p>
                        </div>
                    </div>

                    {loginError && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                            {loginError}
                        </div>
                    )}

                    <form onSubmit={handleAdminLogin} className="space-y-3 text-xs">
                        <input
                            required
                            type="text"
                            placeholder="Admin Email or Phone *"
                            value={adminEmail}
                            onChange={(e) => setAdminEmail(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:outline-none"
                        />
                        <input
                            required
                            type="password"
                            placeholder="Password *"
                            value={adminPassword}
                            onChange={(e) => setAdminPassword(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:outline-none"
                        />
                        <button
                            type="submit"
                            disabled={loginLoading}
                            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer"
                        >
                            {loginLoading ? 'Signing in...' : 'Sign In to Admin Panel'}
                        </button>
                    </form>

                    <div className="text-center pt-2 border-t border-slate-100">
                        <Link to="/" className="text-xs text-teal-700 font-semibold hover:underline">
                            ← Back to Public Website
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const openReport = async (id) => {
        const { data } = await api.get(`/admin/reports/${id}`);
        setSelectedReport(data.report);
    };

    const moderateReport = async (decision) => {
        if (!selectedReport) return;
        await api.post(`/admin/reports/${selectedReport.id}/moderate`, { decision, note: modNote });
        setModNote('');
        await openReport(selectedReport.id);
        loadReports();
        loadOverview();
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

    const toggleUser = async (id) => {
        await api.post(`/admin/users/${id}/toggle-status`);
        loadUsers();
    };

    const createArticle = async (e) => {
        e.preventDefault();
        await api.post('/admin/articles', newArticle);
        setNewArticle({ article_category_id: '1', title_en: '', title_bn: '', content_en: '', content_bn: '', content_type: 'guide', status: 'published' });
        loadContent();
    };

    const navItems = [
        { id: 'overview', icon: BarChart3, label: 'Overview' },
        { id: 'reports', icon: FileText, label: 'Reports & Moderation', badge: overview?.stats?.pending_reports || 0 },
        { id: 'disputes', icon: Scale, label: 'Disputes & Comments', badge: overview?.stats?.pending_disputes || 0 },
        ...(user?.is_admin ? [
            { id: 'content', icon: BookOpen, label: 'Categories & News' },
            { id: 'users', icon: Users, label: 'Users' },
            { id: 'settings', icon: Settings, label: 'Site Settings' },
            { id: 'logs', icon: Lock, label: 'Audit Logs' },
        ] : []),
    ];

    return (
        <div className="min-h-screen flex bg-slate-100">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden" />
            )}

            {/* Admin Sidebar (White Mode) */}
            <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white text-slate-800 border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                <div>
                    <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-200">
                        <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0 shadow-xs">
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
                                        active ? 'bg-teal-50 text-teal-800 border border-teal-200' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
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
                    <div className="px-2 py-1">
                        <div className="font-bold text-slate-900 truncate">{user?.name}</div>
                        <div className="text-[11px] text-teal-700 font-medium capitalize">{user?.roles?.join(', ')}</div>
                    </div>
                    <Link to="/" className="w-full px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold flex items-center gap-2">
                        <ExternalLink className="w-3.5 h-3.5" /> Public Website
                    </Link>
                    <button onClick={logout} className="w-full px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-semibold flex items-center gap-2 cursor-pointer">
                        <LogOut className="w-3.5 h-3.5" /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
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
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
                        {[
                            { label: 'Total Reports', val: overview.stats.total_reports },
                            { label: 'Pending Review', val: overview.stats.pending_reports, highlight: 'text-amber-700' },
                            { label: 'Approved Public', val: overview.stats.approved_public_reports, highlight: 'text-emerald-700' },
                            { label: 'Disputed', val: overview.stats.disputed_reports, highlight: 'text-orange-700' },
                            { label: 'Approval Rate', val: `${overview.stats.approval_rate}%` },
                        ].map((s, i) => (
                            <div key={i} className="bg-white rounded-xl border border-slate-200 p-4">
                                <div className="text-xs text-slate-500">{s.label}</div>
                                <div className={`text-2xl font-bold mt-1 ${s.highlight || 'text-slate-900'}`}>{s.val}</div>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5">
                            <h3 className="text-sm font-bold text-slate-900 mb-3">Reports by Category</h3>
                            <div className="space-y-2 text-xs">
                                {overview.by_category.map((c) => (
                                    <div key={c.id} className="flex items-center justify-between py-1.5 border-b border-slate-100">
                                        <span>{lang === 'bn' ? c.name_bn : c.name_en}</span>
                                        <span className="font-bold text-slate-800">{c.reports_count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="bg-white rounded-2xl border border-slate-200 p-5">
                            <h3 className="text-sm font-bold text-slate-900 mb-3">Recent System Activities</h3>
                            <div className="space-y-2 text-xs">
                                {overview.recent_activities.slice(0, 8).map((a) => (
                                    <div key={a.id} className="flex items-center justify-between py-1.5 border-b border-slate-100">
                                        <span className="font-mono text-slate-700">{a.action}</span>
                                        <span className="text-slate-400">{new Date(a.created_at).toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* REPORTS & MODERATION TAB */}
            {tab === 'reports' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1 space-y-3">
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs">
                            <option value="">All Statuses</option>
                            <option value="pending_review">Pending Review</option>
                            <option value="community_reported">Community Reported</option>
                            <option value="under_review">Under Review</option>
                            <option value="reviewed_evidence_available">Reviewed – Evidence Available</option>
                            <option value="disputed">Disputed</option>
                            <option value="rejected">Rejected</option>
                        </select>
                        <div className="space-y-2 max-h-[600px] overflow-y-auto">
                            {reports.map((r) => (
                                <button
                                    key={r.id}
                                    onClick={() => openReport(r.id)}
                                    className={`w-full text-left p-3.5 rounded-xl border text-xs cursor-pointer ${
                                        selectedReport?.id === r.id ? 'border-teal-600 bg-teal-50' : 'border-slate-200 bg-white hover:border-slate-300'
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-mono text-[11px] text-slate-400">{r.tracking_id}</span>
                                        <StatusBadge status={r.status} />
                                    </div>
                                    <div className="font-bold text-slate-900 line-clamp-1">{r.title}</div>
                                    <div className="text-slate-500 mt-0.5">{r.entity_name}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-2">
                        {selectedReport ? (
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-xs">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <div className="font-mono text-slate-400">{selectedReport.tracking_id}</div>
                                        <h2 className="text-lg font-bold text-slate-900">{selectedReport.title}</h2>
                                    </div>
                                    <StatusBadge status={selectedReport.status} />
                                </div>

                                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl">
                                    <div><strong>Entity:</strong> {selectedReport.entity_name}</div>
                                    <div><strong>Phone:</strong> {selectedReport.phone_number || 'N/A'}</div>
                                    <div><strong>MFS:</strong> {selectedReport.mfs_account_type} {selectedReport.mfs_account_number}</div>
                                    <div><strong>District:</strong> {selectedReport.district || 'N/A'}</div>
                                </div>

                                <p className="text-slate-700 leading-relaxed whitespace-pre-line">{selectedReport.description}</p>

                                {/* Evidence Files */}
                                <div>
                                    <h4 className="font-bold text-slate-900 mb-2">Uploaded Evidence ({selectedReport.evidence_files?.length || 0})</h4>
                                    <div className="space-y-2">
                                        {(selectedReport.evidence_files || []).map((ev) => (
                                            <div key={ev.id} className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200">
                                                <a href={`/api/v1/evidence/${ev.id}`} target="_blank" rel="noreferrer" className="text-teal-700 font-semibold hover:underline inline-flex items-center gap-1">
                                                    <Eye className="w-3.5 h-3.5" /> {ev.original_name}
                                                </a>
                                                <button onClick={() => toggleEvidencePublic(ev.id)} className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${ev.is_public_approved ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                                                    {ev.is_public_approved ? 'Public Approved' : 'Private Only (Click to Approve)'}
                                                </button>
                                            </div>
                                        ))}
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
                                    <div className="flex flex-wrap gap-2">
                                        <button onClick={() => moderateReport('approve_community')} className="px-3 py-2 rounded-lg bg-sky-600 text-white font-semibold cursor-pointer">Approve (Community Reported)</button>
                                        <button onClick={() => moderateReport('approve_reviewed')} className="px-3 py-2 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer">Approve (Evidence Available)</button>
                                        <button onClick={() => moderateReport('under_review')} className="px-3 py-2 rounded-lg bg-amber-600 text-white font-semibold cursor-pointer">Mark Under Review</button>
                                        <button onClick={() => moderateReport('request_evidence')} className="px-3 py-2 rounded-lg bg-slate-700 text-white font-semibold cursor-pointer">Request Evidence</button>
                                        <button onClick={() => moderateReport('disputed')} className="px-3 py-2 rounded-lg bg-orange-600 text-white font-semibold cursor-pointer">Mark Disputed</button>
                                        <button onClick={() => moderateReport('reject')} className="px-3 py-2 rounded-lg bg-red-600 text-white font-semibold cursor-pointer">Reject</button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
                                Select a report from the list to review details and moderate.
                            </div>
                        )}
                    </div>
                </div>
            )}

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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
                    <form onSubmit={createArticle} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                        <h3 className="text-sm font-bold text-slate-900">Publish Awareness Article</h3>
                        <select value={newArticle.article_category_id} onChange={(e) => setNewArticle({ ...newArticle, article_category_id: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg">
                            {articleCategories.map((ac) => <option key={ac.id} value={ac.id}>{ac.name_en} / {ac.name_bn}</option>)}
                        </select>
                        <input required placeholder="Title (English)" value={newArticle.title_en} onChange={(e) => setNewArticle({ ...newArticle, title_en: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                        <input required placeholder="Title (Bangla)" value={newArticle.title_bn} onChange={(e) => setNewArticle({ ...newArticle, title_bn: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                        <textarea required rows={3} placeholder="Content (English)" value={newArticle.content_en} onChange={(e) => setNewArticle({ ...newArticle, content_en: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                        <textarea required rows={3} placeholder="Content (Bangla)" value={newArticle.content_bn} onChange={(e) => setNewArticle({ ...newArticle, content_bn: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                        <button type="submit" className="px-4 py-2 rounded-lg bg-teal-700 text-white font-semibold cursor-pointer">Publish Article</button>
                    </form>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                        <h3 className="text-sm font-bold text-slate-900 mb-2">Categories ({categories.length}) & Articles ({articles.length})</h3>
                        {articles.map((a) => (
                            <div key={a.id} className="p-2.5 border border-slate-100 rounded-lg flex justify-between">
                                <span className="font-semibold">{a.title_en}</span>
                                <span className="uppercase text-teal-700">{a.status}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* USERS TAB */}
            {tab === 'users' && (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 overflow-x-auto text-xs">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-200 text-slate-500">
                                <th className="py-2">Name</th>
                                <th>Email</th>
                                <th>Roles</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usersData.map((u) => (
                                <tr key={u.id} className="border-b border-slate-100">
                                    <td className="py-2.5 font-semibold">{u.name}</td>
                                    <td>{u.email}</td>
                                    <td>{u.roles?.map((r) => r.name).join(', ')}</td>
                                    <td>{u.is_active ? 'Active' : 'Suspended'}</td>
                                    <td>
                                        <button onClick={() => toggleUser(u.id)} className="px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 cursor-pointer">
                                            {u.is_active ? 'Suspend' : 'Activate'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* SITE SETTINGS TAB */}
            {tab === 'settings' && (
                <form onSubmit={saveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-xs max-w-2xl">
                    <h3 className="text-sm font-bold text-slate-900">Dynamic Website Settings</h3>
                    {settingsMsg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium">{settingsMsg}</div>}
                    <div className="space-y-3">
                        {settingsList.map((s, idx) => (
                            <div key={s.key} className="space-y-1">
                                <label className="font-mono font-semibold text-slate-700 block">{s.key}</label>
                                <input
                                    value={s.value || ''}
                                    onChange={(e) => {
                                        const next = [...settingsList];
                                        next[idx] = { ...s, value: e.target.value };
                                        setSettingsList(next);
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
            )}

            {/* AUDIT LOGS TAB */}
            {tab === 'logs' && (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 text-xs space-y-2">
                    {auditLogs.map((l) => (
                        <div key={l.id} className="flex justify-between py-1.5 border-b border-slate-100">
                            <span><strong className="font-mono">{l.action}</strong> — {l.user?.email || 'Guest'} ({l.ip_address})</span>
                            <span className="text-slate-400">{new Date(l.created_at).toLocaleString()}</span>
                        </div>
                    ))}
                </div>
            )}
                </main>
            </div>
        </div>
    );
}
