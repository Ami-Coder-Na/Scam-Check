import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    AlertTriangle, Bookmark, Calendar, ExternalLink, FileCheck2, Flag,
    MapPin, MessageSquare, Share2, ShieldAlert, ThumbsUp, Scale, ChevronLeft, ChevronRight
} from 'lucide-react';
import api from '../lib/api';
import { useLang } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function ReportDetailPage() {
    const { slug } = useParams();
    const { lang } = useLang();
    const { user } = useAuth();

    const [report, setReport] = useState(null);
    const [related, setRelated] = useState([]);
    const [loading, setLoading] = useState(true);
    const [commentBody, setCommentBody] = useState('');
    const [feedbackMsg, setFeedbackMsg] = useState('');
    const [modal, setModal] = useState(null); // 'dispute' | 'response' | 'abuse' | null
    const [formState, setFormState] = useState({});
    const [activeImg, setActiveImg] = useState(0);

    const load = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/reports/${slug}`);
            setReport(data.report);
            setRelated(data.related_reports || []);
        } catch {
            setReport(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [slug]);

    const handleHelpful = async () => {
        const { data } = await api.post(`/reports/${report.id}/helpful`);
        setReport((r) => ({ ...r, helpful_count: data.helpful_count }));
    };

    const handleBookmark = async () => {
        if (!user) {
            setFeedbackMsg(lang === 'bn' ? 'বুকমার্ক করতে লগইন করুন।' : 'Please login to bookmark reports.');
            return;
        }
        const { data } = await api.post(`/reports/${report.id}/bookmark`);
        setReport((r) => ({ ...r, is_bookmarked: data.bookmarked }));
    };

    const handleShare = () => {
        navigator.clipboard?.writeText(window.location.href);
        setFeedbackMsg(lang === 'bn' ? 'লিংক কপি করা হয়েছে!' : 'Report link copied to clipboard!');
    };

    const submitComment = async (e) => {
        e.preventDefault();
        if (!commentBody.trim()) return;
        try {
            const { data } = await api.post(`/reports/${report.id}/comments`, { body: commentBody });
            setCommentBody('');
            setFeedbackMsg(data.message);
        } catch (err) {
            setFeedbackMsg(err.response?.data?.message || 'Error submitting comment.');
        }
    };

    const submitModalForm = async (e) => {
        e.preventDefault();
        try {
            if (modal === 'dispute') {
                const { data } = await api.post(`/reports/${report.id}/disputes`, formState);
                setFeedbackMsg(data.message);
            } else if (modal === 'response') {
                const { data } = await api.post(`/reports/${report.id}/responses`, formState);
                setFeedbackMsg(data.message);
            } else if (modal === 'abuse') {
                const { data } = await api.post(`/reports/${report.id}/abuse`, formState);
                setFeedbackMsg(data.message);
            }
            setModal(null);
            setFormState({});
        } catch (err) {
            setFeedbackMsg(err.response?.data?.message || 'Submission failed.');
        }
    };

    if (loading) {
        return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-slate-500">Loading...</div>;
    }

    if (!report) {
        return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-slate-600">Report not found.</div>;
    }

    return (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
            {/* Legal Notice */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-950 shadow-2xs">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                    <strong>{lang === 'bn' ? 'দায়িত্বশীল তথ্য নীতি:' : 'Responsible Moderation Notice:'}</strong>{' '}
                    {lang === 'bn'
                        ? 'এই রিপোর্টটি কমিউনিটির একজন সদস্যের অভিযোগ এবং মডারেটর রিভিউয়ের ভিত্তিতে প্রকাশিত। এটি আইনি রায় নয়। সংশ্লিষ্ট পক্ষ চাইলে প্রমাণসহ ডিসপিউট বা জবাব জমা দিতে পারেন।'
                        : 'This report reflects a community allegation reviewed for publication standards, not a legal conviction. Reported parties may submit an official response or dispute.'}
                </div>
            </div>

            {feedbackMsg && (
                <div className="bg-teal-50 border border-teal-200 text-teal-900 px-4 py-3 rounded-xl text-xs font-semibold">
                    {feedbackMsg}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 space-y-6">
            {/* Main Card */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                {/* Top Evidence / Category Image Slider */}
                {(() => {
                    const imageEvidences = (report.evidence_files || []).filter((ev) => ev.mime_type?.startsWith('image/'));
                    const slides = imageEvidences.length > 0
                        ? imageEvidences.map((ev) => ({ src: `/api/v1/evidence/${ev.id}`, alt: ev.original_name, isProof: true }))
                        : [{ src: `/images/categories/${report.category?.slug || 'online-shopping-scam'}.jpg`, alt: report.entity_name, isProof: false }];

                    const currentIdx = activeImg % slides.length;
                    const current = slides[currentIdx];

                    return (
                        <div className="bg-slate-100 border-b border-slate-200">
                            <div className="h-56 sm:h-80 w-full overflow-hidden relative group">
                                <img
                                    src={current.src}
                                    alt={current.alt}
                                    className="w-full h-full object-cover transition-all duration-300"
                                />
                                {current.isProof && (
                                    <span className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-emerald-600/95 text-white text-xs font-bold shadow-sm">
                                        {lang === 'bn' ? 'প্রমাণ সংযুক্ত' : 'Verified Evidence'}
                                    </span>
                                )}
                                {slides.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setActiveImg((i) => (i - 1 + slides.length) % slides.length)}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-900/60 hover:bg-slate-900/80 text-white flex items-center justify-center cursor-pointer"
                                            aria-label="Previous image"
                                        >
                                            <ChevronLeft className="w-5 h-5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setActiveImg((i) => (i + 1) % slides.length)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-900/60 hover:bg-slate-900/80 text-white flex items-center justify-center cursor-pointer"
                                            aria-label="Next image"
                                        >
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                                            {slides.map((_, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => setActiveImg(idx)}
                                                    className={`w-2 h-2 rounded-full transition-all cursor-pointer ${idx === currentIdx ? 'bg-white w-5' : 'bg-white/60'}`}
                                                    aria-label={`Slide ${idx + 1}`}
                                                />
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                            {slides.length > 1 && (
                                <div className="p-3 flex gap-2 overflow-x-auto bg-slate-50">
                                    {slides.map((s, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => setActiveImg(idx)}
                                            className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${idx === currentIdx ? 'border-teal-600' : 'border-slate-200'}`}
                                        >
                                            <img src={s.src} alt={s.alt} className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })()}

                <div className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div>
                        <div className="text-xs font-mono text-slate-400 mb-1">
                            {lang === 'bn' ? 'রিপোর্ট আইডি:' : 'Reference ID:'} {report.tracking_id}
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{report.title}</h1>
                    </div>
                    <StatusBadge status={report.status} />
                </div>

                {/* Key Entity Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-slate-50 rounded-xl p-4 border border-slate-100 text-xs mb-6">
                    <div>
                        <span className="text-slate-500 block">{lang === 'bn' ? 'অভিযুক্ত এন্টিটি' : 'Reported Entity'}</span>
                        <span className="font-bold text-slate-900 text-sm">{report.entity_name}</span>
                        {report.entity && (
                            <Link to={`/entities/${report.entity.entity_uid}`} className="block text-teal-700 hover:underline mt-0.5">
                                {report.entity.entity_uid} ({report.entity.submitted_reports_count} reports)
                            </Link>
                        )}
                    </div>
                    <div>
                        <span className="text-slate-500 block">{lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}</span>
                        <Link to={`/categories/${report.category?.slug}`} className="font-semibold text-teal-700 hover:underline">
                            {lang === 'bn' ? report.category?.name_bn : report.category?.name_en}
                        </Link>
                    </div>
                    <div>
                        <span className="text-slate-500 block">{lang === 'bn' ? 'ফোন / MFS (আংশিক গোপন)' : 'Phone / MFS (Masked)'}</span>
                        <span className="font-mono font-semibold text-slate-800">{report.masked_phone || report.masked_mfs || 'N/A'}</span>
                    </div>
                    {report.website_url && (
                        <div>
                            <span className="text-slate-500 block">{lang === 'bn' ? 'ওয়েবসাইট' : 'Website'}</span>
                            <span className="inline-flex items-center gap-1 font-medium text-slate-800 break-all">
                                <ExternalLink className="w-3 h-3" /> {report.website_url}
                            </span>
                        </div>
                    )}
                    {report.facebook_url && (
                        <div>
                            <span className="text-slate-500 block">{lang === 'bn' ? 'ফেসবুক লিংক' : 'Facebook URL'}</span>
                            <span className="font-medium text-slate-800 break-all">{report.facebook_url}</span>
                        </div>
                    )}
                    <div>
                        <span className="text-slate-500 block">{lang === 'bn' ? 'এলাকা ও তারিখ' : 'Location & Incident Date'}</span>
                        <span className="inline-flex items-center gap-2 text-slate-800">
                            {report.district && <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {report.district}</span>}
                            {report.incident_date && <span className="inline-flex items-center gap-1"><Calendar className="w-3 h-3" /> {report.incident_date}</span>}
                        </span>
                    </div>
                    {report.financial_loss_bdt > 0 && (
                        <div>
                            <span className="text-slate-500 block">{lang === 'bn' ? 'আনুমানিক আর্থিক ক্ষতি' : 'Reported Loss'}</span>
                            <span className="font-bold text-rose-700">৳ {Number(report.financial_loss_bdt).toLocaleString()}</span>
                        </div>
                    )}
                </div>

                {/* Narrative */}
                <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                    <div>
                        <h3 className="font-bold text-slate-900 mb-1">{lang === 'bn' ? 'ঘটনার বিবরণ' : 'Incident Description'}</h3>
                        <p className="whitespace-pre-line">{report.description}</p>
                    </div>
                    {report.how_fraud_occurred && (
                        <div>
                            <h3 className="font-bold text-slate-900 mb-1">{lang === 'bn' ? 'প্রতারণা যেভাবে ঘটেছে' : 'How the Incident Occurred'}</h3>
                            <p className="whitespace-pre-line">{report.how_fraud_occurred}</p>
                        </div>
                    )}
                    {report.admin_review_note && (
                        <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 text-xs text-teal-900">
                            <strong className="block mb-1">{lang === 'bn' ? 'মডারেটর পর্যালোচনা নোট:' : 'Moderator Review Note:'}</strong>
                            {report.admin_review_note}
                        </div>
                    )}
                </div>

                {/* Public Approved Evidence */}
                {report.evidence_files?.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-slate-100">
                        <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                            <FileCheck2 className="w-4 h-4 text-emerald-600" />
                            {lang === 'bn' ? 'অনুমোদিত প্রমাণাদি' : 'Approved Public Evidence'}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {report.evidence_files.map((ev) => (
                                <a
                                    key={ev.id}
                                    href={`/api/v1/evidence/${ev.id}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-3 rounded-xl border border-slate-200 hover:border-teal-400 flex items-center justify-between text-xs"
                                >
                                    <span className="font-medium text-slate-800 truncate">{ev.original_name}</span>
                                    <span className="text-teal-700 font-semibold shrink-0 ml-2">View</span>
                                </a>
                            ))}
                        </div>
                    </div>
                )}

                {/* Action Toolbar */}
                <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                    <button onClick={handleHelpful} className="px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
                        <ThumbsUp className="w-3.5 h-3.5 text-teal-600" />
                        {lang === 'bn' ? 'সহায়ক' : 'Helpful'} ({report.helpful_count})
                    </button>
                    <button onClick={handleBookmark} className={`px-3.5 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${report.is_bookmarked ? 'bg-teal-50 border-teal-300 text-teal-800' : 'border-slate-200 hover:bg-slate-50'}`}>
                        <Bookmark className="w-3.5 h-3.5" />
                        {report.is_bookmarked ? (lang === 'bn' ? 'সংরক্ষিত' : 'Saved') : (lang === 'bn' ? 'সেভ করুন' : 'Bookmark')}
                    </button>
                    <button onClick={handleShare} className="px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
                        <Share2 className="w-3.5 h-3.5" />
                        {lang === 'bn' ? 'শেয়ার' : 'Share'}
                    </button>

                    <div className="ml-auto flex flex-wrap gap-2">
                        <button onClick={() => setModal('response')} className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer">
                            <Scale className="w-3.5 h-3.5" />
                            {lang === 'bn' ? 'অফিসিয়াল জবাব দিন' : 'Submit Response'}
                        </button>
                        <button onClick={() => setModal('dispute')} className="px-3 py-2 rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200 text-xs font-semibold text-orange-800 inline-flex items-center gap-1.5 cursor-pointer">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            {lang === 'bn' ? 'আপত্তি / ডিসপিউট' : 'Dispute Report'}
                        </button>
                        <button onClick={() => setModal('abuse')} className="px-3 py-2 rounded-lg text-xs text-slate-500 hover:text-red-600 inline-flex items-center gap-1 cursor-pointer">
                            <Flag className="w-3.5 h-3.5" />
                            {lang === 'bn' ? 'অভিযোগ' : 'Flag'}
                        </button>
                    </div>
                </div>
                </div>
            </div>

            {/* Official Responses */}
            {report.responses?.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                    <h3 className="text-sm font-bold text-slate-900 mb-3">
                        {lang === 'bn' ? 'সংশ্লিষ্ট পক্ষের আনুষ্ঠানিক বক্তব্য' : 'Official Responses from Reported Party'}
                    </h3>
                    <div className="space-y-3">
                        {report.responses.map((resp) => (
                            <div key={resp.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                                <div className="font-bold text-slate-900 mb-1">{resp.respondent_name} ({resp.respondent_role})</div>
                                <p className="text-slate-700 leading-relaxed">{resp.response_text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Moderated Community Comments */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-teal-600" />
                    {lang === 'bn' ? 'কমিউনিটি মন্তব্য (মডারেটেড)' : 'Community Comments (Moderated)'}
                </h3>

                {user ? (
                    <form onSubmit={submitComment} className="mb-5 flex gap-2">
                        <input
                            type="text"
                            value={commentBody}
                            onChange={(e) => setCommentBody(e.target.value)}
                            placeholder={lang === 'bn' ? 'তথ্যপূর্ণ মন্তব্য লিখুন (প্রকাশের আগে রিভিউ হবে)...' : 'Add a helpful comment (moderated before publishing)...'}
                            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-teal-500"
                        />
                        <button type="submit" className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold cursor-pointer">
                            {lang === 'bn' ? 'জমা দিন' : 'Post'}
                        </button>
                    </form>
                ) : (
                    <p className="text-xs text-slate-500 mb-4">
                        <Link to="/login" className="text-teal-700 font-semibold hover:underline">{lang === 'bn' ? 'লগইন করুন' : 'Login'}</Link>{' '}
                        {lang === 'bn' ? 'মন্তব্য করার জন্য।' : 'to post a moderated comment.'}
                    </p>
                )}

                <div className="space-y-3">
                    {(report.comments || []).map((c) => (
                        <div key={c.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                            <div className="font-semibold text-slate-900 mb-1">{c.user?.name || 'Member'}</div>
                            <p className="text-slate-700">{c.body}</p>
                        </div>
                    ))}
                </div>
            </div>
            </div>

                {/* Right Sidebar */}
                <aside className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                        <h3 className="text-sm font-bold text-slate-900">
                            {lang === 'bn' ? 'অবস্থার ইতিহাস' : 'Moderation Timeline'}
                        </h3>
                        <div className="space-y-2.5">
                            {(report.status_history || []).map((h) => (
                                <div key={h.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                                    <div className="font-bold text-slate-800">{h.new_status}</div>
                                    {h.reason && <div className="text-slate-600 mt-0.5">{h.reason}</div>}
                                    <div className="text-[11px] text-slate-500 mt-1">{new Date(h.created_at).toLocaleDateString()}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {related.length > 0 && (
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                            <h3 className="text-sm font-bold text-slate-900">{lang === 'bn' ? 'সম্পর্কিত রিপোর্ট' : 'Related Reports'}</h3>
                            <div className="space-y-2.5">
                                {related.map((r) => (
                                    <Link key={r.id} to={`/reports/${r.slug}`} className="block rounded-xl border border-slate-200 p-3.5 hover:border-teal-400 hover-lift text-xs">
                                        <div className="font-bold text-slate-900 mb-1.5 line-clamp-2">{r.title}</div>
                                        <StatusBadge status={r.status} />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </aside>
            </div>

            {/* Modal for Dispute / Official Response / Abuse */}
            {modal && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-900 mb-3">
                            {modal === 'dispute' && (lang === 'bn' ? 'রিপোর্টের বিরুদ্ধে আপত্তি / ডিসপিউট' : 'Submit a Dispute')}
                            {modal === 'response' && (lang === 'bn' ? 'অফিসিয়াল জবাব জমা দিন' : 'Submit Official Response')}
                            {modal === 'abuse' && (lang === 'bn' ? 'অসত্য বা ক্ষতিকর কন্টেন্ট রিপোর্ট' : 'Report Inaccurate / Abusive Content')}
                        </h3>
                        <form onSubmit={submitModalForm} className="space-y-3 text-xs">
                            {modal === 'dispute' && (
                                <>
                                    <input required placeholder="Your Name" onChange={(e) => setFormState({ ...formState, claimant_name: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                                    <input required type="email" placeholder="Your Email" onChange={(e) => setFormState({ ...formState, claimant_email: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                                    <input required placeholder="Relationship (e.g. Owner, Representative)" onChange={(e) => setFormState({ ...formState, relationship: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                                    <input required placeholder="Dispute Reason" onChange={(e) => setFormState({ ...formState, reason: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                                    <textarea required rows={4} placeholder="Detailed explanation & facts..." onChange={(e) => setFormState({ ...formState, details: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                                </>
                            )}
                            {modal === 'response' && (
                                <>
                                    <input required placeholder="Respondent Name" onChange={(e) => setFormState({ ...formState, respondent_name: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                                    <input required type="email" placeholder="Respondent Email" onChange={(e) => setFormState({ ...formState, respondent_email: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                                    <select required onChange={(e) => setFormState({ ...formState, respondent_role: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg">
                                        <option value="">Select Role</option>
                                        <option value="reported_party">Reported Party</option>
                                        <option value="representative">Authorized Representative</option>
                                    </select>
                                    <textarea required rows={4} placeholder="Official statement..." onChange={(e) => setFormState({ ...formState, response_text: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                                </>
                            )}
                            {modal === 'abuse' && (
                                <>
                                    <input required placeholder="Reason (e.g. Personal info exposed, False claim)" onChange={(e) => setFormState({ ...formState, reason: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                                    <textarea rows={3} placeholder="Additional details..." onChange={(e) => setFormState({ ...formState, details: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                                </>
                            )}
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setModal(null)} className="px-4 py-2 rounded-lg border border-slate-200 cursor-pointer">Cancel</button>
                                <button type="submit" className="px-4 py-2 rounded-lg bg-teal-700 text-white font-semibold cursor-pointer">Submit</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
