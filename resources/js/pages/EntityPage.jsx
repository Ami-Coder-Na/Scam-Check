import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import api from '../lib/api';
import { useLang } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';

export default function EntityPage() {
    const { uid } = useParams();
    const { lang } = useLang();
    const [data, setData] = useState(null);

    useEffect(() => {
        api.get(`/entities/${uid}`).then((res) => setData(res.data)).catch(() => setData(null));
    }, [uid]);

    if (!data) {
        return <div className="max-w-4xl mx-auto px-4 py-14 text-center text-sm text-slate-500">Entity not found.</div>;
    }

    const { entity, reports } = data;

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                            <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                            <div className="text-xs font-mono text-slate-400">{entity.entity_uid} • {entity.entity_type}</div>
                            <h1 className="text-xl font-bold text-slate-900">{entity.name}</h1>
                        </div>
                    </div>
                    <StatusBadge status={entity.public_status} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 bg-slate-50 rounded-xl p-4 text-xs">
                    <div>
                        <span className="text-slate-500 block">{lang === 'bn' ? 'মোট রিপোর্ট' : 'Submitted Reports'}</span>
                        <span className="text-lg font-bold text-slate-900">{entity.submitted_reports_count}</span>
                    </div>
                    <div>
                        <span className="text-slate-500 block">{lang === 'bn' ? 'রিভিউকৃত' : 'Reviewed'}</span>
                        <span className="text-lg font-bold text-slate-900">{entity.reviewed_reports_count}</span>
                    </div>
                    <div>
                        <span className="text-slate-500 block">{lang === 'bn' ? 'ডিসপিউট' : 'Disputes'}</span>
                        <span className="text-lg font-bold text-slate-900">{entity.disputes_count}</span>
                    </div>
                    <div>
                        <span className="text-slate-500 block">{lang === 'bn' ? 'ফোন (আংশিক গোপন)' : 'Phone (Masked)'}</span>
                        <span className="font-mono font-semibold text-slate-800">{entity.masked_phone || 'N/A'}</span>
                    </div>
                </div>
            </div>

            <div className="space-y-3">
                <h2 className="text-lg font-bold text-slate-900">{lang === 'bn' ? 'সংশ্লিষ্ট প্রকাশিত রিপোর্টসমূহ' : 'Linked Public Reports'}</h2>
                {reports.map((r) => (
                    <Link key={r.id} to={`/reports/${r.slug}`} className="block bg-white rounded-xl border border-slate-200 p-4 hover:border-teal-400">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <div className="text-[11px] font-mono text-slate-400">{r.tracking_id}</div>
                                <div className="font-bold text-sm text-slate-900">{r.title}</div>
                            </div>
                            <StatusBadge status={r.status} />
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
