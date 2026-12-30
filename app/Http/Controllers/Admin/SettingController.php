<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SettingController extends Controller
{
    private const SETTING_GROUPS = [
        'business_name' => 'general',
        'tagline' => 'general',
        'about_text' => 'general',
        'address' => 'contact',
        'phone' => 'contact',
        'whatsapp' => 'contact',
        'instagram' => 'contact',
        'slot_interval_minutes' => 'booking',
        'cancellation_min_hours' => 'booking',
    ];

    public function index(): JsonResponse
    {
        $rows = DB::table('business_settings')
            ->get(['key', 'value', 'group']);

        $settings = [];
        foreach ($rows as $row) {
            $settings[$row->key] = $row->value ?? '';
        }

        return response()->json([
            'settings' => $settings,
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'business_name' => ['required', 'string', 'max:100'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'about_text' => ['nullable', 'string', 'max:1000'],
            'address' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'whatsapp' => ['nullable', 'string', 'max:30'],
            'instagram' => ['nullable', 'url', 'max:255'],
            'slot_interval_minutes' => ['required', 'integer', 'min:5', 'max:120'],
            'cancellation_min_hours' => ['required', 'integer', 'min:0', 'max:168'],
        ]);

        // Mantém apenas dígitos no WhatsApp para o link wa.me funcionar corretamente
        $whatsappDigits = preg_replace('/\D/', '', (string) ($data['whatsapp'] ?? ''));
        $data['whatsapp'] = $whatsappDigits !== '' ? $whatsappDigits : null;

        $now = now();
        $rows = [];

        foreach (self::SETTING_GROUPS as $key => $group) {
            $value = $data[$key] ?? null;

            $rows[] = [
                'key' => $key,
                'value' => $value !== null ? (string) $value : null,
                'group' => $group,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        DB::transaction(function () use ($rows) {
            DB::table('business_settings')->upsert(
                $rows,
                ['key'],
                ['value', 'group', 'updated_at']
            );
        });

        $settings = DB::table('business_settings')
            ->pluck('value', 'key')
            ->map(fn ($value) => $value ?? '')
            ->toArray();

        return response()->json([
            'message' => 'Configurações atualizadas com sucesso!',
            'settings' => $settings,
        ]);
    }
}
