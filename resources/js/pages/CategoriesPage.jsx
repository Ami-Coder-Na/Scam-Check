import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShieldAlert, AlertTriangle, CheckCircle2 } from 'lucide-react';
import api from '../lib/api';
import { useLang } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';

export default function CategoriesPage() {
    const { slug } = useParams();
    const { lang } = useLang();
    const [categories, setCategories] = useState([]);
    const [detail, setDetail] = useState(null);

    useEffect(() => {
        if (slug) {
            api.get(`/categories/${slug}`).then((res) => setDetail(res.data)).catch(() => setDetail(null));
        } else {
            api.get('/categories').then((res) => setCategories(res.data.categories || [])).catch(() => {});
        }
    }, [slug]);

    if (slug && detail) {
        const cat = detail.category;
        const warnings = lang === 'bn' ? cat.warning_signs_bn : cat.warning_signs_en;
        const tips = lang === 'bn' ? cat.prevention_tips_bn : cat.prevention_tips_en;

        return (
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <Link to="/categories" className="text-xs text-teal-700 font-semibold hover:underline">
                        ← {lang === 'bn' ? 'সব ক্যাটাগরি' : 'All Categories'}
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900 mt-2">
                        {lang === 'bn' ? cat.name_bn : cat.name_en}
                    </h1>
                    <p className="text-sm text-slate-600 mt-2">{lang === 'bn' ? cat.description_bn : cat.description_en}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                        {warnings?.length > 0 && (
                            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                                <h3 className="text-xs font-bold text-rose-900 mb-2 flex items-center gap-1.5">
                                    <AlertTriangle className="w-4 h-4" />
                                    {lang === 'bn' ? 'সতর্কতার লক্ষণ' : 'Common Warning Signs'}
                                </h3>
                                <ul className="space-y-1.5 text-xs text-rose-800 list-disc pl-4">
                                    {warnings.map((w, i) => <li key={i}>{w}</li>)}
                                </ul>
                            </div>
                        )}
                        {tips?.length > 0 && (
                            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                                <h3 className="text-xs font-bold text-emerald-900 mb-2 flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4" />
                                    {lang === 'bn' ? 'প্রতিরোধের উপায়' : 'Prevention Guidelines'}
                                </h3>
                                <ul className="space-y-1.5 text-xs text-emerald-800 list-disc pl-4">
                                    {tips.map((t, i) => <li key={i}>{t}</li>)}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <h2 className="text-lg font-bold text-slate-900 mb-3">
                        {lang === 'bn' ? 'এই ক্যাটাগরির সাম্প্রতিক রিপোর্ট' : 'Recent Reports in this Category'}
                    </h2>
                    <div className="space-y-3">
                        {(detail.reports?.data || []).map((r) => (
                            <Link key={r.id} to={`/reports/${r.slug}`} className="block bg-white rounded-xl border border-slate-200 p-4 hover:border-teal-400">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-bold text-sm text-slate-900">{r.title}</span>
                                    <StatusBadge status={r.status} />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
                {lang === 'bn' ? 'সব প্রতারণার ক্যাটাগরি' : 'All Scam Categories'}
            </h1>
            <p className="text-sm text-slate-600 mb-6">
                {lang === 'bn' ? 'প্রতারণার ধরন অনুযায়ী রিপোর্ট ও সচেতনতা নির্দেশিকা দেখুন।' : 'Browse public reports and prevention guidelines by scam category.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((c) => (
                    <Link
                        key={c.id}
                        to={`/categories/${c.slug}`}
                        className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-teal-400 hover:shadow-sm transition"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                                <ShieldAlert className="w-5 h-5" />
                            </div>
                            <span className="text-xs font-semibold text-slate-500">{c.public_reports_count} reports</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{lang === 'bn' ? c.name_bn : c.name_en}</h3>
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2">{lang === 'bn' ? c.description_bn : c.description_en}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
}
