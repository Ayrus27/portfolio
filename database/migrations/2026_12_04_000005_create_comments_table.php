<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('comments', function (Blueprint $table) {
            $table->id();
            $table->string('author_name', 80);
            $table->text('body');
            $table->string('avatar_path')->nullable();
            $table->boolean('is_owner')->default(false);
            $table->boolean('is_visible')->default(true);
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();

            $table->index(['is_visible', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('comments');
    }
};
