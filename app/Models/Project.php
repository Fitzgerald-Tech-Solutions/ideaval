<?php
namespace App\Models;

use App\Scopes\TenantScope;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Project extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'iv_projects';
    protected $fillable = [
        'tenant_id', 'created_by', 'name', 'slug', 'tagline', 'status',
        'domain', 'target_user_persona', 'problem_statement', 'ai_summary',
        'ai_enriched_at', 'total_time_savings_hrs', 'total_complexity_score',
        'roi_score', 'settings',
    ];
    protected $casts = [
        'settings' => 'array',
        'ai_enriched_at' => 'datetime',
        'total_time_savings_hrs' => 'decimal:2',
        'roi_score' => 'decimal:2',
    ];

    protected static function booted(): void
    {
        static::addGlobalScope(new TenantScope());
        static::creating(function (Project $project) {
            if (empty($project->slug)) {
                $project->slug = Str::slug($project->name) . '-' . Str::random(4);
            }
            if (app()->has('tenant') && empty($project->tenant_id)) {
                $project->tenant_id = app('tenant')->id;
            }
        });
    }

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }
    public function useCases(): HasMany { return $this->hasMany(UseCase::class); }
    public function buildSessions(): HasMany { return $this->hasMany(BuildSession::class); }
    public function timeSavingsSnapshots(): HasMany { return $this->hasMany(TimeSavingsSnapshot::class); }

    public function recalculateMetrics(): void
    {
        $cases = $this->useCases()->withoutTrashed()->get();
        $this->total_time_savings_hrs = $cases->sum('time_savings_hrs_week');
        $this->total_complexity_score = $cases->sum('complexity_score');
        $doneCases = $cases->where('status', 'done');
        $doneSavings = $doneCases->sum('time_savings_hrs_week');
        $doneComplexity = $doneCases->sum('complexity_score') ?: 1;
        $this->roi_score = ($doneSavings * 40) / $doneComplexity;
        $this->save();
    }
}
