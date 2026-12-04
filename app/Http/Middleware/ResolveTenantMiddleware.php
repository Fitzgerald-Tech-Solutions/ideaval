<?php
namespace App\Http\Middleware;

use App\Models\Tenant;
use Closure;
use Illuminate\Http\Request;

class ResolveTenantMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $tenant = null;

        // Try subdomain resolution
        $host = $request->getHost();
        $parts = explode('.', $host);
        if (count($parts) >= 3) {
            $slug = $parts[0];
            $tenant = Tenant::where('slug', $slug)->first();
        }

        // Try path prefix /t/{slug}
        if (!$tenant && preg_match('#^/t/([^/]+)#', $request->getPathInfo(), $m)) {
            $tenant = Tenant::where('slug', $m[1])->first();
        }

        // For local dev / single-tenant: fall back to first tenant or auth user's tenant
        if (!$tenant && auth()->check()) {
            $tenant = auth()->user()->tenant;
        }

        if ($tenant) {
            app()->instance('tenant', $tenant);
        }

        return $next($request);
    }
}
