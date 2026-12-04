<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('category', 80);
            $table->string('summary', 320);
            $table->text('description');
            $table->json('features');
            $table->json('tech_stack');
            $table->text('architecture_notes')->nullable();
            $table->string('thumbnail_variant', 40)->default('system-grid');
            $table->string('live_url')->nullable();
            $table->string('repo_url')->nullable();
            $table->string('year', 20);
            $table->boolean('is_featured')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
