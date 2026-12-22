import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, MapPin, Calendar, MessageSquare, Eye, AlertCircle, Building2, RotateCcw } from 'lucide-react';
import api from '../lib/api';
import { useLang } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';

const DISTRICTS = ['Dhaka', 'Chattogram', 'Rajshahi', 'Sylhet', 'Khulna', 'Barishal', 'Rangpur', 'Mymensingh', 'Cumilla', 'Gazipur', 'Narayanganj'];

export default function SearchPage() {
    const { lang } = useLang();
    const [searchParams, setSearchParams] = useSearchParams();
    const [q, setQ] = useState(searchParams.get('q') || '');
    const [category, setCategory] = useState(searchParams.get('category') || '');
    const [status, setStatus] = useState(searchParams.get('status') || '');
    const [district, setDistrict] = useState(searchParams.get('district') || '');
    const [scamType, setScamType] = useState(searchParams.get('scam_type') || '');
    const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
    const [page, setPage] = useState(1);

    const [categories, setCategories] = useState([]);
    const [results, setResults] = useState(null);
    const [similarEntities, setSimilarEntities] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/categories').then((res) => setCategories(res.data.categories || [])).catch(() => {});
    }, []);

    useEffect(() => {
        const fetchResults = async () => {
            setLoading(true);
            try {
                const params = { q, category, status, district, scam_type: scamType, sort, page };
                const { data } = await api.get('/reports/search', { params });
                setResults(data.reports);
                setSimilarEntities(data.similar_entities || []);
            } catch {
                setResults(null);
            } finally {
                setLoading(false);
            }
        };
        fetchResults();
    }, [q, category, status, district, scamType, sort, page]);

    const applySearch = (e) => {
        e.preventDefault();
        setPage(1);
        setSearchParams({
            ...(q ? { q } : {}),
            ...(category ? { category } : {}),
            ...(status ? { status } : {}),
            ...(district ? { district } : {}),
            ...(scamType ? { scam_type: scamType } : {}),
            sort,
        });
    };

    return (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    {lang === 'bn' ? 'রিপোর্ট অনুসন্ধান ও যাচাই' : 'Search & Investigate Reports'}
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                    {lang === 'bn'
                        ? 'ফোন নম্বর, bKash/Nagad নম্বর, ফেসবুক পেজ, ওয়েবসাইট, ব্যক্তি বা ট্র্যাকিং আইডি দিয়ে খুঁজুন।'
                        : 'Search by phone number, MFS account, Facebook page, website domain, person, or tracking ID.'}
                </p>
            </div>

            {/* Search & Filter Bar */}
            <form onSubmit={applySearch} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs mb-6 space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus-within:bg-white focus-within:border-teal-500">
                        <Search className="w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            value={q}
                            onChange={(e) => { setQ(e.target.value); setPage(1); }}
                            placeholder={lang === 'bn' ? 'নাম, ফোন, ডোমেইন, ফেসবুক লিংক বা SA-BD-... লিখুন' : 'Name, phone, domain, Facebook URL, or SA-BD-...'}
                            className="w-full bg-transparent text-sm focus:outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
                    >
                        {lang === 'bn' ? 'খুঁজুন' : 'Search'}
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
                    <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
                        <option value="">{lang === 'bn' ? 'সব ক্যাটাগরি' : 'All Categories'}</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.slug}>{lang === 'bn' ? c.name_bn : c.name_en}</option>
                        ))}
                    </select>

                    <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
                        <option value="">{lang === 'bn' ? 'সব অবস্থা (Status)' : 'All Statuses'}</option>
                        <option value="community_reported">{lang === 'bn' ? 'কমিউনিটি রিপোর্ট' : 'Community Reported'}</option>
                        <option value="under_review">{lang === 'bn' ? 'পর্যালোচনাধীন' : 'Under Review'}</option>
                        <option value="reviewed_evidence_available">{lang === 'bn' ? 'যাচাইকৃত (প্রমাণসহ)' : 'Reviewed – Evidence Available'}</option>
                        <option value="disputed">{lang === 'bn' ? 'ডিসপিউটেড' : 'Disputed'}</option>
                        <option value="resolved">{lang === 'bn' ? 'সমাধানকৃত' : 'Resolved'}</option>
                    </select>

                    <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }} className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
                        <option value="">{lang === 'bn' ? 'সব জেলা' : 'All Districts'}</option>
                        {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>

                    <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
                        <option value="newest">{lang === 'bn' ? 'সর্বশেষ রিপোর্ট' : 'Newest First'}</option>
                        <option value="relevant">{lang === 'bn' ? 'সবচেয়ে প্রাসঙ্গিক' : 'Most Relevant'}</option>
                        <option value="most_discussed">{lang === 'bn' ? 'সবচেয়ে আলোচিত' : 'Most Discussed'}</option>
                    </select>
                </div>

                {(q || category || status || district || scamType) && (
                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={() => { setQ(''); setCategory(''); setStatus(''); setDistrict(''); setScamType(''); setSort('newest'); setPage(1); setSearchParams({}); }}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            {lang === 'bn' ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}
                        </button>
                    </div>
                )}
            </form>

            {/* Disclaimer Banner */}
            <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                    {lang === 'bn'
                        ? 'গুরুত্বপূর্ণ: এখানে প্রদর্শিত রিপোর্টগুলো কমিউনিটির অভিযোগ ও মডারেটর রিভিউয়ের ফলাফল। কোনো রিপোর্ট থাকা মানেই চূড়ান্ত আইনি দোষী প্রমাণিত হওয়া নয়।'
                        : 'Important: Listed reports represent community allegations and moderation reviews—not legal determinations of guilt.'}
                </p>
            </div>

            {/* Similar Entities */}
            {similarEntities.length > 0 && (
                <div className="mb-6">
                    <h2 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-teal-600" />
                        {lang === 'bn' ? 'সংশ্লিষ্ট এন্টিটি প্রোফাইল' : 'Matching Entity Profiles'}
                    </h2>
                    <div className="flex flex-wrap gap-2.5">
                        {similarEntities.map((ent) => (
                            <Link
                                key={ent.entity_uid}
                                to={`/entities/${ent.entity_uid}`}
                                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-teal-400 text-xs flex items-center gap-2 shadow-2xs"
                            >
                                <span className="font-semibold text-slate-900">{ent.name}</span>
                                <span className="text-slate-500">({ent.submitted_reports_count} reports)</span>
                                <StatusBadge status={ent.public_status} />
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Results Grid */}
            {loading ? (
                <div className="py-12 text-center text-sm text-slate-500">
                    {lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading reports...'}
                </div>
            ) : results?.data?.length ? (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {results.data.map((r) => (
                            <Link
                                key={r.id}
                                to={`/reports/${r.slug}`}
                                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-teal-400 hover-lift transition flex flex-col justify-between group"
                            >
                                <div>
                                    <div className="h-44 w-full bg-teal-50 relative overflow-hidden border-b border-slate-100">
                                        <img
                                            src={r.thumbnail_url || `/images/categories/${r.category?.slug || 'online-shopping-scam'}.jpg`}
                                            alt={r.entity_name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                        {r.has_evidence && (
                                            <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-emerald-600/95 text-white text-[10px] font-bold shadow-xs">
                                                {lang === 'bn' ? 'প্রমাণ সংযুক্ত' : 'Proof'}
                                            </span>
                                        )}
                                    </div>
                                    <div className="p-4 space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-semibold truncate">
                                                {lang === 'bn' ? r.category?.name_bn : r.category?.name_en}
                                            </span>
                                            {r.district && (
                                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 shrink-0">
                                                    <MapPin className="w-3.5 h-3.5 text-teal-600" /> {r.district}
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 line-clamp-2 leading-snug">
                                            {r.title}
                                        </h3>
                                        {r.description && (
                                            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                                {r.description}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between gap-2 text-[11px] text-slate-600">
                                    <span className="inline-flex items-center gap-1 truncate">
                                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                                        {new Date(r.published_at).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
                                            dateStyle: 'medium',
                                            timeStyle: 'short',
                                        })}
                                    </span>
                                    <div className="flex items-center gap-2.5 font-semibold shrink-0">
                                        <span className="inline-flex items-center gap-1">
                                            <Eye className="w-3.5 h-3.5 text-slate-500" /> {r.views_count ?? 0}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <MessageSquare className="w-3.5 h-3.5 text-slate-500" /> {r.comments_count ?? 0}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Pagination */}
                    {results.last_page > 1 && (
                        <div className="flex justify-center gap-2 pt-4">
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium disabled:opacity-40 bg-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'পূর্ববর্তী' : 'Previous'}
                            </button>
                            <span className="px-3 py-2 text-xs text-slate-600">
                                {page} / {results.last_page}
                            </span>
                            <button
                                disabled={page >= results.last_page}
                                onClick={() => setPage((p) => p + 1)}
                                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium disabled:opacity-40 bg-white cursor-pointer"
                            >
                                {lang === 'bn' ? 'পরবর্তী' : 'Next'}
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                    <Filter className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-700">
                        {lang === 'bn' ? 'কোনো প্রকাশিত রিপোর্ট পাওয়া যায়নি।' : 'No matching public reports found.'}
                    </p>
                </div>
            )}
        </div>
    );
}
