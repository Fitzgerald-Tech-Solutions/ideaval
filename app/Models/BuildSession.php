<?php
namespace App\Models;

use App\Scopes\TenantScope;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BuildSession extends Model
{
    use HasFactory;

    protected $table = 'iv_build_sessions';
    protected $fillable = [
        'project_id', 'tenant_id', 'created_by', 'title', 'status',
        'scheduled_at', 'started_at', 'completed_at', 'duration_minutes',
        'use_case_ids', 'claude_context_snapshot', 'session_notes',
    ];
    protected $casts = [
        'use_case_ids' => 'array',
        'scheduled_at' => 'datetime',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::addGlobalScope(new TenantScope());
        static::creating(function (BuildSession $s) {
            if (app()->has('tenant') && empty($s->tenant_id)) {
                $s->tenant_id = app('tenant')->id;
            }
        });
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }
}
