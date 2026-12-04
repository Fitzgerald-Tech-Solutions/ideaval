<?php
namespace App\Models;

use App\Scopes\TenantScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TimeSavingsSnapshot extends Model
{
    public $timestamps = false;
    protected $table = 'iv_time_savings_snapshots';
    protected $fillable = [
        'project_id', 'tenant_id', 'snapshot_date', 'total_use_cases',
        'completed_use_cases', 'total_time_savings_hrs_week',
        'completed_time_savings_hrs_week', 'total_roi_score', 'created_at',
    ];
    protected $casts = ['snapshot_date' => 'date'];

    protected static function booted(): void
    {
        static::addGlobalScope(new TenantScope());
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
}
