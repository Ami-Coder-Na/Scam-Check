import React, { useState } from 'react';
import { Copy, Check, Loader2, Sparkles, FileText } from 'lucide-react';

export default function NewsRewriter() {
    const [sourceText, setSourceText] = useState('');
    const [tone, setTone] = useState('news');
    const [rewrittenText, setRewrittenText] = useState('');
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState('');

    const handleRewrite = async () => {
        if (!sourceText.trim() || sourceText.trim().length < 10) {
            setError('কমপক্ষে ১০ অক্ষরের নিউজ টেক্সট দিন।');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('scamcheck_token');
            const res = await fetch('/api/v1/admin/rewrite-news', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ text: sourceText, tone }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Rewrite করা যায়নি');
            setRewrittenText(data.rewritten || '');
        } catch (err) {
            setError(err?.message || 'Rewrite করা যায়নি');
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        if (!rewrittenText) return;
        navigator.clipboard.writeText(rewrittenText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-xs shadow-2xs">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <FileText className="w-4 h-4 text-teal-700" />
                    News Rewriter (Copyright-Safe)
                </div>
                <p className="text-slate-500">
                    যেকোনো নিউজের লেখা এখানে পেস্ট করুন—মূল অর্থ ঠিক রেখে ভাষাগতভাবে পরিবর্তন করে দেবে।
                </p>

                <div className="space-y-1.5">
                    <label className="font-semibold text-slate-700 block">Writing Style</label>
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { id: 'news', label: 'Formal News' },
                            { id: 'alert', label: 'Scam Alert' },
                            { id: 'social', label: 'Social Post' },
                        ].map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => setTone(t.id)}
                                className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition ${
                                    tone === t.id
                                        ? 'bg-teal-700 text-white border-teal-700'
                                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Original News Text *</label>
                    <textarea
                        rows={8}
                        value={sourceText}
                        onChange={(e) => setSourceText(e.target.value)}
                        placeholder="অন্য নিউজের লেখা এখানে পেস্ট করুন..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 focus:outline-none"
                    />
                </div>

                {error && <p className="text-rose-600 font-medium">{error}</p>}

                <button
                    type="button"
                    disabled={loading}
                    onClick={handleRewrite}
                    className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    {loading ? 'Rewriting...' : 'Generate Unique News'}
                </button>
            </div>

            <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-xs shadow-2xs">
                <div className="flex items-center justify-between">
                    <div className="text-sm font-bold text-slate-900">Rewritten Output</div>
                    <button
                        type="button"
                        disabled={!rewrittenText}
                        onClick={handleCopy}
                        className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'Copied!' : 'Copy Text'}
                    </button>
                </div>
                <textarea
                    rows={12}
                    value={rewrittenText}
                    onChange={(e) => setRewrittenText(e.target.value)}
                    placeholder="এখানে নতুনভাবে তৈরি করা নিউজ দেখাবে..."
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-teal-600 focus:outline-none leading-relaxed"
                />
            </div>
        </div>
    );
}
