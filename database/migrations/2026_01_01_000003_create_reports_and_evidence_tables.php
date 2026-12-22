<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reports', function (Blueprint $table) {
            $table->id();
            $table->string('tracking_id', 32)->unique();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('reporter_name', 120)->nullable();
            $table->string('reporter_email', 160)->nullable();
            $table->string('reporter_phone', 30)->nullable();
            $table->boolean('is_anonymous')->default(false);

            $table->string('title', 255);
            $table->string('slug', 280)->unique();
            $table->string('scam_type', 60)->index();
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->foreignId('subcategory_id')->nullable()->constrained('subcategories')->nullOnDelete();
            $table->foreignId('entity_id')->nullable()->constrained('entities')->nullOnDelete();

            $table->string('entity_name', 200)->index();
            $table->string('website_url', 500)->nullable();
            $table->string('normalized_domain', 255)->nullable()->index();
            $table->string('facebook_url', 500)->nullable();
            $table->string('normalized_facebook', 255)->nullable()->index();
            $table->string('phone_number', 40)->nullable();
            $table->string('normalized_phone', 40)->nullable()->index();
            $table->string('mfs_account_type', 30)->nullable();
            $table->string('mfs_account_number', 40)->nullable();
            $table->string('normalized_mfs', 40)->nullable()->index();
            $table->string('transaction_id', 120)->nullable()->index();
            $table->string('business_name', 200)->nullable()->index();
            $table->string('email', 160)->nullable()->index();
            $table->string('district', 80)->nullable()->index();
            $table->string('location_details', 255)->nullable();
            $table->date('incident_date')->nullable()->index();

            $table->text('description');
            $table->text('interaction_start')->nullable();
            $table->text('promised_what')->nullable();
            $table->text('how_fraud_occurred')->nullable();
            $table->text('after_payment')->nullable();
            $table->decimal('financial_loss_bdt', 14, 2)->nullable();
            $table->text('additional_info')->nullable();

            $table->string('status', 40)->default('pending_review')->index();
            $table->boolean('is_public')->default(false)->index();
            $table->text('admin_review_note')->nullable();
            $table->text('rejection_reason')->nullable();

            $table->unsignedInteger('helpful_count')->default(0);
            $table->unsignedInteger('views_count')->default(0);
            $table->unsignedInteger('comments_count')->default(0);
            $table->boolean('consent_given')->default(false);
            $table->string('ip_hash', 64)->nullable();

            $table->timestamp('published_at')->nullable()->index();
            $table->timestamp('reviewed_at')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('report_categories', function (Blueprint $table) {
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('categories')->cascadeOnDelete();
            $table->primary(['report_id', 'category_id']);
        });

        Schema::create('report_entities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->foreignId('entity_id')->constrained('entities')->cascadeOnDelete();
            $table->foreignId('linked_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('notes')->nullable();
            $table->timestamps();
            $table->unique(['report_id', 'entity_id']);
        });

        Schema::create('evidence_files', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('original_name', 255);
            $table->string('stored_path', 500);
            $table->string('disk', 30)->default('private');
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('file_size');
            $table->string('sha256_hash', 64)->index();
            $table->string('evidence_type', 40)->default('screenshot');
            $table->string('scan_status', 30)->default('clean');
            $table->boolean('is_public_approved')->default(false)->index();
            $table->boolean('is_redacted')->default(false);
            $table->string('caption', 255)->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('report_status_history', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->string('old_status', 40)->nullable();
            $table->string('new_status', 40);
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('reason')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('moderation_actions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->foreignId('moderator_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 60);
            $table->json('details')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('moderation_notes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->foreignId('moderator_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('note');
            $table->boolean('is_internal')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('moderation_notes');
        Schema::dropIfExists('moderation_actions');
        Schema::dropIfExists('report_status_history');
        Schema::dropIfExists('evidence_files');
        Schema::dropIfExists('report_entities');
        Schema::dropIfExists('report_categories');
        Schema::dropIfExists('reports');
    }
};
