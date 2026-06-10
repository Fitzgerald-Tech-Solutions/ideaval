<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('iv_ai_audit_log', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained('iv_tenants')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('entity_type', ['project', 'use_case', 'ingestion']);
            $table->unsignedBigInteger('entity_id');
            $table->integer('prompt_tokens')->default(0);
            $table->integer('completion_tokens')->default(0);
            $table->string('model');
            $table->string('action', 100);
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void { Schema::dropIfExists('iv_ai_audit_log'); }
};
