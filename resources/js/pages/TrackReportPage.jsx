import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, Clock } from 'lucide-react';
import api from '../lib/api';
import { useLang } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';

export default function TrackReportPage() {
    const { trackingId: paramId } = useParams();
    const { lang } = useLang();
    const [trackingId, setTrackingId] = useState(paramId || '');
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const lookup = async (id) => {
        if (!id) return;
        setError('');
        try {
            const { data } = await api.get(`/reports/track/${encodeURIComponent(id.trim())}`);
            setResult(data);
        } catch {
            setResult(null);
            setError(lang === 'bn' ? 'এই ট্র্যাকিং আইডি দিয়ে কোনো রিপোর্ট পাওয়া যায়নি।' : 'No report found with this tracking ID.');
        }
    };

    useEffect(() => {
        if (paramId) lookup(paramId);
    }, [paramId]);

    const handleSubmit = (e) => {
        e.preventDefault();
        lookup(trackingId);
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-10">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
                {lang === 'bn' ? 'রিপোর্ট ট্র্যাক করুন' : 'Track Report Status'}
            </h1>
            <p className="text-xs text-slate-600 mb-6">
                {lang === 'bn' ? 'আপনার রিপোর্ট ট্র্যাকিং আইডি (যেমন: SA-BD-2026-000001) লিখুন।' : 'Enter your Report Tracking ID (e.g. SA-BD-2026-000001).'}
            </p>

            <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
                <input
                    type="text"
                    value={trackingId}
                    onChange={(e) => setTrackingId(e.target.value)}
                    placeholder="SA-BD-2026-000001"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-mono focus:outline-none focus:border-teal-500"
                />
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                    <Search className="w-4 h-4" />
                    {lang === 'bn' ? 'খুঁজুন' : 'Track'}
                </button>
            </form>

            {error && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>}

            {result && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <div className="text-xs font-mono text-slate-400">{result.tracking_id}</div>
                            <h2 className="text-lg font-bold text-slate-900">{result.title}</h2>
                            <div className="text-xs text-slate-500 mt-0.5">{result.entity_name}</div>
                        </div>
                        <StatusBadge status={result.status} />
                    </div>

                    {result.admin_review_note && (
                        <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900">
                            <strong>{lang === 'bn' ? 'মডারেটর নোট:' : 'Moderator Note:'}</strong> {result.admin_review_note}
                        </div>
                    )}

                    {result.rejection_reason && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                            <strong>{lang === 'bn' ? 'প্রত্যাখ্যানের কারণ:' : 'Reason:'}</strong> {result.rejection_reason}
                        </div>
                    )}

                    {result.is_public && result.slug && (
                        <Link to={`/reports/${result.slug}`} className="inline-block text-xs font-semibold text-teal-700 hover:underline">
                            {lang === 'bn' ? 'প্রকাশিত রিপোর্ট দেখুন →' : 'View Public Report →'}
                        </Link>
                    )}

                    <div className="pt-3 border-t border-slate-100">
                        <h3 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-teal-600" />
                            {lang === 'bn' ? 'অবস্থার ইতিহাস' : 'Status Timeline'}
                        </h3>
                        <div className="space-y-2">
                            {(result.status_history || []).map((h) => (
                                <div key={h.id} className="text-xs flex items-center justify-between text-slate-600 bg-slate-50 px-3 py-2 rounded-lg">
                                    <span><strong className="text-slate-800">{h.new_status}</strong> — {h.reason}</span>
                                    <span className="text-[11px] text-slate-400">{new Date(h.created_at).toLocaleDateString()}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
