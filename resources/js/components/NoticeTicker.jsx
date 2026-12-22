import React from 'react';
import { Megaphone } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

export default function NoticeTicker() {
    const { lang } = useLang();

    const items = lang === 'bn'
        ? [
            'সতর্কতা: বিকাশ, নগদ বা রকেট অফিস থেকে কখনোই আপনার পিন বা OTP চাওয়া হয় না।',
            'অনলাইনে অগ্রিম টাকা পাঠানোর আগে ScamCheck BD-তে ফোন নম্বর, ফেসবুক পেজ বা ওয়েবসাইট যাচাই করুন।',
            'প্রতারণার শিকার হলে প্রমাণসহ রিপোর্ট জমা দিন — আপনার ব্যক্তিগত পরিচয় গোপন রাখা হবে।',
            'কোনো রিপোর্ট মানেই চূড়ান্ত আইনি রায় নয়; সংশ্লিষ্ট পক্ষ চাইলে প্রমাণসহ ডিসপিউট করতে পারেন।',
        ]
        : [
            'Alert: Official bKash, Nagad, or Rocket support will NEVER ask for your PIN or OTP.',
            'Verify phone numbers, Facebook pages, and websites on ScamCheck BD before sending advance payments.',
            'Experienced a scam? Submit a report with evidence — your personal identity remains protected.',
            'Published reports represent community allegations reviewed by moderators, not legal convictions.',
        ];

    const tickerText = items.join('   •   ');

    return (
        <div className="bg-[#041630] text-white border-b border-[#0c3163] overflow-hidden">
            <div className="max-w-[1440px] mx-auto flex items-center h-9">
                <div className="px-3.5 h-full bg-[#062044] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 z-10 shadow-sm border-r border-white/15">
                    <Megaphone className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? 'সতর্কবার্তা' : 'NOTICE'}</span>
                </div>
                <div className="flex-1 overflow-hidden relative">
                    <div className="animate-marquee text-xs font-medium whitespace-nowrap py-1">
                        <span className="pr-12">{tickerText}</span>
                        <span className="pr-12">{tickerText}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
