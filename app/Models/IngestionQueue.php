<?php
namespace App\Models;

use App\Scopes\TenantScope;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IngestionQueue extends Model
{
    use HasFactory;

    protected $table = 'iv_ingestion_queue';
    protected $fillable = [
        'tenant_id', 'submitted_by', 'raw_name', 'raw_problem_dump',
        'raw_notes', 'status', 'ai_job_id', 'enrichment_result',
        'converted_project_id', 'error_message',
    ];
    protected $casts = ['enrichment_result' => 'array'];

    protected static function booted(): void
    {
        static::addGlobalScope(new TenantScope());
    }

    public function submitter(): BelongsTo { return $this->belongsTo(User::class, 'submitted_by'); }
    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function convertedProject(): BelongsTo { return $this->belongsTo(Project::class, 'converted_project_id'); }
}
