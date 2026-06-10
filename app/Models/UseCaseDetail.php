<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UseCaseDetail extends Model
{
    protected $table = 'iv_use_case_details';
    protected $fillable = [
        'use_case_id', 'tenant_id', 'preconditions', 'main_flow',
        'alternate_flows', 'postconditions', 'acceptance_criteria',
        'tech_notes', 'ui_sketch_path',
    ];
    protected $casts = ['acceptance_criteria' => 'array'];

    public function useCase(): BelongsTo { return $this->belongsTo(UseCase::class); }
}
