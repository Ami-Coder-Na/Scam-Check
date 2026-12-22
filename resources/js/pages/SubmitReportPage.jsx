import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldAlert, UploadCloud } from 'lucide-react';
import api from '../lib/api';
import { useLang } from '../context/LanguageContext';

const SCAM_TYPES = [
    { value: 'person', bn: 'ব্যক্তি / প্রোফাইল', en: 'Individual / Person' },
    { value: 'facebook_page', bn: 'ফেসবুক পেজ', en: 'Facebook Page' },
    { value: 'facebook_profile', bn: 'ফেসবুক প্রোফাইল', en: 'Facebook Profile' },
    { value: 'website', bn: 'ওয়েবসাইট / ডোমেইন', en: 'Website / Domain' },
    { value: 'online_shop', bn: 'অনলাইন শপ', en: 'Online Shop' },
    { value: 'physical_shop', bn: 'দোকান / শোরুম', en: 'Physical Shop' },
    { value: 'business', bn: 'ব্যবসা / প্রতিষ্ঠান', en: 'Business / Organization' },
    { value: 'mobile_financial_account', bn: 'মোবাইল ব্যাংকিং (bKash/Nagad/Rocket)', en: 'Mobile Financial Account' },
    { value: 'investment_platform', bn: 'বিনিয়োগ প্ল্যাটফর্ম', en: 'Investment Platform' },
    { value: 'job_recruitment', bn: 'চাকরি / নিয়োগ প্রতারণা', en: 'Job / Recruitment' },
    { value: 'other', bn: 'অন্যান্য', en: 'Other' },
];

