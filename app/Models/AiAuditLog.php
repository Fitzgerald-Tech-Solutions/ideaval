<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiAuditLog extends Model
{
    public $timestamps = false;
    protected $table = 'iv_ai_audit_log';
    protected $fillable = ['tenant_id', 'user_id', 'entity_type', 'entity_id', 'prompt_tokens', 'completion_tokens', 'model', 'action', 'created_at'];

    public function tenant(): BelongsTo { return $this->belongsTo(Tenant::class); }
}
