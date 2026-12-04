<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('iv_projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('iv_tenants')->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('tagline')->nullable();
            $table->enum('status', ['draft', 'active', 'paused', 'shipped', 'archived'])->default('draft');
            $table->string('domain')->nullable();
            $table->text('target_user_persona')->nullable();
            $table->text('problem_statement');
            $table->text('ai_summary')->nullable();
            $table->timestamp('ai_enriched_at')->nullable();
            $table->decimal('total_time_savings_hrs', 8, 2)->default(0);
            $table->integer('total_complexity_score')->default(0);
            $table->decimal('roi_score', 8, 2)->default(0);
            $table->json('settings')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void { Schema::dropIfExists('iv_projects'); }
};