export default function SubmitReportPage() {
    const { lang } = useLang();
    const [step, setStep] = useState(1);
    const [categories, setCategories] = useState([]);
    const [files, setFiles] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [trackingId, setTrackingId] = useState('');

    const [form, setForm] = useState({
        scam_type: 'online_shop',
        title: '',
        entity_name: '',
        category_id: '',
        website_url: '',
        facebook_url: '',
        phone_number: '',
        mfs_account_type: '',
        mfs_account_number: '',
        transaction_id: '',
        business_name: '',
        email: '',
        district: '',
        incident_date: '',
        description: '',
        interaction_start: '',
        promised_what: '',
        how_fraud_occurred: '',
        after_payment: '',
        financial_loss_bdt: '',
        additional_info: '',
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
            setError(err.response?.data?.message || 'Please check required fields and try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (trackingId) {
        return (
            <div className="max-w-xl mx-auto px-4 py-14 text-center">
                <div className="bg-white rounded-2xl border border-emerald-200 p-8 shadow-sm">
                    <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto mb-3" />
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">
                        {lang === 'bn' ? 'রিপোর্ট সফলভাবে জমা হয়েছে!' : 'Report Submitted Successfully!'}
                    </h1>
                    <p className="text-sm text-slate-600 mb-5">
                        {lang === 'bn'
                            ? 'আপনার রিপোর্টটি মডারেটর পর্যালোচনার জন্য জমা হয়েছে। নিচের ট্র্যাকিং আইডিটি সংরক্ষণ করুন:'
                            : 'Your report has entered our moderation review queue. Save your tracking ID below:'}
                    </p>
                    <div className="bg-slate-900 text-teal-300 font-mono text-xl font-bold py-3 px-6 rounded-xl inline-block mb-6">
                        {trackingId}
                    </div>
                    <div className="flex justify-center gap-3">
                        <Link to={`/track/${trackingId}`} className="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold">
                            {lang === 'bn' ? 'অবস্থা ট্র্যাক করুন' : 'Track Status'}
                        </Link>
                        <Link to="/" className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold">
                            {lang === 'bn' ? 'হোমে ফিরুন' : 'Back Home'}
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
            <h1 className="text-2xl font-bold text-slate-900 mb-1">
                {lang === 'bn' ? 'প্রতারণার রিপোর্ট জমা দিন' : 'Submit a Scam Report'}
            </h1>
            <p className="text-xs text-slate-600 mb-6">
                {lang === 'bn' ? 'ধাপ' : 'Step'} {step} / 5
            </p>

            {/* Stepper */}
            <div className="grid grid-cols-5 gap-2 mb-6">
                {[1, 2, 3, 4, 5].map((s) => (
                    <div key={s} className={`h-2 rounded-full ${s <= step ? 'bg-teal-600' : 'bg-slate-200'}`} />
                ))}
            </div>

            {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>}

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
                {step === 1 && (
                    <div>
                        <h2 className="text-base font-bold text-slate-900 mb-3">
                            {lang === 'bn' ? '১. প্রতারণার ধরন নির্বাচন করুন' : '1. Select Scam Type'}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {SCAM_TYPES.map((st) => (
                                <button
                                    key={st.value}
                                    type="button"
                                    onClick={() => setForm({ ...form, scam_type: st.value })}
                                    className={`p-3 rounded-xl border text-left text-xs font-semibold cursor-pointer ${
                                        form.scam_type === st.value
                                            ? 'border-teal-600 bg-teal-50 text-teal-900'
                                            : 'border-slate-200 hover:border-slate-300 text-slate-700'
                                    }`}
                                >
                                    {lang === 'bn' ? st.bn : st.en}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-3 text-xs">
                        <h2 className="text-base font-bold text-slate-900 mb-2">
                            {lang === 'bn' ? '২. রিপোর্ট ও অভিযুক্তের তথ্য' : '2. Report & Entity Information'}
                        </h2>
                        <input required placeholder={lang === 'bn' ? 'রিপোর্টের শিরোনাম *' : 'Report Title *'} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input required placeholder={lang === 'bn' ? 'ব্যক্তি / পেজ / প্রতিষ্ঠানের নাম *' : 'Entity / Shop / Person Name *'} value={form.entity_name} onChange={(e) => setForm({ ...form, entity_name: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200" />
                            <select required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white">
                                {categories.map((c) => <option key={c.id} value={c.id}>{lang === 'bn' ? c.name_bn : c.name_en}</option>)}
                            </select>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input placeholder={lang === 'bn' ? 'ফোন নম্বর (ঐচ্ছিক)' : 'Phone Number (optional)'} value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200" />
                            <input placeholder={lang === 'bn' ? 'ফেসবুক পেজ/প্রোফাইল URL' : 'Facebook URL (optional)'} value={form.facebook_url} onChange={(e) => setForm({ ...form, facebook_url: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input placeholder={lang === 'bn' ? 'ওয়েবসাইট URL (ঐচ্ছিক)' : 'Website URL (optional)'} value={form.website_url} onChange={(e) => setForm({ ...form, website_url: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200" />
                            <input placeholder={lang === 'bn' ? 'জেলা (যেমন: Dhaka)' : 'District (e.g. Dhaka)'} value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <select value={form.mfs_account_type} onChange={(e) => setForm({ ...form, mfs_account_type: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white">
                                <option value="">MFS (Optional)</option>
                                <option value="bkash">bKash</option>
                                <option value="nagad">Nagad</option>
                                <option value="rocket">Rocket</option>
                                <option value="upay">Upay</option>
                                <option value="bank">Bank</option>
                            </select>
                            <input placeholder="MFS / Account Number" value={form.mfs_account_number} onChange={(e) => setForm({ ...form, mfs_account_number: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200" />
                            <input type="date" value={form.incident_date} onChange={(e) => setForm({ ...form, incident_date: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200" />
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-3 text-xs">
                        <h2 className="text-base font-bold text-slate-900 mb-2">
                            {lang === 'bn' ? '৩. ঘটনার বিস্তারিত বিবরণ' : '3. Describe the Incident'}
                        </h2>
                        <textarea required rows={4} placeholder={lang === 'bn' ? 'কী ঘটেছিল বিস্তারিত লিখুন (ন্যূনতম ২০ অক্ষর) *' : 'What happened? (min 20 characters) *'} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                        <input placeholder={lang === 'bn' ? 'কীভাবে যোগাযোগ শুরু হয়েছিল?' : 'How did interaction start?'} value={form.interaction_start} onChange={(e) => setForm({ ...form, interaction_start: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                        <input placeholder={lang === 'bn' ? 'কী প্রতিশ্রুতি দেওয়া হয়েছিল?' : 'What was promised?'} value={form.promised_what} onChange={(e) => setForm({ ...form, promised_what: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                        <textarea rows={3} placeholder={lang === 'bn' ? 'পেমেন্ট বা যোগাযোগের পর কী হয়েছে?' : 'How did the suspected fraud occur?'} value={form.how_fraud_occurred} onChange={(e) => setForm({ ...form, how_fraud_occurred: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                        <input type="number" min="0" placeholder={lang === 'bn' ? 'আনুমানিক আর্থিক ক্ষতি (টাকায়, ঐচ্ছিক)' : 'Approximate financial loss in BDT (optional)'} value={form.financial_loss_bdt} onChange={(e) => setForm({ ...form, financial_loss_bdt: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-4 text-xs">
                        <h2 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? '৪. প্রমাণাদি আপলোড করুন (ঐচ্ছিক)' : '4. Upload Supporting Evidence (Optional)'}
                        </h2>
                        <label className="border-2 border-dashed border-slate-300 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-teal-500 bg-slate-50">
                            <UploadCloud className="w-8 h-8 text-teal-600 mb-2" />
                            <span className="font-semibold text-slate-800">
                                {lang === 'bn' ? 'JPG, PNG, WEBP বা PDF ফাইল নির্বাচন করুন (সর্বোচ্চ ৫টি, প্রতিটি ৫MB)' : 'Select JPG, PNG, WEBP, or PDF files (max 5 files, 5MB each)'}
                            </span>
                            <input
                                type="file"
                                multiple
                                accept=".jpg,.jpeg,.png,.webp,.pdf"
                                onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
                                className="hidden"
                            />
                        </label>
                        {files.length > 0 && (
                            <ul className="space-y-1 text-slate-700">
                                {files.map((f, i) => <li key={i}>• {f.name} ({Math.round(f.size / 1024)} KB)</li>)}
                            </ul>
                        )}
                    </div>
                )}

                {step === 5 && (
                    <div className="space-y-4 text-xs">
                        <h2 className="text-base font-bold text-slate-900">
                            {lang === 'bn' ? '৫. সম্মতি ও চূড়ান্ত জমাদান' : '5. Consent & Final Submission'}
                        </h2>
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-amber-900 flex gap-2">
                            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>
                                {lang === 'bn'
                                    ? 'সতর্কতা: NID, পাসওয়ার্ড, OTP বা ব্যাংক পিন আপলোড করবেন না। আপনার দেওয়া প্রমাণাদি প্রাইভেট স্টোরেজে সুরক্ষিত থাকবে।'
                                    : 'Privacy warning: Do not upload NID, passwords, OTPs, or PINs. Raw evidence is stored privately for moderator verification.'}
                            </span>
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={form.is_anonymous} onChange={(e) => setForm({ ...form, is_anonymous: e.target.checked })} />
                            <span>{lang === 'bn' ? 'আমার ব্যক্তিগত পরিচয় প্রকাশ্যে গোপন রাখুন' : 'Keep my personal identity anonymous publicly'}</span>
                        </label>
                        <label className="flex items-start gap-2 cursor-pointer">
                            <input type="checkbox" required checked={form.consent_given} onChange={(e) => setForm({ ...form, consent_given: e.target.checked })} className="mt-0.5" />
                            <span>
                                {lang === 'bn'
                                    ? 'আমি নিশ্চিত করছি যে প্রদত্ত তথ্য আমার জানামতে সত্য এবং মডারেশন ও জনস্বার্থে প্রকাশের জন্য সম্মতি দিচ্ছি।'
                                    : 'I confirm this information is accurate to the best of my knowledge and consent to moderation review and publication.'}
                            </span>
                        </label>
                    </div>
                )}

                <div className="flex justify-between pt-4 border-t border-slate-100">
                    {step > 1 ? (
                        <button type="button" onClick={() => setStep((s) => s - 1)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer">
                            {lang === 'bn' ? 'পূর্ববর্তী' : 'Back'}
                        </button>
                    ) : <div />}

                    {step < 5 ? (
                        <button type="button" onClick={() => setStep((s) => s + 1)} className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer">
                            {lang === 'bn' ? 'পরবর্তী ধাপ' : 'Next Step'}
                        </button>
                    ) : (
                        <button type="submit" disabled={submitting} className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold disabled:opacity-50 cursor-pointer">
                            {submitting ? (lang === 'bn' ? 'জমা হচ্ছে...' : 'Submitting...') : (lang === 'bn' ? 'রিপোর্ট জমা দিন' : 'Submit Report')}
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}
