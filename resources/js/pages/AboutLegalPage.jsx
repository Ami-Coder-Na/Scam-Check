import React from 'react';
import { ShieldCheck, Scale, Lock, FileText } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

export default function AboutLegalPage() {
    const { lang } = useLang();

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                <div className="flex items-center gap-3 mb-4">
                    <ShieldCheck className="w-7 h-7 text-teal-700" />
                    <h1 className="text-2xl font-bold text-slate-900">
                        {lang === 'bn' ? 'আমাদের সম্পর্কে ও নীতিমালা' : 'About ScamCheck BD & Legal Policies'}
                    </h1>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                    {lang === 'bn'
                        ? 'ScamCheck BD হলো বাংলাদেশের একটি কমিউনিটি-চালিত প্রতারণা প্রতিরোধ ও সচেতনতা প্ল্যাটফর্ম। আমাদের লক্ষ্য হলো অনলাইন ও অফলাইন লেনদেনের আগে সাধারণ মানুষকে তথ্য যাচাই করতে সাহায্য করা এবং দায়িত্বশীল মডারেশনের মাধ্যমে সচেতনতা তৈরি করা।'
                        : 'ScamCheck BD is a community-driven scam reporting and awareness platform for Bangladesh, designed to help citizens verify suspicious entities before transacting while upholding strict privacy, fairness, and responsible moderation.'}
                </p>
            </div>

            <div id="disclaimer" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-2">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><Scale className="w-5 h-5 text-teal-700" /> {lang === 'bn' ? 'দায়মুক্তি ও মডারেশন নীতি' : 'Disclaimer & Responsible Moderation'}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === 'bn'
                        ? 'জমা দেওয়া কোনো রিপোর্ট চূড়ান্ত আইনি দোষী প্রমাণ নয়। অ্যাডমিন অনুমোদন বলতে বোঝায় রিপোর্টটি আমাদের প্রকাশনা নীতিমালা উত্তীর্ণ হয়েছে। যে কোনো অভিযুক্ত ব্যক্তি বা প্রতিষ্ঠান ডিসপিউট ও আপিলের মাধ্যমে প্রমাণসহ নিজেদের বক্তব্য তুলে ধরতে পারেন।'
                        : 'A submitted report is an allegation, not proof of wrongdoing or a legal conviction. Admin approval means the report passed publication standards. Reported parties have a fair right to submit responses, corrections, disputes, and appeals.'}
                </p>
            </div>

            <div id="privacy" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-2">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><Lock className="w-5 h-5 text-teal-700" /> {lang === 'bn' ? 'গোপনীয়তা নীতি' : 'Privacy Policy'}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === 'bn'
                        ? 'রিপোর্টকারীর ব্যক্তিগত পরিচয় সম্মতি ছাড়া প্রকাশ করা হয় না। সংবেদনশীল ফোন নম্বর ও আর্থিক অ্যাকাউন্ট নম্বর আংশিকভাবে গোপন রাখা হয় এবং NID, পাসওয়ার্ড বা OTP প্রকাশ নিষিদ্ধ।'
                        : 'Reporter identities are never published without explicit consent. Phone and financial account numbers are masked publicly, and raw evidence is stored in private encrypted storage.'}
                </p>
            </div>

            <div id="terms" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-2">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><FileText className="w-5 h-5 text-teal-700" /> {lang === 'bn' ? 'ব্যবহারের শর্তাবলি ও কমিউনিটি নির্দেশিকা' : 'Terms of Service & Community Guidelines'}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === 'bn'
                        ? 'মিথ্যা, উদ্দেশ্যপ্রণোদিত বা প্রতিহিংসামূলক রিপোর্ট, ডক্সিং, হুমকি বা ব্যক্তিগত আক্রমণ সম্পূর্ণ নিষিদ্ধ।'
                        : 'False, malicious, retaliatory, or fabricated reports, doxxing, threats, and harassment are strictly prohibited and subject to immediate removal.'}
                </p>
            </div>
        </div>
    );
}
