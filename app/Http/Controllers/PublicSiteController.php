<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class PublicSiteController extends Controller
{
    public function home(): JsonResponse
    {
        $settings = DB::table('business_settings')
            ->pluck('value', 'key');

        $hours = DB::table('business_hours')
            ->orderBy('day_of_week')
            ->get();

        $services = DB::table('services')
            ->join('service_categories', 'services.category_id', '=', 'service_categories.id')
            ->where('services.is_active', true)
            ->whereNull('services.deleted_at')
            ->select(
                'services.id',
                'services.name',
                'services.description',
                'services.price',
                'services.duration_minutes',
                'services.image_path',
                'service_categories.name as category_name'
            )
            ->orderBy('service_categories.sort_order')
            ->orderBy('services.name')
            ->limit(6)
            ->get();

        $barbers = DB::table('barbers')
            ->join('users', 'barbers.user_id', '=', 'users.id')
            ->where('barbers.is_active', true)
            ->whereNull('barbers.deleted_at')
            ->select(
                'barbers.id',
                'users.name',
                'barbers.bio',
                'barbers.photo_path',
                'barbers.specialties',
                'barbers.experience_years',
                'barbers.instagram_url'
            )
            ->orderBy('users.name')
            ->get();

        $portfolio = DB::table('portfolio_images')
            ->join('portfolio_categories', 'portfolio_images.category_id', '=', 'portfolio_categories.id')
            ->join('barbers', 'portfolio_images.barber_id', '=', 'barbers.id')
            ->join('users', 'barbers.user_id', '=', 'users.id')
            ->select(
                'portfolio_images.id',
                'portfolio_images.image_path',
                'portfolio_images.description',
                'portfolio_images.is_featured',
                'portfolio_categories.name as category_name',
                'users.name as barber_name'
            )
            ->orderByDesc('portfolio_images.is_featured')
            ->orderByDesc('portfolio_images.published_at')
            ->limit(6)
            ->get();

        return response()->json([
            'settings' => $settings,
            'hours' => $hours,
            'services' => $services,
            'barbers' => $barbers,
            'portfolio' => $portfolio,
        ]);
    }
}
