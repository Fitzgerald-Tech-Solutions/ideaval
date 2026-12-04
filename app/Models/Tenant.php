<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Tenant extends Model
{
    protected $table = 'iv_tenants';
    protected $fillable = ['name', 'slug', 'plan', 'stripe_customer_id', 'stripe_subscription_id', 'trial_ends_at', 'settings'];
    protected $casts = ['settings' => 'array', 'trial_ends_at' => 'datetime'];

    public function users(): HasMany { return $this->hasMany(User::class); }
    public function projects(): HasMany { return $this->hasMany(Project::class); }
    public function useCases(): HasMany { return $this->hasMany(UseCase::class); }
    public function buildSessions(): HasMany { return $this->hasMany(BuildSession::class); }
    public function ingestionQueues(): HasMany { return $this->hasMany(IngestionQueue::class); }

    public function isOnTrial(): bool
    {
        return $this->trial_ends_at && $this->trial_ends_at->isFuture();
    }

    public function effectivePlan(): string
    {
        return $this->isOnTrial() ? 'pro' : ($this->plan ?? 'free');
    }
}
