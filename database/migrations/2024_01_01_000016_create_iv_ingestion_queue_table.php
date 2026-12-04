<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('iv_ingestion_queue', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('iv_tenants')->cascadeOnDelete();
            $table->foreignId('submitted_by')->constrained('users')->cascadeOnDelete();
            $table->string('raw_name');
            $table->text('raw_problem_dump');
            $table->text('raw_notes')->nullable();
            $table->enum('status', ['pending', 'processing', 'enriched', 'converted', 'failed'])->default('pending');
            $table->string('ai_job_id')->nullable();
            $table->json('enrichment_result')->nullable();
            $table->foreignId('converted_project_id')->nullable()->constrained('iv_projects')->nullOnDelete();
            $table->text('error_message')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void { Schema::dropIfExists('iv_ingestion_queue'); }
};
