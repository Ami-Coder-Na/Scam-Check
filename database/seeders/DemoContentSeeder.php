<?php

namespace Database\Seeders;

use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\Category;
use App\Models\Entity;
use App\Models\Report;
use App\Models\ReportStatusHistory;
use App\Models\User;
use App\Models\WebsiteSetting;
use Illuminate\Database\Seeder;

class DemoContentSeeder extends Seeder
{
    public function run(): void
    {
        $citizen = User::where('email', 'citizen@scamcheckbd.org')->first();
        $moderator = User::where('email', 'moderator@scamcheckbd.org')->first();

        $catShopping = Category::where('slug', 'online-shopping-scam')->first();
        $catFb = Category::where('slug', 'facebook-page-scam')->first();
        $catWebsite = Category::where('slug', 'fake-website')->first();
        $catMfs = Category::where('slug', 'mobile-banking-fraud')->first();

        // Seed Sample Entities
        $entity1 = Entity::updateOrCreate(
            ['entity_uid' => 'ENT-BD-0001'],
            [
                'name' => 'ABC Online Shop BD',
                'entity_type' => 'online_shop',
                'primary_identifier' => '01700112233',
                'normalized_identifier' => '8801700112233',
                'facebook_url' => 'https://facebook.com/abc-online-shop-demo',
                'phone_number' => '01700112233',
                'public_status' => Report::STATUS_UNDER_REVIEW,
                'submitted_reports_count' => 2,
                'reviewed_reports_count' => 1,
                'search_count' => 42,
                'first_reported_at' => now()->subDays(10),
                'last_reported_at' => now()->subDays(3),
            ]
        );

        $entity2 = Entity::updateOrCreate(
            ['entity_uid' => 'ENT-BD-0002'],
            [
                'name' => 'XYZ Electronics Page',
                'entity_type' => 'facebook_page',
                'primary_identifier' => 'facebook.com/xyz-electronics-demo',
                'normalized_identifier' => 'facebook.com/xyz-electronics-demo',
                'facebook_url' => 'https://facebook.com/xyz-electronics-demo',
                'phone_number' => '01800445566',
                'public_status' => Report::STATUS_REVIEWED_EVIDENCE_AVAILABLE,
                'submitted_reports_count' => 1,
                'reviewed_reports_count' => 1,
                'search_count' => 31,
                'first_reported_at' => now()->subDays(5),
                'last_reported_at' => now()->subDays(5),
            ]
        );

        $entity3 = Entity::updateOrCreate(
            ['entity_uid' => 'ENT-BD-0003'],
            [
                'name' => 'fakedealbd-example.com',
                'entity_type' => 'website',
                'primary_identifier' => 'fakedealbd-example.com',
                'normalized_identifier' => 'fakedealbd-example.com',
                'website_url' => 'https://fakedealbd-example.com',
                'public_status' => Report::STATUS_DISPUTED,
                'submitted_reports_count' => 1,
                'reviewed_reports_count' => 1,
                'disputes_count' => 1,
                'search_count' => 28,
                'first_reported_at' => now()->subDays(6),
                'last_reported_at' => now()->subDays(6),
            ]
        );

        $reports = [
            [
                'tracking_id' => 'SA-BD-2026-000001',
                'user_id' => $citizen?->id,
                'reporter_name' => 'Tariqul Islam',
                'reporter_email' => 'citizen@scamcheckbd.org',
                'is_anonymous' => true,
                'title' => 'ABC Online Shop – পণ্য না দিয়ে অগ্রিম টাকা নিয়ে প্রতারণার অভিযোগ',
                'slug' => 'abc-online-shop-advance-payment-allegation',
                'scam_type' => 'online_shop',
                'category_id' => $catShopping->id,
                'entity_id' => $entity1->id,
                'entity_name' => 'ABC Online Shop BD',
                'facebook_url' => 'https://facebook.com/abc-online-shop-demo',
                'normalized_facebook' => 'facebook.com/abc-online-shop-demo',
                'phone_number' => '01700112233',
                'normalized_phone' => '8801700112233',
                'mfs_account_type' => 'bkash',
                'mfs_account_number' => '01700112233',
                'normalized_mfs' => '8801700112233',
                'district' => 'Dhaka',
                'incident_date' => now()->subDays(7)->toDateString(),
                'description' => 'স্মার্টওয়াচ অর্ডার করার পর ডেলিভারি চার্জ ও অগ্রিম পেমেন্ট বাবদ ১,৫০০ টাকা নেওয়া হয়। এরপর পেজ থেকে যোগাযোগ বন্ধ করে দেওয়া হয়েছে।',
                'interaction_start' => 'Facebook sponsored post',
                'promised_what' => 'Original smartwatch within 48 hours',
                'how_fraud_occurred' => 'After sending bKash advance payment, messenger replies stopped.',
                'financial_loss_bdt' => 1500,
                'status' => Report::STATUS_UNDER_REVIEW,
                'is_public' => true,
                'admin_review_note' => 'Initial report published for community awareness while additional transaction verification is underway.',
                'consent_given' => true,
                'published_at' => now()->subDays(3),
                'reviewed_at' => now()->subDays(3),
                'reviewed_by' => $moderator?->id,
            ],
            [
                'tracking_id' => 'SA-BD-2026-000002',
                'user_id' => $citizen?->id,
                'reporter_name' => 'Nusrat Jahan',
                'reporter_email' => 'reporter2@example.com',
                'is_anonymous' => true,
                'title' => 'XYZ Electronics – ফেসবুক পেজের মাধ্যমে নকল পণ্য সরবরাহের অভিযোগ',
                'slug' => 'xyz-electronics-facebook-page-counterfeit-allegation',
                'scam_type' => 'facebook_page',
                'category_id' => $catFb->id,
                'entity_id' => $entity2->id,
                'entity_name' => 'XYZ Electronics Page',
                'facebook_url' => 'https://facebook.com/xyz-electronics-demo',
                'normalized_facebook' => 'facebook.com/xyz-electronics-demo',
                'phone_number' => '01800445566',
                'normalized_phone' => '8801800445566',
                'district' => 'Chattogram',
                'incident_date' => now()->subDays(9)->toDateString(),
                'description' => 'অফিসিয়াল ব্র্যান্ডের ইয়ারবাডের কথা বলে নকল ও অকার্যকর পণ্য পাঠানো হয়েছে এবং রিটার্ন রিকোয়েস্ট করার পর নম্বর ব্লক করা হয়।',
                'financial_loss_bdt' => 2800,
                'status' => Report::STATUS_REVIEWED_EVIDENCE_AVAILABLE,
                'is_public' => true,
                'admin_review_note' => 'Moderator reviewed submitted order invoice and courier receipt screenshots.',
                'consent_given' => true,
                'published_at' => now()->subDays(5),
                'reviewed_at' => now()->subDays(5),
                'reviewed_by' => $moderator?->id,
            ],
            [
                'tracking_id' => 'SA-BD-2026-000003',
                'user_id' => $citizen?->id,
                'reporter_name' => 'Mahmud Hasan',
                'reporter_email' => 'reporter3@example.com',
                'is_anonymous' => true,
                'title' => 'fakedealbd-example.com – ভুয়া ওয়েবসাইট ও অগ্রিম পেমেন্ট অভিযোগ',
                'slug' => 'fakedealbd-example-fake-website-allegation',
                'scam_type' => 'website',
                'category_id' => $catWebsite->id,
                'entity_id' => $entity3->id,
                'entity_name' => 'fakedealbd-example.com',
                'website_url' => 'https://fakedealbd-example.com',
                'normalized_domain' => 'fakedealbd-example.com',
                'district' => 'Rajshahi',
                'incident_date' => now()->subDays(11)->toDateString(),
                'description' => 'বিশাল ছাড়ের বিজ্ঞাপন দেখে ওয়েবসাইটে অর্ডার ও পেমেন্ট করার পর কোনো অর্ডার কনফার্মেশন পাওয়া যায়নি। পরবর্তীতে সংশ্লিষ্ট পক্ষ থেকে একটি ডিসপিউট আবেদন জমা পড়েছে যা পর্যালোচনাধীন।',
                'financial_loss_bdt' => 4200,
                'status' => Report::STATUS_DISPUTED,
                'is_public' => true,
                'admin_review_note' => 'Reported party submitted a counter-statement; currently under independent review.',
                'consent_given' => true,
                'published_at' => now()->subDays(6),
                'reviewed_at' => now()->subDays(6),
                'reviewed_by' => $moderator?->id,
            ],
            [
                'tracking_id' => 'SA-BD-2026-000004',
                'user_id' => $citizen?->id,
                'reporter_name' => 'Sadia Afrin',
                'reporter_email' => 'reporter4@example.com',
                'is_anonymous' => true,
                'title' => 'ভুয়া কাস্টমার কেয়ার কল দিয়ে bKash OTP নেওয়ার চেষ্টা',
                'slug' => 'fake-customer-care-bkash-otp-attempt',
                'scam_type' => 'mobile_financial_account',
                'category_id' => $catMfs->id,
                'entity_name' => 'Unknown Caller (01900-XXXXXX)',
                'phone_number' => '01900778899',
                'normalized_phone' => '8801900778899',
                'mfs_account_type' => 'bkash',
                'district' => 'Sylhet',
                'incident_date' => now()->subDays(2)->toDateString(),
                'description' => 'অ্যাকাউন্ট আপডেটের কথা বলে ফোনে পিন এবং ওটিপি চাওয়া হয়েছিল। সতর্ক থাকায় কোনো আর্থিক ক্ষতি হয়নি।',
                'financial_loss_bdt' => 0,
                'status' => Report::STATUS_COMMUNITY_REPORTED,
                'is_public' => true,
                'admin_review_note' => 'Published as community alert.',
                'consent_given' => true,
                'published_at' => now()->subDays(1),
                'reviewed_at' => now()->subDays(1),
                'reviewed_by' => $moderator?->id,
            ],
        ];

        foreach ($reports as $r) {
            $report = Report::updateOrCreate(['tracking_id' => $r['tracking_id']], $r);
            ReportStatusHistory::firstOrCreate(
                ['report_id' => $report->id, 'new_status' => $report->status],
                ['old_status' => Report::STATUS_PENDING_REVIEW, 'changed_by' => $moderator?->id, 'reason' => 'Initial seeded review', 'created_at' => now()]
            );
        }

        // Seed Educational Blog Categories & Articles
        $artCatTips = ArticleCategory::updateOrCreate(['slug' => 'safety-tips'], ['name_en' => 'Online Safety Tips', 'name_bn' => 'অনলাইন নিরাপত্তা টিপস']);
        $artCatMfs = ArticleCategory::updateOrCreate(['slug' => 'mobile-banking-safety'], ['name_en' => 'Mobile Banking Safety', 'name_bn' => 'মোবাইল ব্যাংকিং নিরাপত্তা']);
        $artCatAlert = ArticleCategory::updateOrCreate(['slug' => 'scam-alerts'], ['name_en' => 'Scam Alerts', 'name_bn' => 'সাম্প্রতিক সতর্কতা']);

        $articles = [
            [
                'article_category_id' => $artCatTips->id,
                'author_id' => $moderator?->id,
                'slug' => '10-ways-to-avoid-online-scams-bangladesh',
                'title_en' => '10 Effective Ways to Avoid Online Scams in Bangladesh',
                'title_bn' => 'অনলাইনে প্রতারণা এড়ানোর ১০টি কার্যকর উপায়',
                'excerpt_en' => 'Learn practical steps to verify Facebook shops, websites, and payment requests before sending money.',
                'excerpt_bn' => 'টাকা পাঠানোর আগে ফেসবুক শপ, ওয়েবসাইট ও পেমেন্ট রিকোয়েস্ট যাচাই করার ১০টি সহজ কৌশল।',
                'content_en' => "1. Verify Page Transparency on Facebook.\n2. Avoid paying full amounts in advance to unverified sellers.\n3. Search phone numbers and domain names on ScamCheck BD before transacting.\n4. Never share OTP, PIN, or NID copies without watermarking.\n5. Keep screenshots of every order and conversation.",
                'content_bn' => "১. ফেসবুক পেজের Transparency যাচাই করুন।\n২. অপরিচিত বিক্রেতাকে পুরো টাকা অগ্রিম দেবেন না।\n৩. লেনদেনের আগে ScamCheck BD-তে ফোন নম্বর বা পেজের নাম সার্চ করুন।\n৪. কখনোই পিন বা OTP শেয়ার করবেন না।\n৫. প্রতিটি অর্ডার ও কথোপকথনের স্ক্রিনশট সংরক্ষণ করুন।",
                'content_type' => 'guide',
                'status' => 'published',
                'published_at' => now()->subDays(5),
            ],
            [
                'article_category_id' => $artCatTips->id,
                'author_id' => $moderator?->id,
                'slug' => 'safe-online-shopping-checklist-bd',
                'title_en' => 'Essential Checklist for Safe Online Shopping',
                'title_bn' => 'নিরাপদ অনলাইন কেনাকাটার জন্য যা জানা জরুরি',
                'excerpt_en' => 'How to spot cloned e-commerce websites and protect yourself from advance-payment traps.',
                'excerpt_bn' => 'নকল ই-কমার্স ওয়েবসাইট চেনার উপায় এবং নিরাপদ পেমেন্ট পদ্ধতি।',
                'content_en' => "Always check domain spelling, return policies, physical office address, and independent reviews before placing an order.",
                'content_bn' => "অর্ডার করার আগে ওয়েবসাইটের ডোমেইন নাম, রিটার্ন পলিসি, অফিসের ঠিকানা এবং ক্রেতাদের রিভিউ ভালোভাবে যাচাই করুন।",
                'content_type' => 'guide',
                'status' => 'published',
                'published_at' => now()->subDays(3),
            ],
            [
                'article_category_id' => $artCatMfs->id,
                'author_id' => $moderator?->id,
                'slug' => 'bkash-nagad-fraud-prevention-tips',
                'title_en' => 'Tips to Prevent Fraud in bKash & Nagad Transactions',
                'title_bn' => 'bKash/Nagad লেনদেনে প্রতারণা এড়ানোর টিপস',
                'excerpt_en' => 'Protect your mobile financial account from fake support calls, wrong-transfer tricks, and phishing links.',
                'excerpt_bn' => 'ভুয়া কাস্টমার কেয়ার কল, ভুল টাকা পাঠানোর নাটক এবং ফিশিং লিংক থেকে আপনার মোবাইল ব্যাংকিং অ্যাকাউন্ট সুরক্ষিত রাখুন।',
                'content_en' => "Official bKash, Nagad, or Rocket support will NEVER ask for your PIN or OTP. If someone claims they sent money by mistake, verify your actual balance in the official app first.",
                'content_bn' => "বিকাশ, নগদ বা রকেট অফিস থেকে কখনোই আপনার পিন বা OTP জানতে চাওয়া হয় না। কেউ ভুল করে টাকা পাঠিয়েছে দাবি করলে আগে অফিসিয়াল অ্যাপে ব্যালেন্স যাচাই করুন।",
                'content_type' => 'alert',
                'status' => 'published',
                'published_at' => now()->subDays(1),
            ],
        ];

        foreach ($articles as $a) {
            Article::updateOrCreate(['slug' => $a['slug']], $a);
        }

        // Default Website Settings
        $settings = [
            ['key' => 'site_name', 'value' => 'ScamCheck BD', 'group' => 'general'],
            ['key' => 'site_tagline_bn', 'value' => 'লেনদেনের আগে যাচাই করুন, প্রতারণা থেকে বাঁচুন', 'group' => 'general'],
            ['key' => 'site_tagline_en', 'value' => 'Stay Alert. Check Before You Trust.', 'group' => 'general'],
            ['key' => 'contact_email', 'value' => 'support@scamcheckbd.org', 'group' => 'general'],
            ['key' => 'require_moderation', 'value' => '1', 'group' => 'moderation'],
            ['key' => 'allow_anonymous_reports', 'value' => '1', 'group' => 'moderation'],
        ];

        foreach ($settings as $s) {
            WebsiteSetting::updateOrCreate(['key' => $s['key']], $s);
        }
    }
}
