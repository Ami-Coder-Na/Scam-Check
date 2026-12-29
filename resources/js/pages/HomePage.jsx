import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Search, FilePlus2, ShieldCheck, Users, ArrowRight, ShoppingCart, Globe,
    Smartphone, Briefcase, TrendingUp, IdCard, MoreHorizontal, AlertTriangle,
    ChevronDown, Calendar, MapPin, CheckCircle2, FileText, Sparkles, ShieldAlert, Eye, MessageSquare
} from 'lucide-react';
import api from '../lib/api';
import { useLang } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';
import BangladeshMapSection from '../components/BangladeshMapSection';

const ICON_MAP = {
    'shopping-cart': ShoppingCart,
    'facebook': Globe,
    'globe': Globe,
    'trending-up': TrendingUp,
    'briefcase': Briefcase,
    'smartphone': Smartphone,
    'id-card': IdCard,
};

const FAQS = [
    {
        q_bn: 'রিপোর্ট করার পর কী হয়?',
        a_bn: 'জমা দেওয়া প্রতিটি রিপোর্ট প্রথমে মডারেটরদের দ্বারা পর্যালোচনা করা হয়। তথ্য ও প্রমাণ যাচাইয়ের পর উপযুক্ত রিপোর্টগুলো জনস্বার্থে প্রকাশ করা হয়।',
        q_en: 'What happens after I submit a report?',
        a_en: 'Every submitted report enters our moderation queue. Moderators review the details and evidence before publishing eligible reports for public awareness.',
    },
    {
        q_bn: 'কারো নামে রিপোর্ট দেখলে কী বুঝব?',
        a_bn: 'একটি রিপোর্ট মানে হলো কমিউনিটির কোনো সদস্যের অভিযোগ যা মডারেটর রিভিউ করেছেন। এটি চূড়ান্ত আইনি দোষী সাব্যস্ত হওয়া বোঝায় না।',
        q_en: 'What does it mean if an entity has a report?',
        a_en: 'A published report represents a community-submitted allegation that passed moderation review—not a legal conviction or automatic proof of guilt.',
    },
    {
        q_bn: 'ভুল রিপোর্ট হলে বা আমার বিরুদ্ধে রিপোর্ট থাকলে কী করব?',
        a_bn: 'যেকোনো রিপোর্ট পেজে গিয়ে "সংশোধন / আপিল / ডিসপিউট" ফর্মের মাধ্যমে প্রমাণসহ আপনার বক্তব্য জমা দিতে পারবেন।',
        q_en: 'How can a reported party respond or dispute an inaccurate report?',
        a_en: 'Any report page provides a Dispute, Official Response, and Correction mechanism where you can submit counter-evidence for independent moderator review.',
    },
    {
        q_bn: 'আমি কি নাম প্রকাশ না করেও রিপোর্ট করতে পারি?',
        a_bn: 'হ্যাঁ, রিপোর্ট করার সময় আপনার পরিচয় প্রকাশ্যে গোপন রাখার অপশন রয়েছে।',
        q_en: 'Can I submit a report anonymously?',
        a_en: 'Yes. Your personal identity is kept private and never published publicly without your explicit consent.',
    },
];

