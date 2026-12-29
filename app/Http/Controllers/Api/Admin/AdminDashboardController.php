<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\DisputeRequest;
use App\Models\Report;
use App\Models\Role;
use App\Models\Entity;
use App\Models\User;
use App\Models\WebsiteSetting;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    public function overview(Request $request): JsonResponse
    {
        $period = in_array($request->query('period'), ['today', 'weekly', 'monthly', 'yearly'], true)
            ? $request->query('period')
            : 'monthly';

        $total = Report::count();
        $approved = Report::where('is_public', true)->count();
        $totalTraffic = (int) Report::sum('views_count') + User::count() + $total;

        $stats = [
            'total_reports' => $total,
            'pending_reports' => Report::where('status', Report::STATUS_PENDING_REVIEW)->count(),
            'approved_public_reports' => $approved,
            'rejected_reports' => Report::where('status', Report::STATUS_REJECTED)->count(),
            'under_investigation' => Report::where('status', Report::STATUS_UNDER_REVIEW)->count(),
            'disputed_reports' => Report::where('status', Report::STATUS_DISPUTED)->count(),
            'total_registered_users' => User::count(),
            'active_users' => User::where('is_active', true)->count(),
            'inactive_users' => User::where('is_active', false)->count(),
            'today_visitors' => (int) Report::whereDate('updated_at', today())->sum('views_count') + Report::whereDate('created_at', today())->count() + User::whereDate('last_login_at', today())->count(),
            'reports_today' => Report::whereDate('created_at', today())->count(),
            'pending_disputes' => DisputeRequest::where('status', 'pending')->count(),
            'pending_comments' => \App\Models\ReportComment::where('status', 'pending')->count(),
            'pending_abuse_reports' => \App\Models\AbuseReport::where('status', 'pending')->count(),
            'total_financial_loss_bdt' => (float) Report::sum('financial_loss_bdt'),
            'total_entities' => \App\Models\Entity::count(),
            'total_evidence_files' => \App\Models\EvidenceFile::count(),
            'newsletter_subscribers' => \App\Models\NewsletterSubscriber::where('is_active', true)->count(),
            'approval_rate' => $total > 0 ? round(($approved / $total) * 100, 1) : 0,
            'total_traffic' => $totalTraffic,
            'total_financial_loss' => (int) Report::sum('loss_amount_bdt'),
        ];

        $growth = $this->buildGrowthSeries($period);

        $byCategory = Category::withCount('reports')
            ->orderByDesc('reports_count')
            ->limit(8)
            ->get(['id', 'name_en', 'name_bn']);

        $byDistrict = Report::select('district', DB::raw('count(*) as total'))
            ->whereNotNull('district')
            ->groupBy('district')
            ->orderByDesc('total')
            ->limit(8)
            ->get();

        $recentActivities = AuditLog::with('user:id,name,email')
            ->latest('created_at')
            ->limit(15)
            ->get();

        $topEntities = Entity::orderByDesc('total_reports')
            ->limit(6)
            ->get(['id', 'entity_uid', 'display_name', 'primary_phone', 'total_reports', 'risk_level']);

        return response()->json([
            'period' => $period,
            'stats' => $stats,
            'user_growth' => $growth,
            'top_entities' => $topEntities,
            'by_category' => $byCategory,
            'by_district' => $byDistrict,
            'recent_activities' => $recentActivities,
        ]);
    }

    public function clearCache(Request $request): JsonResponse
    {
        Artisan::call('optimize:clear');
        AuditLogger::log('system.cache_cleared', null, null, null, $request->user()->id, $request);

        return response()->json(['message' => 'System cache cleared successfully.']);
    }

    private function buildGrowthSeries(string $period): array
    {
        $series = [];

        if ($period === 'today') {
            for ($i = 5; $i >= 0; $i--) {
                $end = now()->subHours($i * 4);
                $start = $end->copy()->subHours(4);
                $series[] = [
                    'label' => $end->format('H:00'),
                    'users' => User::whereBetween('created_at', [$start, $end])->count(),
                    'reports' => Report::whereBetween('created_at', [$start, $end])->count(),
                ];
            }
        } elseif ($period === 'weekly') {
            for ($i = 6; $i >= 0; $i--) {
                $day = now()->subDays($i);
                $series[] = [
                    'label' => $day->format('D'),
                    'users' => User::whereDate('created_at', $day->toDateString())->count(),
                    'reports' => Report::whereDate('created_at', $day->toDateString())->count(),
                ];
            }
        } elseif ($period === 'yearly') {
            for ($i = 11; $i >= 0; $i--) {
                $month = now()->subMonths($i);
                $series[] = [
                    'label' => $month->format('M'),
                    'users' => User::whereYear('created_at', $month->year)->whereMonth('created_at', $month->month)->count(),
                    'reports' => Report::whereYear('created_at', $month->year)->whereMonth('created_at', $month->month)->count(),
                ];
            }
        } else {
            for ($i = 5; $i >= 0; $i--) {
                $end = now()->subDays($i * 5)->endOfDay();
                $start = $end->copy()->subDays(4)->startOfDay();
                $series[] = [
                    'label' => $end->format('d M'),
                    'users' => User::whereBetween('created_at', [$start, $end])->count(),
                    'reports' => Report::whereBetween('created_at', [$start, $end])->count(),
                ];
            }
        }

        return $series;
    }

    public function users(Request $request): JsonResponse
    {
        $query = User::with('roles:id,name,display_name_en,display_name_bn')->withCount('reports');
        if ($search = $request->query('q')) {
            $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
        }

        return response()->json([
            'users' => $query->latest()->paginate(20),
            'roles' => Role::all(),
        ]);
    }

    public function userShow(int $id): JsonResponse
    {
        $user = User::with('roles:id,name,display_name_en,display_name_bn')->findOrFail($id);
        $reports = Report::where('user_id', $user->id)->latest()->get(['id', 'tracking_id', 'title', 'status', 'is_public', 'district', 'financial_loss_bdt', 'created_at']);

        return response()->json([
            'user' => $user,
            'stats' => [
                'total' => $reports->count(),
                'approved' => $reports->where('is_public', true)->count(),
                'rejected' => $reports->whereIn('status', [Report::STATUS_REJECTED, Report::STATUS_REMOVED])->count(),
                'pending' => $reports->where('is_public', false)->whereNotIn('status', [Report::STATUS_REJECTED, Report::STATUS_REMOVED])->count(),
            ],
            'reports' => $reports,
        ]);
    }

    public function toggleUserStatus(Request $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Cannot suspend your own account.'], 422);
        }

        $user->update(['is_active' => !$user->is_active]);
        AuditLogger::log('user.status_toggled', $user, null, ['is_active' => $user->is_active], $request->user()->id, $request);

        return response()->json(['user' => $user]);
    }

    public function assignRole(Request $request, int $id): JsonResponse
    {
        if (!$request->user()->isSuperAdmin()) {
            return response()->json(['message' => 'Only Super Admin can change roles.'], 403);
        }

        $validated = $request->validate(['role_id' => ['required', 'integer', 'exists:roles,id']]);
        $user = User::findOrFail($id);
        $user->roles()->sync([$validated['role_id'] => ['assigned_by' => $request->user()->id]]);

        AuditLogger::log('user.role_assigned', $user, null, $validated, $request->user()->id, $request);

        return response()->json(['user' => $user->load('roles')]);
    }

    public function auditLogs(): JsonResponse
    {
        \App\Models\ErrorLog::where('created_at', '<', now()->subDays(7))->delete();

        return response()->json([
            'logs' => \App\Models\ErrorLog::latest('created_at')->paginate(30),
        ]);
    }

    public function settings(): JsonResponse
    {
        return response()->json(['settings' => WebsiteSetting::all()]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'settings' => ['required', 'array'],
            'settings.*.key' => ['required', 'string', 'max:100'],
            'settings.*.value' => ['nullable', 'string'],
        ]);

        foreach ($validated['settings'] as $item) {
            WebsiteSetting::updateOrCreate(['key' => $item['key']], ['value' => $item['value']]);
        }

        AuditLogger::log('settings.updated', null, null, $validated['settings'], $request->user()->id, $request);

        return response()->json(['message' => 'Settings updated.']);
    }

    public function uploadBrandAsset(Request $request): JsonResponse
    {
        $request->validate([
            'key' => ['required', 'in:site_logo,site_favicon'],
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,svg,ico', 'max:2048'],
        ]);

        $file = $request->file('file');
        $path = \Illuminate\Support\Facades\Storage::disk('public')->putFileAs(
            'brand',
            $file,
            $request->input('key').'-'.time().'.'.$file->extension()
        );

        $url = '/storage/'.$path;
        WebsiteSetting::updateOrCreate(['key' => $request->input('key')], ['value' => $url, 'group' => 'brand']);
        AuditLogger::log('settings.brand_uploaded', null, null, ['key' => $request->input('key'), 'url' => $url], $request->user()->id, $request);

        return response()->json(['key' => $request->input('key'), 'url' => $url]);
    }

    public function fetchUrlMeta(Request $request): JsonResponse
    {
        $request->validate(['url' => ['required', 'url', 'max:2000']]);
        $url = $request->input('url');

        try {
            $resp = \Illuminate\Support\Facades\Http::timeout(10)
                ->withHeaders(['User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36'])
                ->get($url);

            if (!$resp->successful()) {
                return response()->json(['message' => 'Could not fetch URL (HTTP '.$resp->status().')'], 422);
            }

            $html = $resp->body();
            $title = '';
            $image = '';

            if (preg_match('/<meta[^>]+property=["\']og:title["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $m) ||
                preg_match('/<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:title["\']/i', $html, $m) ||
                preg_match('/<meta[^>]+name=["\']twitter:title["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $m) ||
                preg_match('/<title[^>]*>([^<]+)<\/title>/i', $html, $m)) {
                $title = html_entity_decode(trim($m[1]), ENT_QUOTES | ENT_HTML5, 'UTF-8');
            }

            if (preg_match('/<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $m) ||
                preg_match('/<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image["\']/i', $html, $m) ||
                preg_match('/<meta[^>]+name=["\']twitter:image["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $m)) {
                $image = html_entity_decode(trim($m[1]), ENT_QUOTES | ENT_HTML5, 'UTF-8');
            }

            if ($image && !preg_match('/^https?:\/\//i', $image)) {
                $parts = parse_url($url);
                $base = ($parts['scheme'] ?? 'https').'://'.($parts['host'] ?? '');
                $image = str_starts_with($image, '//') ? ($parts['scheme'] ?? 'https').':'.$image : $base.(str_starts_with($image, '/') ? '' : '/').$image;
            }

            $imageDataUrl = null;
            if ($image) {
                try {
                    $imgResp = \Illuminate\Support\Facades\Http::timeout(8)
                        ->withHeaders(['User-Agent' => 'Mozilla/5.0'])
                        ->get($image);
                    if ($imgResp->successful()) {
                        $mime = $imgResp->header('Content-Type') ?: 'image/jpeg';
                        $mime = explode(';', $mime)[0];
                        $imageDataUrl = 'data:'.$mime.';base64,'.base64_encode($imgResp->body());
                    }
                } catch (\Throwable $e) {
                    // Ignore image download error; still return title
                }
            }

            return response()->json([
                'title' => $title,
                'image' => $image,
                'image_data_url' => $imageDataUrl,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Failed to fetch URL metadata: '.$e->getMessage()], 422);
        }
    }

    public function rewriteNews(Request $request): JsonResponse
    {
        $request->validate([
            'text' => ['required', 'string', 'min:10', 'max:10000'],
            'tone' => ['nullable', 'in:news,alert,social'],
        ]);

        $text = trim($request->input('text'));
        $tone = $request->input('tone', 'news');

        // 1. Try Gemini API if configured in .env
        $geminiKey = env('GEMINI_API_KEY');
        if ($geminiKey) {
            try {
                $tonePrompt = match ($tone) {
                    'alert' => 'Write as a short, urgent public scam/safety alert in the same language.',
                    'social' => 'Write as an engaging, concise social media news post in the same language.',
                    default => 'Rewrite as a clean, professional news report in the same language.',
                };
                $resp = \Illuminate\Support\Facades\Http::timeout(15)->post(
                    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={$geminiKey}",
                    [
                        'contents' => [[
                            'parts' => [[
                                'text' => "Paraphrase and rewrite the following news text completely in your own words while keeping 100% of the original facts and meaning intact. {$tonePrompt} Return ONLY the rewritten text.\n\n{$text}",
                            ]],
                        ]],
                    ]
                );
                $aiText = $resp->json('candidates.0.content.parts.0.text');
                if ($aiText) {
                    return response()->json(['rewritten' => trim($aiText), 'engine' => 'ai']);
                }
            } catch (\Throwable $e) {
                // Fallback to local rewriter
            }
        }

        // 2. Smart local Bangla + English paraphraser (works without API key)
        $replacements = [
            'জানিয়েছে' => 'প্রকাশ করেছে',
            'জানিয়েছেন' => 'উল্লেখ করেছেন',
            'বলেছেন' => 'মন্তব্য করেছেন',
            'বলেছে' => 'জানিয়েছে',
            'জানা গেছে' => 'তথ্য পাওয়া গেছে',
            'জানা যায়' => 'তথ্যে উঠে এসেছে',
            'করা হয়েছে' => 'সম্পন্ন করা হয়েছে',
            'হয়েছে' => 'ঘটেছে',
            'করেছে' => 'সম্পাদন করেছে',
            'রয়েছে' => 'বিদ্যমান আছে',
            'অভিযোগ' => 'দাবি',
            'প্রতারণা' => 'জালিয়াতি',
            'প্রতারক' => 'জালিয়াত চক্র',
            'টাকা' => 'অর্থ',
            'অর্থ' => 'টাকা',
            'পুলিশ' => 'আইনশৃঙ্খলা বাহিনী',
            'গ্রেপ্তার' => 'আটক',
            'আটক' => 'গ্রেপ্তার',
            'সতর্ক' => 'সচেতন',
            'মানুষ' => 'সাধারণ জনগণ',
            'গ্রাহক' => 'ব্যবহারকারী',
            'তথ্য' => 'বিবরণ',
            'ঘটনা' => 'বিষয়',
            'সম্প্রতি' => 'সাম্প্রতিক সময়ে',
            'বর্তমানে' => 'এখন',
            'দ্রুত' => 'অবিলম্বে',
            'অনেক' => 'বহু',
            'কিন্তু' => 'তবে',
            'এবং' => 'ও',
            'কারণে' => 'হেতু',
            'মাধ্যমে' => 'উপায়ে',
            'অনুযায়ী' => 'মতে',
            'according to' => 'as reported by',
            'said' => 'stated',
            'police' => 'law enforcement',
            'arrested' => 'detained',
            'scam' => 'fraud',
            'money' => 'funds',
            'people' => 'citizens',
            'recently' => 'lately',
        ];

        $rewritten = $text;
        foreach ($replacements as $from => $to) {
            $rewritten = preg_replace('/(?<!\p{L})'.preg_quote($from, '/').'(?!\p{L})/u', $to, $rewritten);
        }

        if ($tone === 'alert') {
            $rewritten = "⚠️ সতর্কবার্তা:\n".$rewritten."\n\nসতর্ক থাকুন, যাচাই ছাড়া কোনো লেনদেন করবেন না।";
        } elseif ($tone === 'social') {
            $rewritten = "📢 গুরুত্বপূর্ণ আপডেট:\n".$rewritten."\n\nবিস্তারিত জানতে ও যাচাই করতে ভিজিট করুন: scamcheckbd.org";
        }

        return response()->json(['rewritten' => $rewritten, 'engine' => 'local']);
    }
}
