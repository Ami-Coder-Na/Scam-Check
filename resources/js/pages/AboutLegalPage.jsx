import React from 'react';
import { ShieldCheck, Scale, Lock, FileText, Users } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

const SECTIONS = {
    about: {
        icon: ShieldCheck,
        title_bn: 'আমাদের সম্পর্কে',
        title_en: 'About ScamCheck BD',
        body_bn: 'ScamCheck BD হলো বাংলাদেশের একটি কমিউনিটি-চালিত প্রতারণা প্রতিরোধ ও সচেতনতা প্ল্যাটফর্ম। আমাদের লক্ষ্য হলো অনলাইন ও অফলাইন লেনদেনের আগে সাধারণ মানুষকে তথ্য যাচাই করতে সাহায্য করা এবং দায়িত্বশীল মডারেশনের মাধ্যমে সচেতনতা তৈরি করা।',
        body_en: 'ScamCheck BD is a community-driven scam reporting and awareness platform for Bangladesh, designed to help citizens verify suspicious entities before transacting while upholding strict privacy, fairness, and responsible moderation.',
    },
    terms: {
        icon: FileText,
        title_bn: 'ব্যবহারের শর্তাবলি',
        title_en: 'Terms of Service',
        body_bn: 'এই প্ল্যাটফর্ম ব্যবহার করে আপনি সম্মত হচ্ছেন যে আপনি কোনো মিথ্যা, উদ্দেশ্যপ্রণোদিত, প্রতিহিংসামূলক বা বানোয়াট রিপোর্ট জমা দেবেন না। সমস্ত রিপোর্ট মডারেটর পর্যালোচনার অধীন।',
        body_en: 'By using ScamCheck BD, you agree not to submit false, malicious, retaliatory, or fabricated reports. All submissions are subject to independent moderation review.',
    },
    privacy: {
        icon: Lock,
        title_bn: 'গোপনীয়তা নীতি',
        title_en: 'Privacy Policy',
        body_bn: 'রিপোর্টকারীর ব্যক্তিগত পরিচয় (ফোন নম্বর, ইমেইল, ঠিকানা) কখনোই সম্মতি ছাড়া প্রকাশ করা হয় না। সংবেদনশীল ফোন নম্বর ও আর্থিক অ্যাকাউন্ট নম্বর আংশিকভাবে গোপন রাখা হয় এবং NID, পাসওয়ার্ড বা OTP প্রকাশ নিষিদ্ধ।',
        body_en: 'Reporter identities (phone, email, address) are never published publicly. Sensitive phone and financial account numbers are masked, and raw evidence is stored in private encrypted storage.',
    },
    guidelines: {
        icon: Users,
        title_bn: 'কমিউনিটি নির্দেশিকা',
        title_en: 'Community Guidelines',
        body_bn: 'মিথ্যা, উদ্দেশ্যপ্রণোদিত বা প্রতিহিংসামূলক রিপোর্ট, ডক্সিং, হুমকি বা ব্যক্তিগত আক্রমণ সম্পূর্ণ নিষিদ্ধ। সর্বদা প্রমাণসহ সত্য ও প্রাসঙ্গিক তথ্য শেয়ার করুন।',
        body_en: 'Doxxing, threats, harassment, personal attacks, and unverified accusations are strictly prohibited. Always share factual, relevant information supported by evidence.',
    },
    disclaimer: {
        icon: Scale,
        title_bn: 'দায়মুক্তি ও আপিল নীতি',
        title_en: 'Disclaimer & Takedown Policy',
        body_bn: 'জমা দেওয়া কোনো রিপোর্ট চূড়ান্ত আইনি দোষী প্রমাণ নয়। অ্যাডমিন অনুমোদন বলতে বোঝায় রিপোর্টটি আমাদের প্রকাশনা নীতিমালা উত্তীর্ণ হয়েছে। যে কোনো অভিযুক্ত ব্যক্তি বা প্রতিষ্ঠান ডিসপিউট ও আপিলের মাধ্যমে প্রমাণসহ নিজেদের বক্তব্য তুলে ধরতে পারেন।',
        body_en: 'A submitted report is an allegation, not proof of wrongdoing or a legal conviction. Admin approval means the report passed publication standards. Reported parties have a fair right to submit responses, corrections, disputes, and appeals.',
    },
};

export default function AboutLegalPage({ section = 'about' }) {
    const { lang } = useLang();
    const item = SECTIONS[section] || SECTIONS.about;
    const Icon = item.icon;

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                        <Icon className="w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        {lang === 'bn' ? item.title_bn : item.title_en}
                    </h1>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed pt-2">
                    {lang === 'bn' ? item.body_bn : item.body_en}
                </p>
            </div>
        </div>
    );
}
