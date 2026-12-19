<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user || ! $user->is_active) {
            return response()->json(['message' => 'Não autenticado ou conta inativa.'], 401);
        }

        if (! $user->hasRole($roles)) {
            return response()->json(['message' => 'Acesso negado para o seu perfil.'], 403);
        }

        return $next($request);
    }
}
