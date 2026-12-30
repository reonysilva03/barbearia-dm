<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PortfolioController extends Controller
{
    public function index(): JsonResponse
    {
        $images = DB::table('portfolio_images')
            ->join('portfolio_categories', 'portfolio_images.category_id', '=', 'portfolio_categories.id')
            ->join('barbers', 'portfolio_images.barber_id', '=', 'barbers.id')
            ->join('users', 'barbers.user_id', '=', 'users.id')
            ->select(
                'portfolio_images.id',
                'portfolio_images.barber_id',
                'portfolio_images.category_id',
                'portfolio_images.image_path',
                'portfolio_images.description',
                'portfolio_images.is_featured',
                'portfolio_images.published_at',
                'portfolio_categories.name as category_name',
                'users.name as barber_name'
            )
            ->orderByDesc('portfolio_images.is_featured')
            ->orderByDesc('portfolio_images.published_at')
            ->get()
            ->map(function ($item) {
                $item->is_featured = (bool) $item->is_featured;
                $item->image_url = $this->resolveImageUrl($item->image_path);
                return $item;
            });

        $categories = DB::table('portfolio_categories')
            ->orderBy('id')
            ->get(['id', 'name', 'slug']);

        return response()->json([
            'images' => $images,
            'categories' => $categories,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'barber_id' => ['required', 'exists:barbers,id'],
            'category_id' => ['required', 'exists:portfolio_categories,id'],
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'description' => ['nullable', 'string', 'max:500'],
            'is_featured' => ['nullable', 'boolean'],
        ]);

        $path = $request->file('image')->store('portfolio', 'public');
        $now = now();

        $id = DB::table('portfolio_images')->insertGetId([
            'barber_id' => $data['barber_id'],
            'category_id' => $data['category_id'],
            'image_path' => $path,
            'description' => $data['description'] ?? null,
            'is_featured' => filter_var($request->input('is_featured', false), FILTER_VALIDATE_BOOLEAN),
            'published_at' => $now,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        return response()->json([
            'message' => 'Foto adicionada ao portfólio com sucesso!',
            'id' => $id,
            'image_url' => $this->resolveImageUrl($path),
        ], 201);
    }

    public function toggleFeatured(int $id): JsonResponse
    {
        $image = DB::table('portfolio_images')->where('id', $id)->first();

        if (! $image) {
            return response()->json(['message' => 'Foto não encontrada.'], 404);
        }

        $nextValue = ! (bool) $image->is_featured;

        DB::table('portfolio_images')
            ->where('id', $id)
            ->update([
                'is_featured' => $nextValue,
                'updated_at' => now(),
            ]);

        return response()->json([
            'message' => $nextValue ? 'Foto marcada como destaque.' : 'Foto removida dos destaques.',
            'is_featured' => $nextValue,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $image = DB::table('portfolio_images')->where('id', $id)->first();

        if (! $image) {
            return response()->json(['message' => 'Foto não encontrada.'], 404);
        }

        if ($image->image_path && ! str_starts_with($image->image_path, 'http')) {
            Storage::disk('public')->delete($image->image_path);
        }

        DB::table('portfolio_images')->where('id', $id)->delete();

        return response()->json(['message' => 'Foto removida do portfólio.']);
    }

    private function resolveImageUrl(string $path): string
    {
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '/')) {
            return $path;
        }

        return '/storage/' . ltrim($path, '/');
    }
}