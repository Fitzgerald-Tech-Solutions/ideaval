<?php
namespace App\Models;

use App\Scopes\TenantScope;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class UseCase extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'iv_use_cases';
    protected $fillable = [
        'project_id', 'tenant_id', 'created_by', 'title', 'actor', 'trigger', 'outcome',
        'status', 'priority', 'time_savings_hrs_week', 'complexity_score', 'roi_score',
        'ai_generated', 'ai_acceptance_notes', 'accepted_at', 'sort_order', 'tags',
    ];
    protected $casts = [
        'tags' => 'array',
        'ai_generated' => 'boolean',
        'accepted_at' => 'datetime',
        'time_savings_hrs_week' => 'decimal:2',
        'roi_score' => 'decimal:2',
    ];

    protected static function booted(): void
    {
        static::addGlobalScope(new TenantScope());
        static::creating(function (UseCase $uc) {
            if (app()->has('tenant') && empty($uc->tenant_id)) {
                $uc->tenant_id = app('tenant')->id;
            }
        });
        static::saved(function (UseCase $uc) {
            $uc->recalcRoi();
        });
    }

    public function recalcRoi(): void
    {
        $complexity = max(1, $this->complexity_score);
        $newRoi = ($this->time_savings_hrs_week * 40) / $complexity;
        if ($this->roi_score != $newRoi) {
            static::withoutEvents(fn() => $this->update(['roi_score' => $newRoi]));
        }
    }

    public function getTimeSavingsHrsMonthAttribute(): float
    {
        return round($this->time_savings_hrs_week * 4.33, 2);
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }
    public function detail(): HasOne { return $this->hasOne(UseCaseDetail::class); }
}
