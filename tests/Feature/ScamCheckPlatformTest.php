<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\EvidenceFile;
use App\Models\Report;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ScamCheckPlatformTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_homepage_api_returns_categories_and_real_stats(): void
    {
        $response = $this->getJson('/api/v1/home');

        $response->assertOk()
            ->assertJsonStructure([
                'recent_reports',
                'popular_categories',
                'latest_articles',
                'stats' => ['total_public_reports', 'reviewed_reports', 'total_entities', 'registered_users'],
            ]);
    }

    public function test_submitted_report_is_pending_and_hidden_until_moderator_approves(): void
    {
        Storage::fake('private');
        $category = Category::first();
        $citizen = User::where('email', 'citizen@scamcheckbd.org')->first();
        $moderator = User::where('email', 'moderator@scamcheckbd.org')->first();

        $file = UploadedFile::fake()->createWithContent('receipt.pdf', "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF");

        $submit = $this->actingAs($citizen)->post('/api/v1/reports', [
            'scam_type' => 'online_shop',
            'title' => 'Test Shop Fraud Allegation Report',
            'entity_name' => 'Fake Test Shop BD',
            'category_id' => $category->id,
            'phone_number' => '01755667788',
            'district' => 'Dhaka',
            'description' => 'Paid 2500 BDT advance via bKash and the seller blocked my account.',
            'consent_given' => '1',
            'evidence' => [$file],
        ]);

        $submit->assertCreated()
            ->assertJsonPath('status', Report::STATUS_PENDING_REVIEW);

        $trackingId = $submit->json('tracking_id');
        $this->assertStringStartsWith('SA-BD-', $trackingId);

        $report = Report::where('tracking_id', $trackingId)->firstOrFail();
        $this->assertFalse($report->is_public);

        // Must NOT appear in public search before approval
        $searchBefore = $this->getJson('/api/v1/reports/search?q=Fake+Test+Shop+BD');
        $searchBefore->assertOk();
        $this->assertCount(0, $searchBefore->json('reports.data'));

        // Private evidence must NOT be accessible to another user (IDOR protection)
        $stranger = User::factory()->create();
        $evidence = EvidenceFile::where('report_id', $report->id)->firstOrFail();
        $this->actingAs($stranger, 'sanctum')->get('/api/v1/evidence/'.$evidence->id)->assertForbidden();

        // Citizen cannot moderate reports
        $this->actingAs($citizen)
            ->postJson("/api/v1/admin/reports/{$report->id}/moderate", ['decision' => 'approve_reviewed'])
            ->assertForbidden();

        // Moderator approves report
        $this->actingAs($moderator)
            ->postJson("/api/v1/admin/reports/{$report->id}/moderate", [
                'decision' => 'approve_reviewed',
                'note' => 'Verified invoice and payment screenshot.',
            ])
            ->assertOk()
            ->assertJsonPath('report.status', Report::STATUS_REVIEWED_EVIDENCE_AVAILABLE)
            ->assertJsonPath('report.is_public', true);

        // Now appears in normalized phone search with masked phone
        $searchAfter = $this->getJson('/api/v1/reports/search?q=+8801755667788');
        $searchAfter->assertOk();
        $this->assertCount(1, $searchAfter->json('reports.data'));
        $this->assertNotEquals('01755667788', $searchAfter->json('reports.data.0.masked_phone'));
    }

    public function test_dispute_and_comment_require_moderation(): void
    {
        $report = Report::published()->firstOrFail();
        $citizen = User::where('email', 'citizen@scamcheckbd.org')->first();

        $commentRes = $this->actingAs($citizen)->postJson("/api/v1/reports/{$report->id}/comments", [
            'body' => 'I also experienced a similar delay with this page.',
        ]);
        $commentRes->assertCreated()->assertJsonPath('comment.status', 'pending');

        $disputeRes = $this->postJson("/api/v1/reports/{$report->id}/disputes", [
            'claimant_name' => 'Shop Owner',
            'claimant_email' => 'owner@example.com',
            'relationship' => 'Owner',
            'reason' => 'Order was refunded',
            'details' => 'We refunded the customer via bKash TrxID ABC123456 on the next day.',
        ]);
        $disputeRes->assertCreated();
    }

    public function test_seo_routes_return_valid_responses(): void
    {
        $this->get('/robots.txt')->assertOk()->assertSee('Disallow: /admin');
        $this->get('/sitemap.xml')->assertOk()->assertSee('<urlset', false);
    }

    public function test_uploaded_oversized_png_image_is_optimized_preserving_aspect_ratio(): void
    {
        Storage::fake('private');
        $category = Category::first();
        $citizen = User::where('email', 'citizen@scamcheckbd.org')->first();

        $tmpPng = tempnam(sys_get_temp_dir(), 'scam_').'.png';
        $img = imagecreatetruecolor(2400, 1600);
        imagepng($img, $tmpPng, 6);
        imagedestroy($img);

        $uploaded = new UploadedFile($tmpPng, 'large-screenshot.png', 'image/png', null, true);

        $res = $this->actingAs($citizen)->post('/api/v1/reports', [
            'scam_type' => 'website',
            'title' => 'Image Optimization Verification Report',
            'entity_name' => 'Opt Test Shop',
            'category_id' => $category->id,
            'description' => 'Testing high-quality image optimization on uploaded evidence screenshots.',
            'consent_given' => '1',
            'evidence' => [$uploaded],
        ]);

        $res->assertCreated();
        $report = Report::where('tracking_id', $res->json('tracking_id'))->firstOrFail();
        $ev = EvidenceFile::where('report_id', $report->id)->firstOrFail();

        $storedAbsPath = Storage::disk('private')->path($ev->stored_path);
        [$width, $height] = getimagesize($storedAbsPath);

        $this->assertSame(1920, $width);
        $this->assertSame(1280, $height);
        $this->assertSame(filesize($storedAbsPath), $ev->file_size);

        @unlink($tmpPng);
    }
}
