<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('iv_use_case_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('use_case_id')->constrained('iv_use_cases')->cascadeOnDelete();
            $table->foreignId('tenant_id')->constrained('iv_tenants')->cascadeOnDelete();
            $table->text('preconditions')->nullable();
            $table->text('main_flow')->nullable();
            $table->text('alternate_flows')->nullable();
            $table->text('postconditions')->nullable();
            $table->json('acceptance_criteria')->nullable();
            $table->text('tech_notes')->nullable();
            $table->string('ui_sketch_path')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void { Schema::dropIfExists('iv_use_case_details'); }
};
