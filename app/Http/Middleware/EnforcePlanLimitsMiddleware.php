<?php
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnforcePlanLimitsMiddleware
{
    private array $limits = [
        'free'  => ['projects' => 2, 'use_cases' => 20, 'ai_credits' => 50, 'sessions' => 5],
        'pro'   => ['projects' => PHP_INT_MAX, 'use_cases' => PHP_INT_MAX, 'ai_credits' => 500, 'sessions' => PHP_INT_MAX],
        'team'  => ['projects' => PHP_INT_MAX, 'use_cases' => PHP_INT_MAX, 'ai_credits' => 2000, 'sessions' => PHP_INT_MAX],
    ];

    public function handle(Request $request, Closure $next, string $resource)
    {
        if (!app()->has('tenant')) {
            return $next($request);
        }

        $tenant = app('tenant');
        $plan   = $tenant->plan ?? 'free';
        $limit  = $this->limits[$plan][$resource] ?? PHP_INT_MAX;

        $count = match ($resource) {
            'projects'   => $tenant->projects()->count(),
            'use_cases'  => \App\Models\UseCase::where('tenant_id', $tenant->id)->count(),
            'sessions'   => \App\Models\BuildSession::where('tenant_id', $tenant->id)
                                ->whereMonth('created_at', now()->month)->count(),
            default      => 0,
        };

        if ($count >= $limit) {
            if ($request->expectsJson()) {
                return response()->json(['message' => "Plan limit reached for {$resource}."], 422);
            }
            return back()->withErrors(['plan' => "Your {$plan} plan limit for {$resource} has been reached. Upgrade to continue."]);
        }

        return $next($request);
    }
}
