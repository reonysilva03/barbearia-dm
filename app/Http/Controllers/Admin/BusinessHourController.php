<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BusinessHourController extends Controller
{
    public function index(): JsonResponse
    {
        $hours = DB::table('business_hours')
            ->orderBy('day_of_week')
            ->get();

        return response()->json(['hours' => $hours]);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'hours' => ['required', 'array'],
            'hours.*.day_of_week' => ['required', 'integer', 'between:0,6'],
            'hours.*.is_open' => ['required', 'boolean'],
            'hours.*.open_time' => ['nullable', 'string'],
            'hours.*.close_time' => ['nullable', 'string'],
        ]);

        foreach ($data['hours'] as $hour) {
            DB::table('business_hours')
                ->where('day_of_week', $hour['day_of_week'])
                ->update([
                    'is_open' => $hour['is_open'],
                    'open_time' => $hour['is_open'] ? $hour['open_time'] : null,
                    'close_time' => $hour['is_open'] ? $hour['close_time'] : null,
                    'updated_at' => now(),
                ]);
        }

        return response()->json(['message' => 'Horários atualizados com sucesso.']);
    }
}