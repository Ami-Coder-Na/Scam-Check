<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name_en', 120);
            $table->string('name_bn', 160);
            $table->string('slug', 140)->unique();
            $table->string('icon', 60)->default('shield-alert');
            $table->text('description_en')->nullable();
            $table->text('description_bn')->nullable();
            $table->json('warning_signs_en')->nullable();
            $table->json('warning_signs_bn')->nullable();
            $table->json('prevention_tips_en')->nullable();
            $table->json('prevention_tips_bn')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->unsignedInteger('sort_order')->default(0)->index();
            $table->timestamps();
        });

        Schema::create('subcategories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('categories')->cascadeOnDelete();
            $table->string('name_en', 120);
            $table->string('name_bn', 160);
            $table->string('slug', 140)->unique();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('entities', function (Blueprint $table) {
            $table->id();
            $table->string('entity_uid', 32)->unique();
            $table->string('name', 200)->index();
            $table->string('entity_type', 50)->index();
            $table->string('primary_identifier', 255)->nullable();
            $table->string('normalized_identifier', 255)->nullable()->index();
            $table->string('website_url', 500)->nullable();
            $table->string('facebook_url', 500)->nullable();
            $table->string('phone_number', 40)->nullable()->index();
            $table->string('email', 160)->nullable()->index();
            $table->string('public_status', 40)->default('community_reported')->index();
            $table->unsignedInteger('submitted_reports_count')->default(0);
            $table->unsignedInteger('reviewed_reports_count')->default(0);
            $table->unsignedInteger('disputes_count')->default(0);
            $table->unsignedInteger('search_count')->default(0)->index();
            $table->timestamp('first_reported_at')->nullable();
            $table->timestamp('last_reported_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('entities');
        Schema::dropIfExists('subcategories');
        Schema::dropIfExists('categories');
    }
};
