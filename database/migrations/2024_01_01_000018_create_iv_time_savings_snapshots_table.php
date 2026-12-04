<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('iv_time_savings_snapshots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('iv_projects')->cascadeOnDelete();
            $table->foreignId('tenant_id')->constrained('iv_tenants')->cascadeOnDelete();
            $table->date('snapshot_date');
            $table->integer('total_use_cases')->default(0);
            $table->integer('completed_use_cases')->default(0);
            $table->decimal('total_time_savings_hrs_week', 8, 2)->default(0);
            $table->decimal('completed_time_savings_hrs_week', 8, 2)->default(0);
            $table->decimal('total_roi_score', 10, 2)->default(0);
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void { Schema::dropIfExists('iv_time_savings_snapshots'); }
};
