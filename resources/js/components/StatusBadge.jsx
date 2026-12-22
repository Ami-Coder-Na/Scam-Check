import React from 'react';
import { useLang } from '../context/LanguageContext';

const STATUS_MAP = {
    pending_review: {
        en: 'Pending Review',
        bn: 'পর্যালোচনা অপেক্ষমাণ',
        cls: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    community_reported: {
        en: 'Community Reported',
        bn: 'কমিউনিটি রিপোর্ট',
        cls: 'bg-sky-50 text-sky-800 border-sky-200',
    },
    under_review: {
        en: 'Under Review',
        bn: 'পর্যালোচনাধীন',
        cls: 'bg-rose-50 text-rose-800 border-rose-200',
    },
    evidence_requested: {
        en: 'Evidence Requested',
        bn: 'অতিরিক্ত প্রমাণ চাওয়া হয়েছে',
        cls: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    reviewed_evidence_available: {
        en: 'Reviewed – Evidence Available',
        bn: 'যাচাইকৃত (প্রমাণসহ)',
        cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    disputed: {
        en: 'Disputed',
        bn: 'আপত্তি/ডিসপিউটেড',
        cls: 'bg-orange-50 text-orange-800 border-orange-200',
    },
    inconclusive: {
        en: 'Inconclusive',
        bn: 'অমীমাংসিত',
        cls: 'bg-purple-50 text-purple-700 border-purple-200',
    },
    rejected: {
        en: 'Rejected',
        bn: 'প্রত্যাখ্যাত',
        cls: 'bg-red-50 text-red-700 border-red-200',
    },
    resolved: {
        en: 'Resolved',
        bn: 'সমাধানকৃত',
        cls: 'bg-teal-50 text-teal-700 border-teal-200',
    },
    removed: {
        en: 'Removed',
        bn: 'অপসারিত',
        cls: 'bg-zinc-100 text-zinc-600 border-zinc-200',
    },
};

export default function StatusBadge({ status }) {
    const { lang } = useLang();
    const info = STATUS_MAP[status] || STATUS_MAP.community_reported;

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${info.cls}`}>
            {lang === 'bn' ? info.bn : info.en}
        </span>
    );
}
