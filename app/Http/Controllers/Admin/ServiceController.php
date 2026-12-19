<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ServiceController extends Controller
{
    public function index(): JsonResponse
    {
        $services = DB::table('services')
            ->join('service_categories', 'services.category_id', '=', 'service_categories.id')
            ->whereNull('services.deleted_at')
            ->select(
                'services.*',
                'service_categories.name as category_name'
            )
            ->orderBy('service_categories.sort_order')
            ->orderBy('services.name')
            ->get();

        $categories = DB::table('service_categories')
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'services' => $services,
            'categories' => $categories,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'category_id' => ['required', 'exists:service_categories,id'],
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'duration_minutes' => ['required', 'integer', 'min:5', 'max:480'],
        ]);

        $id = DB::table('services')->insertGetId([
            'category_id' => $data['category_id'],
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'price' => $data['price'],
            'duration_minutes' => $data['duration_minutes'],
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['message' => 'Serviço cadastrado com sucesso.', 'id' => $id], 201);
    }

    public function destroy(int $id): JsonResponse
    {
        DB::table('services')
            ->where('id', $id)
            ->update(['deleted_at' => now(), 'updated_at' => now()]);

        return response()->json(['message' => 'Serviço removido com sucesso.']);
    }
}