export default function HomePage() {
    const { lang, t } = useLang();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [data, setData] = useState(null);
    const [openFaq, setOpenFaq] = useState(0);
    const [slideIdx, setSlideIdx] = useState(0);
    const [paused, setPaused] = useState(false);
    const sliderRef = useRef(null);

    useEffect(() => {
        api.get('/home').then((res) => setData(res.data)).catch(() => {});
    }, []);

    const reportsList = data?.recent_reports || [];
    useEffect(() => {
        if (paused || reportsList.length <= 1) return;
        const timer = setInterval(() => {
            setSlideIdx((prev) => {
                const next = (prev + 1) % reportsList.length;
                if (sliderRef.current) {
                    const cardWidth = sliderRef.current.firstElementChild?.offsetWidth || 320;
                    sliderRef.current.scrollTo({
                        left: next === 0 ? 0 : next * (cardWidth + 20),
                        behavior: 'smooth',
                    });
                }
                return next;
            });
        }, 3500);
        return () => clearInterval(timer);
    }, [paused, reportsList.length]);

    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    };

    const quickFilter = (type) => {
        navigate(`/search?scam_type=${encodeURIComponent(type)}`);
    };

    return (
        <div className="overflow-x-hidden">
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-[#062044] text-white">
                <img
                    src="/images/hero-banner.jpg"
                    alt="ScamCheck BD Hero Banner"
                    className="absolute inset-0 w-full h-full object-cover object-right scale-105 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#041630]/95 via-[#062044]/90 to-[#062044]/55" />
                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24 relative z-10">
                    <div className="max-w-3xl animate-fade-in-up">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/20 border border-teal-400/35 text-teal-200 text-xs font-semibold mb-5 backdrop-blur-xs">
                            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                            <ShieldCheck className="w-4 h-4" />
                            <span>{lang === 'bn' ? 'বাংলাদেশের কমিউনিটি প্রতারণা প্রতিরোধ প্ল্যাটফর্ম' : 'Bangladesh Community Trust & Safety Portal'}</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight leading-[1.2] mb-4 drop-shadow-xs">
                            {t('hero_title')}
                        </h1>
                        <p className="text-slate-200 text-base sm:text-lg mb-8 leading-relaxed max-w-2xl">
                            {t('hero_subtitle')}
                        </p>

                        {/* Global Search Bar */}
                        <form onSubmit={handleSearch} className="bg-white/95 backdrop-blur rounded-2xl p-2 shadow-2xl border border-white/20 flex flex-col sm:flex-row gap-2 transition-all focus-within:ring-4 focus-within:ring-teal-500/30">
                            <div className="flex-1 flex items-center gap-3 px-3.5">
                                <Search className="w-5 h-5 text-teal-600 shrink-0" />
                                <input
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder={t('search_placeholder')}
                                    className="w-full py-2.5 bg-transparent text-slate-900 placeholder-slate-400 text-sm font-medium focus:outline-none"
                                />
                            </div>
                            <button
                                type="submit"
                                className="px-7 py-3 rounded-xl bg-[#062044] hover:bg-[#0a2d5e] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg cursor-pointer"
                            >
                                {t('search_btn')}
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </form>

                        {/* Quick Filters */}
                        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                            <span className="text-slate-300 font-medium mr-1">{t('quick_search')}</span>
                            {[
                                { key: 'facebook_page', label: lang === 'bn' ? 'ফেসবুক পেজ' : 'Facebook Page' },
                                { key: 'website', label: lang === 'bn' ? 'ওয়েবসাইট' : 'Website' },
                                { key: 'online_shop', label: lang === 'bn' ? 'অনলাইন শপ' : 'Online Shop' },
                                { key: 'mobile_financial_account', label: lang === 'bn' ? 'ফোন / bKash / Nagad' : 'Phone / MFS' },
                            ].map((item) => (
                                <button
                                    key={item.key}
                                    type="button"
                                    onClick={() => quickFilter(item.key)}
                                    className="px-3.5 py-1.5 rounded-full bg-slate-900/60 hover:bg-teal-600/80 border border-white/25 text-white font-medium transition-all hover:-translate-y-0.5 cursor-pointer"
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        <div className="mt-8 grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
                            <Link
                                to="/report"
                                className="px-4 sm:px-6 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg hover:-translate-y-0.5 transition-all"
                            >
                                <FilePlus2 className="w-4 h-4 shrink-0" />
                                {t('cta_report')}
                            </Link>
                            <Link
                                to="/search"
                                className="px-4 sm:px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 backdrop-blur-xs hover:-translate-y-0.5 transition-all"
                            >
                                {t('cta_explore')}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4-Step How It Works Strip */}
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 -mt-8 relative z-20 animate-fade-in-up">
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { icon: Search, title: t('step1_t'), desc: t('step1_d'), color: 'bg-sky-50 text-sky-700' },
                        { icon: FilePlus2, title: t('step2_t'), desc: t('step2_d'), color: 'bg-teal-50 text-teal-700' },
                        { icon: ShieldCheck, title: t('step3_t'), desc: t('step3_d'), color: 'bg-emerald-50 text-emerald-700' },
                        { icon: Users, title: t('step4_t'), desc: t('step4_d'), color: 'bg-indigo-50 text-indigo-700' },
                    ].map((step, i) => (
                        <div key={i} className="flex items-start gap-3.5 group">
                            <div className={`w-11 h-11 rounded-xl ${step.color} flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110`}>
                                <step.icon className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
                                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{step.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Interactive Bangladesh Map */}
            <BangladeshMapSection districtStats={data?.district_stats || []} />

            {/* Popular Scam Categories */}
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mt-14">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-xl font-bold text-slate-900 border-l-4 border-[#062044] pl-3">
                        {t('popular_categories')}
                    </h2>
                    <Link to="/categories" className="text-xs font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1 group">
                        {t('view_all_categories')} <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                    {(data?.popular_categories || []).map((cat) => {
                        const Icon = ICON_MAP[cat.icon] || MoreHorizontal;
                        return (
                            <Link
                                key={cat.id}
                                to={`/search?category=${cat.slug}`}
                                className="bg-white rounded-xl border border-slate-200 p-4 text-center hover:border-teal-400 hover-lift flex flex-col items-center justify-center gap-2.5 group"
                            >
                                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-teal-50 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform duration-200">
                                    <img
                                        src={`/images/categories/${cat.slug}.jpg`}
                                        alt={lang === 'bn' ? cat.name_bn : cat.name_en}
                                        className="w-full h-full object-cover"
                                        onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling.style.display = 'flex'; }}
                                    />
                                    <div className="hidden w-full h-full items-center justify-center text-teal-700">
                                        <Icon className="w-6 h-6" />
                                    </div>
                                </div>
                                <span className="text-xs font-semibold text-slate-800 line-clamp-2 leading-snug">
                                    {lang === 'bn' ? cat.name_bn : cat.name_en}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Recent Reports */}
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mt-14">
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-slate-900 border-l-4 border-[#062044] pl-3">
                            {t('recent_reports')}
                        </h2>
                        <Link to="/search" className="text-xs font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1 group">
                            {t('view_all_reports')} <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>
                    <div
                        ref={sliderRef}
                        onMouseEnter={() => setPaused(true)}
                        onMouseLeave={() => setPaused(false)}
                        onTouchStart={() => setPaused(true)}
                        onTouchEnd={() => setPaused(false)}
                        className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                        {reportsList.map((r) => (
                            <div key={r.id} className="w-[85%] sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)] shrink-0 snap-start">
                                <Link
                                    to={`/reports/${r.slug}`}
                                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-teal-400 hover-lift transition flex flex-col justify-between group h-full"
                                >
                                <div>
                                    {/* Large Top Thumbnail */}
                                    <div className="h-44 w-full bg-teal-50 relative overflow-hidden border-b border-slate-100">
                                        <img
                                            src={r.thumbnail_url || `/images/categories/${r.category?.slug || 'online-shopping-scam'}.jpg`}
                                            alt={r.entity_name}
                                            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/categories/online-shopping-scam.jpg'; }}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                        {r.has_evidence && (
                                            <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-emerald-600/95 text-white text-[10px] font-bold shadow-xs">
                                                {lang === 'bn' ? 'প্রমাণ সংযুক্ত' : 'Proof'}
                                            </span>
                                        )}
                                    </div>

                                    {/* Card Info */}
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
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Latest Alerts */}
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mt-14">
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-slate-900 border-l-4 border-[#062044] pl-3">
                            {t('alerts_awareness')}
                        </h2>
                        <Link to="/blog" className="text-xs font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1 group">
                            {t('view_all_articles')} <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {(data?.latest_articles || []).map((art) => (
                            <Link
                                key={art.id}
                                to={`/blog/${art.slug}`}
                                className="bg-white rounded-xl border border-slate-200 p-4 hover:border-teal-400 hover-lift flex flex-col justify-between"
                            >
                                <div>
                                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-700 text-[11px] font-bold uppercase mb-2.5">
                                        {art.content_type}
                                    </span>
                                    <h3 className="text-sm font-bold text-slate-900 line-clamp-2 mb-2 leading-snug">
                                        {lang === 'bn' ? art.title_bn : art.title_en}
                                    </h3>
                                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                                        {lang === 'bn' ? art.excerpt_bn : art.excerpt_en}
                                    </p>
                                </div>
                                <div className="mt-4 text-[11px] text-slate-600 font-medium">
                                    {new Date(art.published_at).toLocaleDateString()}
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Bottom CTA Banner */}
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mt-14">
                <div className="bg-gradient-to-r from-teal-50 via-cyan-50 to-sky-50 border border-teal-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0 animate-float-slow shadow-md">
                            <ShieldAlert className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">{t('bottom_cta_title')}</h3>
                    </div>
                    <Link
                        to="/report"
                        className="px-6 py-3 rounded-xl bg-[#062044] hover:bg-[#0a2d5e] text-white font-bold text-sm inline-flex items-center gap-2 shrink-0 shadow-sm hover:-translate-y-0.5 transition-all"
                    >
                        {t('report_now')} <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </section>

            {/* Scam News Section (Right Before FAQ) */}
            {(data?.latest_articles || []).length > 0 && (
                <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mt-14">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-xl font-bold text-slate-900 border-l-4 border-rose-600 pl-3">
                            {lang === 'bn' ? 'সংবাদ ও সাম্প্রতিক সতর্কতা' : 'Scam News & Alerts'}
                        </h2>
                        <Link to="/news" className="text-xs font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1 group">
                            {lang === 'bn' ? 'সব সংবাদ দেখুন' : 'View All News'} <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {(data?.latest_articles || []).map((news) => (
                            <Link
                                key={`news-${news.id}`}
                                to={`/blog/${news.slug}`}
                                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-teal-400 hover-lift transition flex flex-col justify-between group"
                            >
                                <div>
                                    <div className="h-44 w-full bg-slate-100 relative overflow-hidden border-b border-slate-100">
                                        <img
                                            src={news.featured_image || '/images/hero-banner.jpg'}
                                            alt={lang === 'bn' ? news.title_bn : news.title_en}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold uppercase shadow-xs">
                                            {lang === 'bn' ? 'সংবাদ' : 'NEWS'}
                                        </span>
                                    </div>
                                    <div className="p-4 space-y-2">
                                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 line-clamp-2 leading-snug">
                                            {lang === 'bn' ? news.title_bn : news.title_en}
                                        </h3>
                                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                            {lang === 'bn' ? news.excerpt_bn : news.excerpt_en}
                                        </p>
                                    </div>
                                </div>
                                <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between text-[11px] text-slate-500">
                                    <span className="inline-flex items-center gap-1">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {new Date(news.published_at).toLocaleDateString()}
                                    </span>
                                    <span className="text-teal-700 font-bold inline-flex items-center gap-1">
                                        {lang === 'bn' ? 'পড়ুন' : 'Read'} <ArrowRight className="w-3 h-3" />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* FAQ Section (Right Before Footer) */}
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mt-14">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-xl font-bold text-slate-900 border-l-4 border-[#062044] pl-3">{t('faq_title')}</h2>
                    <Link to="/about" className="text-xs font-semibold text-teal-700 hover:underline">
                        {lang === 'bn' ? 'নীতিমালা দেখুন →' : 'View Policies →'}
                    </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                    {FAQS.map((item, idx) => {
                        const isOpen = openFaq === idx;
                        return (
                            <div
                                key={idx}
                                className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
                                    isOpen ? 'border-teal-400 shadow-sm' : 'border-slate-200 hover:border-slate-300'
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                                            isOpen ? 'bg-teal-600 text-white' : 'bg-teal-50 text-teal-700'
                                        }`}>
                                            0{idx + 1}
                                        </span>
                                        <span className="text-sm font-bold text-slate-900">
                                            {lang === 'bn' ? item.q_bn : item.q_en}
                                        </span>
                                    </div>
                                    <ChevronDown className={`w-4 h-4 text-teal-600 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                                </button>
                                <div
                                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                                    }`}
                                >
                                    <div className="overflow-hidden">
                                        <div className="px-5 pb-4 pl-15 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                                            {lang === 'bn' ? item.a_bn : item.a_en}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
