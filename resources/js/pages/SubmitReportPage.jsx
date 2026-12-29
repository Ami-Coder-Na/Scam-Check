import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldAlert, UploadCloud, ChevronDown, Send } from 'lucide-react';
import api from '../lib/api';
import { useLang } from '../context/LanguageContext';

const SCAM_TYPES = [
    { value: 'online_shop', bn: 'অনলাইন শপ', en: 'Online Shop' },
    { value: 'facebook_page', bn: 'ফেসবুক পেজ', en: 'Facebook Page' },
    { value: 'website', bn: 'ভুয়া ওয়েবসাইট', en: 'Website' },
    { value: 'mobile_financial_account', bn: 'bKash / Nagad / Rocket', en: 'Mobile Banking' },
    { value: 'person', bn: 'ব্যক্তি / প্রোফাইল', en: 'Person' },
    { value: 'job_recruitment', bn: 'চাকরির প্রতারণা', en: 'Job Scam' },
    { value: 'investment_platform', bn: 'বিনিয়োগ', en: 'Investment' },
    { value: 'other', bn: 'অন্যান্য', en: 'Other' },
];

export default function SubmitReportPage() {
    const { lang } = useLang();
    const [categories, setCategories] = useState([]);
    const [files, setFiles] = useState([]);
    const [showExtra, setShowExtra] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [trackingId, setTrackingId] = useState('');

    const [form, setForm] = useState({
        scam_type: 'online_shop',
        title: '',
        entity_name: '',
        category_id: '',
        phone_number: '',
        facebook_url: '',
        website_url: '',
        district: '',
        incident_date: '',
        description: '',
        financial_loss_bdt: '',
        mfs_account_type: '',
        mfs_account_number: '',
        reporter_phone: '',
        reporter_email: '',
        location_details: '',
        is_anonymous: true,
        consent_given: false,
    });

    useEffect(() => {
        api.get('/categories').then((res) => {
            const list = res.data.categories || [];
            setCategories(list);
            if (list.length && !form.category_id) {
                setForm((f) => ({ ...f, category_id: String(list[0].id) }));
            }
        }).catch(() => {});
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const fd = new FormData();
            Object.entries(form).forEach(([k, v]) => {
                if (v !== '' && v !== null && v !== undefined) {
                    fd.append(k, typeof v === 'boolean' ? (v ? '1' : '0') : v);
                }
            });
            files.forEach((file) => fd.append('evidence[]', file));

            const { data } = await api.post('/reports', fd, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setTrackingId(data.tracking_id);
        } catch (err) {
            setError(err.response?.data?.message || (lang === 'bn' ? 'প্রয়োজনীয় তথ্য সঠিকভাবে পূরণ করুন।' : 'Please check required fields and try again.'));
        } finally {
            setSubmitting(false);
        }
    };

    if (trackingId) {
        return (
            <div className="max-w-xl mx-auto px-4 py-14">
                <div className="bg-white rounded-3xl border border-emerald-200 overflow-hidden shadow-lg">
                    <div className="bg-gradient-to-r from-emerald-600 to-teal-700 px-6 py-8 text-center text-white">
                        <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center mx-auto mb-3 animate-float-slow">
                            <CheckCircle2 className="w-10 h-10 text-white" />
                        </div>
                        <h1 className="text-2xl font-extrabold">
                            {lang === 'bn' ? 'রিপোর্ট সফলভাবে জমা হয়েছে!' : 'Report Submitted Successfully!'}
                        </h1>
                        <p className="text-xs text-emerald-100 mt-1.5 max-w-md mx-auto">
                            {lang === 'bn'
                                ? 'আপনার রিপোর্টটি মডারেটর পর্যালোচনার জন্য জমা হয়েছে। নিচের ট্র্যাকিং আইডিটি সংরক্ষণ করুন।'
                                : 'Your report has entered our moderation review queue. Save your tracking ID below.'}
                        </p>
                    </div>

                    <div className="p-6 sm:p-8 text-center space-y-6">
                        <div className="bg-slate-900 rounded-2xl p-4 inline-flex items-center gap-3 shadow-inner">
                            <span className="text-teal-300 font-mono text-xl font-bold tracking-wider">{trackingId}</span>
                            <button
                                type="button"
                                onClick={() => navigator.clipboard?.writeText(trackingId)}
                                className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold cursor-pointer"
                            >
                                {lang === 'bn' ? 'কপি' : 'Copy'}
                            </button>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-100">
                            <div><strong className="block text-slate-900">1. Submitted</strong>Pending Review</div>
                            <div><strong className="block text-slate-900">2. Verification</strong>Moderator Check</div>
                            <div><strong className="block text-slate-900">3. Published</strong>Public Alert</div>
                        </div>

                        <div className="flex justify-center gap-3">
                            <Link to={`/track/${trackingId}`} className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold shadow-xs">
                                {lang === 'bn' ? 'অবস্থা ট্র্যাক করুন' : 'Track Status'}
                            </Link>
                            <Link to="/" className="px-6 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold">
                                {lang === 'bn' ? 'হোমে ফিরুন' : 'Back Home'}
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const inputCls = 'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-teal-500 focus:outline-none text-xs';
    const labelCls = 'block text-xs font-semibold text-slate-700 mb-1.5';

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    {lang === 'bn' ? 'সহজে প্রতারণার রিপোর্ট করুন' : 'Submit a Scam Report'}
                </h1>
                <p className="text-xs text-slate-600 mt-1">
                    {lang === 'bn'
                        ? 'মাত্র ১ মিনিটে প্রতারণার তথ্য ও প্রমাণ জমা দিন। আপনার ব্যক্তিগত পরিচয় গোপন রাখা হবে।'
                        : 'Submit details and evidence in under a minute. Your personal identity stays private.'}
                </p>
            </div>

            {error && <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">{error}</div>}

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                {/* 1. Core Info */}
                <div className="space-y-4">
                    <div>
                        <label className={labelCls}>
                            {lang === 'bn' ? 'রিপোর্টের শিরোনাম *' : 'Report Title *'}
                        </label>
                        <input
                            required
                            placeholder={lang === 'bn' ? 'যেমন: XYZ Shop অগ্রিম টাকা নিয়ে পণ্য দেয়নি' : 'e.g. XYZ Shop took advance payment'}
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            className={inputCls}
                        />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className={labelCls}>
                                {lang === 'bn' ? 'অভিযুক্ত ব্যক্তি / পেজ / প্রতিষ্ঠানের নাম *' : 'Entity / Shop / Person Name *'}
                            </label>
                            <input
                                required
                                placeholder={lang === 'bn' ? 'নাম লিখুন' : 'Enter name'}
                                value={form.entity_name}
                                onChange={(e) => setForm({ ...form, entity_name: e.target.value })}
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>
                                {lang === 'bn' ? 'প্রতারণার ধরন / ক্যাটাগরি *' : 'Scam Category *'}
                            </label>
                            <select
                                required
                                value={form.category_id}
                                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                                className={inputCls}
                            >
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>{lang === 'bn' ? c.name_bn : c.name_en}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className={labelCls}>
                                {lang === 'bn' ? 'অভিযুক্তের ফোন / bKash / Nagad নম্বর' : 'Reported Phone / MFS'}
                            </label>
                            <input
                                placeholder="017XXXXXXXX"
                                value={form.phone_number}
                                onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>
                                {lang === 'bn' ? 'ফেসবুক পেজ বা প্রোফাইল লিংক' : 'Facebook URL'}
                            </label>
                            <input
                                placeholder="https://facebook.com/..."
                                value={form.facebook_url}
                                onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>
                                {lang === 'bn' ? 'শহর / জেলা' : 'City / District'}
                            </label>
                            <select
                                value={form.district}
                                onChange={(e) => setForm({ ...form, district: e.target.value })}
                                className={inputCls}
                            >
                                <option value="">{lang === 'bn' ? 'শহর / জেলা নির্বাচন করুন' : 'Select City / District'}</option>
                                {['Dhaka', 'Chattogram', 'Rajshahi', 'Sylhet', 'Khulna', 'Barishal', 'Rangpur', 'Mymensingh', 'Cumilla', 'Dinajpur', 'Bogura', 'Gazipur', 'Narayanganj', 'Tangail', 'Noakhali', 'Jashore', 'Faridpur', 'Pabna', 'Kushtia', 'Patuakhali'].map((city) => (
                                    <option key={city} value={city}>{city}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* 3. Description */}
                <div>
                    <label className={labelCls}>
                        {lang === 'bn' ? 'ঘটনার বিস্তারিত বিবরণ (ন্যূনতম ২০ অক্ষর) *' : 'Incident Description (min 20 characters) *'}
                    </label>
                    <textarea
                        required
                        rows={4}
                        placeholder={lang === 'bn' ? 'কী ঘটেছিল সংক্ষেপে বিস্তারিত লিখুন...' : 'Describe what happened...'}
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        className={inputCls}
                    />
                </div>

                {/* 4. Evidence Upload */}
                <div>
                    <label className="border-2 border-dashed border-slate-300 rounded-2xl p-5 flex items-center justify-center gap-3 cursor-pointer hover:border-teal-500 bg-slate-50 transition">
                        <UploadCloud className="w-6 h-6 text-teal-600 shrink-0" />
                        <div className="text-xs">
                            <span className="font-bold text-slate-800 block">
                                {lang === 'bn' ? 'প্রমাণ / স্ক্রিনশট আপলোড করুন (ঐচ্ছিক)' : 'Upload Evidence / Screenshots (Optional)'}
                            </span>
                            <span className="text-slate-500">
                                {lang === 'bn' ? 'JPG, PNG, WEBP বা PDF (সর্বোচ্চ ৫টি, প্রতিটি ৫MB)' : 'JPG, PNG, WEBP, or PDF (max 5 files, 5MB each)'}
                            </span>
                        </div>
                        <input
                            type="file"
                            multiple
                            accept=".jpg,.jpeg,.png,.webp,.pdf"
                            onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
                            className="hidden"
                        />
                    </label>
                    {files.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2 text-xs text-teal-800">
                            {files.map((f, i) => (
                                <span key={i} className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200">
                                    {f.name} ({Math.round(f.size / 1024)} KB)
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Optional Extra Details Accordion */}
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <button
                        type="button"
                        onClick={() => setShowExtra(!showExtra)}
                        className="w-full px-4 py-3 bg-slate-50 text-left text-xs font-semibold text-slate-700 flex items-center justify-between cursor-pointer"
                    >
                        <span>{lang === 'bn' ? '+ অতিরিক্ত তথ্য যোগ করুন (ক্ষতির পরিমাণ, তারিখ)' : '+ Add Optional Details (Financial Loss, Date)'}</span>
                        <ChevronDown className={`w-4 h-4 transition-transform ${showExtra ? 'rotate-180' : ''}`} />
                    </button>
                    {showExtra && (
                        <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white">
                            <input
                                type="number"
                                min="0"
                                placeholder={lang === 'bn' ? 'আর্থিক ক্ষতি (টাকায়)' : 'Loss in BDT'}
                                value={form.financial_loss_bdt}
                                onChange={(e) => setForm({ ...form, financial_loss_bdt: e.target.value })}
                                className={inputCls}
                            />
                            <input
                                type="date"
                                value={form.incident_date}
                                onChange={(e) => setForm({ ...form, incident_date: e.target.value })}
                                className={inputCls}
                            />
                            <input
                                placeholder={lang === 'bn' ? 'ওয়েবসাইট URL (যদি থাকে)' : 'Website URL (if any)'}
                                value={form.website_url}
                                onChange={(e) => setForm({ ...form, website_url: e.target.value })}
                                className={inputCls}
                            />
                        </div>
                    )}
                </div>

                {/* 5. Reporter Private Contact Info */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
                    <div>
                        <h3 className="text-xs font-bold text-slate-900">
                            {lang === 'bn' ? 'আপনার ব্যক্তিগত যোগাযোগের তথ্য (সম্পূর্ণ গোপন)' : 'Your Private Contact Information (Strictly Hidden)'}
                        </h3>
                        <p className="text-[11px] text-teal-800 font-medium mt-0.5">
                            {lang === 'bn'
                                ? '🔒 নিশ্চিন্ত থাকুন: আপনার ফোন নম্বর, ইমেইল ও ঠিকানা কখনোই কোনো সাধারণ ব্যবহারকারীর কাছে প্রকাশ করা হবে না। এটি শুধুমাত্র যাচাইয়ের জন্য গোপন রাখা হবে।'
                                : '🔒 Privacy Guarantee: Your phone, email, and address will NEVER be shown to any public user. They remain strictly hidden.'}
                        </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className={labelCls}>
                                {lang === 'bn' ? 'আপনার ফোন নম্বর *' : 'Your Phone Number *'}
                            </label>
                            <input
                                required
                                placeholder="017XXXXXXXX"
                                value={form.reporter_phone}
                                onChange={(e) => setForm({ ...form, reporter_phone: e.target.value })}
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>
                                {lang === 'bn' ? 'আপনার ইমেইল (ঐচ্ছিক)' : 'Your Email (optional)'}
                            </label>
                            <input
                                type="email"
                                placeholder="name@example.com"
                                value={form.reporter_email}
                                onChange={(e) => setForm({ ...form, reporter_email: e.target.value })}
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>
                                {lang === 'bn' ? 'আপনার ঠিকানা / এলাকা *' : 'Your Address / Location *'}
                            </label>
                            <input
                                required
                                placeholder={lang === 'bn' ? 'ঠিকানা লিখুন' : 'Enter address'}
                                value={form.location_details}
                                onChange={(e) => setForm({ ...form, location_details: e.target.value })}
                                className={inputCls}
                            />
                        </div>
                    </div>
                </div>

                {/* 6. Consent & Submit */}
                <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900 flex gap-2">
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                            {lang === 'bn'
                                ? 'সতর্কতা: NID, পাসওয়ার্ড বা OTP আপলোড করবেন না। আপনার দেওয়া তথ্য যাচাইয়ের পর প্রকাশিত হবে।'
                                : 'Privacy notice: Do not upload NID, passwords, or OTPs. Reports are reviewed before publication.'}
                        </span>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                        <input type="checkbox" checked={form.is_anonymous} onChange={(e) => setForm({ ...form, is_anonymous: e.target.checked })} />
                        <span>{lang === 'bn' ? 'আমার ব্যক্তিগত পরিচয় প্রকাশ্যে গোপন রাখুন' : 'Keep my personal identity anonymous publicly'}</span>
                    </label>
                    <label className="flex items-start gap-2 cursor-pointer text-slate-700">
                        <input type="checkbox" required checked={form.consent_given} onChange={(e) => setForm({ ...form, consent_given: e.target.checked })} className="mt-0.5" />
                        <span>
                            {lang === 'bn'
                                ? 'আমি নিশ্চিত করছি যে প্রদত্ত তথ্য আমার জানামতে সত্য এবং মডারেশনের জন্য সম্মতি দিচ্ছি।'
                                : 'I confirm this information is accurate to the best of my knowledge and consent to moderation review.'}
                        </span>
                    </label>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer btn-press"
                >
                    <Send className="w-4 h-4" />
                    {submitting ? (lang === 'bn' ? 'জমা হচ্ছে...' : 'Submitting...') : (lang === 'bn' ? 'রিপোর্ট জমা দিন' : 'Submit Report')}
                </button>
            </form>
        </div>
    );
}
