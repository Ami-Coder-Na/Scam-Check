import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight, ShieldAlert } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

const DISTRICTS = [
    { name: 'Dinajpur', bn: 'দিনাজপুর', top: '13%', left: '12%' },
    { name: 'Rangpur', bn: 'রংপুর', top: '17%', left: '31%' },
    { name: 'Bogura', bn: 'বগুড়া', top: '29%', left: '29%' },
    { name: 'Rajshahi', bn: 'রাজশাহী', top: '34%', left: '15%' },
    { name: 'Pabna', bn: 'পাবনা', top: '41%', left: '32%' },
    { name: 'Tangail', bn: 'টাঙ্গাইল', top: '37%', left: '43%' },
    { name: 'Mymensingh', bn: 'ময়মনসিংহ', top: '32%', left: '53%' },
    { name: 'Sylhet', bn: 'সিলেট', top: '32%', left: '80%' },
    { name: 'Kushtia', bn: 'কুষ্টিয়া', top: '47%', left: '24%' },
    { name: 'Dhaka', bn: 'ঢাকা', top: '45%', left: '51%' },
    { name: 'Cumilla', bn: 'কুমিল্লা', top: '53%', left: '63%' },
    { name: 'Jashore', bn: 'যশোর', top: '56%', left: '29%' },
    { name: 'Faridpur', bn: 'ফরিদপুর', top: '56%', left: '43%' },
    { name: 'Noakhali', bn: 'নোয়াখালী', top: '60%', left: '65%' },
    { name: 'Khulna', bn: 'খুলনা', top: '69%', left: '29%' },
    { name: 'Barishal', bn: 'বরিশাল', top: '66%', left: '49%' },
    { name: 'Patuakhali', bn: 'পটুয়াখালী', top: '75%', left: '49%' },
    { name: 'Chattogram', bn: 'চট্টগ্রাম', top: '70%', left: '78%' },
    { name: 'Chattogram Hill Tracts', bn: 'পার্বত্য চট্টগ্রাম', top: '67%', left: '91%' },
];

export default function BangladeshMapSection({ districtStats = [] }) {
    const { lang } = useLang();
    const [selected, setSelected] = useState('Dhaka');

    const countMap = Object.fromEntries(districtStats.map((d) => [d.district, Number(d.total)]));
    const activeDistrict = DISTRICTS.find((d) => d.name === selected) || DISTRICTS[6];
    const activeCount = countMap[activeDistrict.name] || 0;

    return (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mt-14">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left: Authentic Bangladesh Map with Dynamic Pins */}
                <div className="lg:col-span-5 flex flex-col items-center">
                    <div className="relative w-full max-w-[360px] rounded-2xl bg-gradient-to-b from-teal-50/50 to-sky-50/50 border border-teal-100 p-3">
                        <img
                            src="/images/bangladesh-map.png"
                            alt="Bangladesh Scam Map"
                            className="w-full h-auto block select-none"
                        />
                        {DISTRICTS.map((d) => {
                            const count = countMap[d.name] || 0;
                            const isSelected = selected === d.name;
                            const hasReports = count > 0;

                            return (
                                <button
                                    key={d.name}
                                    type="button"
                                    onClick={() => setSelected(d.name)}
                                    style={{ top: d.top, left: d.left }}
                                    title={`${lang === 'bn' ? d.bn : d.name}: ${count}`}
                                    className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none"
                                >
                                    {hasReports && (
                                        <span className="absolute inset-0 -m-1.5 rounded-full bg-rose-500/40 animate-ping" />
                                    )}
                                    <span
                                        className={`relative flex items-center justify-center rounded-full border-2 border-white shadow-md transition-all duration-200 ${
                                            isSelected
                                                ? 'scale-125 ring-2 ring-slate-900 bg-amber-500 text-white'
                                                : hasReports
                                                    ? 'w-5 h-5 bg-rose-600 group-hover:bg-amber-500 group-hover:scale-125 text-white text-[9px] font-bold'
                                                    : 'w-3.5 h-3.5 bg-teal-700 group-hover:bg-amber-500 group-hover:scale-150'
                                        } ${isSelected && hasReports ? 'w-5 h-5 text-[9px] font-bold' : isSelected ? 'w-4 h-4' : ''}`}
                                    >
                                        {hasReports ? count : ''}
                                    </span>
                                    <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-semibold whitespace-nowrap shadow-md z-20">
                                        {lang === 'bn' ? d.bn : d.name} ({count})
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Right: District Selector & Status Details */}
                <div className="lg:col-span-7 space-y-5">
                    <div>
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 uppercase tracking-wider mb-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {lang === 'bn' ? 'জেলাভিত্তিক প্রতারণা মানচিত্র' : 'Bangladesh District Scam Map'}
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                            {lang === 'bn' ? 'কোন জেলায় কতটি রিপোর্ট রয়েছে দেখুন' : 'Explore Reports by District'}
                        </h2>
                        <p className="text-xs text-slate-600 mt-1">
                            {lang === 'bn'
                                ? 'মানচিত্রের যেকোনো জেলায় ক্লিক করে ওই এলাকার রিপোর্ট সংখ্যা ও অবস্থা দেখুন।'
                                : 'Click any highlighted district on the map to view its report count and status.'}
                        </p>
                    </div>

                    {/* District Pills */}
                    <div className="flex flex-wrap gap-2">
                        {DISTRICTS.map((d) => {
                            const count = countMap[d.name] || 0;
                            const isSelected = selected === d.name;
                            return (
                                <button
                                    key={d.name}
                                    type="button"
                                    onClick={() => setSelected(d.name)}
                                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                                        isSelected
                                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-teal-400'
                                    }`}
                                >
                                    <span>{lang === 'bn' ? d.bn : d.name}</span>
                                    {count > 0 && (
                                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                            isSelected ? 'bg-rose-500 text-white' : 'bg-rose-100 text-rose-700'
                                        }`}>
                                            {count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Selected District Status Card */}
                    <div className="bg-gradient-to-r from-slate-50 to-teal-50/50 border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                                activeCount > 0 ? 'bg-rose-100 text-rose-700' : 'bg-teal-100 text-teal-700'
                            }`}>
                                <ShieldAlert className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="text-base font-bold text-slate-900">
                                    {lang === 'bn' ? `${activeDistrict.bn} (${activeDistrict.name})` : activeDistrict.name}
                                </div>
                                <div className="text-xs text-slate-600 mt-0.5">
                                    {activeCount > 0
                                        ? (lang === 'bn'
                                            ? `এই জেলায় মোট ${activeCount}টি প্রকাশিত রিপোর্ট পাওয়া গেছে`
                                            : `${activeCount} published report(s) recorded in this district`)
                                        : (lang === 'bn'
                                            ? 'এই জেলায় এখনো কোনো প্রকাশিত রিপোর্ট নেই'
                                            : 'No published reports recorded in this district yet')}
                                </div>
                            </div>
                        </div>

                        <Link
                            to={`/search?district=${encodeURIComponent(activeDistrict.name)}`}
                            className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition"
                        >
                            {lang === 'bn' ? 'রিপোর্ট দেখুন' : 'View Reports'}
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
