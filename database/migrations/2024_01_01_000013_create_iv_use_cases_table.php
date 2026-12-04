<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('iv_use_cases', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('iv_projects')->cascadeOnDelete();
            $table->foreignId('tenant_id')->constrained('iv_tenants')->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('actor');
            $table->text('trigger');
            $table->text('outcome');
            $table->enum('status', ['idea', 'defined', 'in_progress', 'done', 'deferred', 'dropped'])->default('idea');
            $table->enum('priority', ['critical', 'high', 'medium', 'low'])->default('medium');
            $table->decimal('time_savings_hrs_week', 5, 2)->default(0);
            $table->tinyInteger('complexity_score')->default(3);
            $table->decimal('roi_score', 8, 2)->default(0);
            $table->boolean('ai_generated')->default(false);
            $table->text('ai_acceptance_notes')->nullable();
            $table->timestamp('accepted_at')->nullable();
            $table->integer('sort_order')->default(0);
            $table->json('tags')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void { Schema::dropIfExists('iv_use_cases'); }
};
