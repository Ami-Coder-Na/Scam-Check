import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight, ShieldAlert } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

const DISTRICTS = [
    { name: 'Rangpur', bn: 'রংপুর', x: 115, y: 65 },
    { name: 'Mymensingh', bn: 'ময়মনসিংহ', x: 185, y: 120 },
    { name: 'Sylhet', bn: 'সিলেট', x: 265, y: 125 },
    { name: 'Rajshahi', bn: 'রাজশাহী', x: 95, y: 155 },
    { name: 'Dhaka', bn: 'ঢাকা', x: 175, y: 195 },
    { name: 'Khulna', bn: 'খুলনা', x: 115, y: 270 },
    { name: 'Barishal', bn: 'বরিশাল', x: 180, y: 280 },
    { name: 'Chattogram', bn: 'চট্টগ্রাম', x: 265, y: 275 },
];

export default function BangladeshMapSection({ districtStats = [] }) {
    const { lang } = useLang();
    const [selected, setSelected] = useState('Dhaka');

    const countMap = Object.fromEntries(districtStats.map((d) => [d.district, Number(d.total)]));
    const activeDistrict = DISTRICTS.find((d) => d.name === selected) || DISTRICTS[4];
    const activeCount = countMap[activeDistrict.name] || 0;

    return (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mt-14">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left: Interactive SVG Map of Bangladesh */}
                <div className="lg:col-span-5 flex flex-col items-center">
                    <div className="relative w-full max-w-[340px] aspect-[340/380] bg-gradient-to-b from-teal-50/60 to-sky-50/60 rounded-2xl border border-teal-100 p-4">
                        <svg viewBox="0 0 340 380" className="w-full h-full drop-shadow-xs">
                            {/* Stylized Bangladesh Map Silhouette */}
                            <path
                                d="M105,30 L145,25 L165,55 L195,85 L235,95 L295,105 L305,140 L275,165 L255,195 L275,235 L300,295 L285,355 L260,340 L245,285 L215,275 L195,315 L155,320 L125,335 L90,320 L80,260 L65,215 L55,155 L75,105 L85,60 Z"
                                fill="#e6f4f1"
                                stroke="#0d9488"
                                strokeWidth="2.5"
                                strokeLinejoin="round"
                            />

                            {/* Interactive District Pins */}
                            {DISTRICTS.map((d) => {
                                const count = countMap[d.name] || 0;
                                const isSelected = selected === d.name;
                                const hasReports = count > 0;

                                return (
                                    <g
                                        key={d.name}
                                        onClick={() => setSelected(d.name)}
                                        className="cursor-pointer"
                                    >
                                        {hasReports && (
                                            <circle
                                                cx={d.x}
                                                cy={d.y}
                                                r={isSelected ? 18 : 14}
                                                fill="#e11d48"
                                                opacity="0.25"
                                                className="animate-ping"
                                                style={{ transformOrigin: `${d.x}px ${d.y}px` }}
                                            />
                                        )}
                                        <circle
                                            cx={d.x}
                                            cy={d.y}
                                            r={isSelected ? 9 : 7}
                                            fill={hasReports ? '#e11d48' : '#0f766e'}
                                            stroke="#ffffff"
                                            strokeWidth="2.5"
                                        />
                                        <text
                                            x={d.x}
                                            y={d.y + 19}
                                            textAnchor="middle"
                                            className="text-[10px] font-bold fill-slate-800 select-none"
                                        >
                                            {lang === 'bn' ? d.bn : d.name}
                                        </text>
                                    </g>
                                );
                            })}
                        </svg>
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
