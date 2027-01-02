<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ScheduleBlockController extends Controller
{
    public function index(): JsonResponse
    {
        $holidays = DB::table('holidays')
            ->orderBy('date')
            ->get(['id', 'date', 'name', 'is_closed'])
            ->map(function ($item) {
                $item->is_closed = (bool) $item->is_closed;
                return $item;
            });

        $blockedTimes = DB::table('barber_blocked_times')
            ->join('barbers', 'barber_blocked_times.barber_id', '=', 'barbers.id')
            ->join('users', 'barbers.user_id', '=', 'users.id')
            ->select(
                'barber_blocked_times.id',
                'barber_blocked_times.barber_id',
                'barber_blocked_times.start_datetime',
                'barber_blocked_times.end_datetime',
                'barber_blocked_times.reason',
                'users.name as barber_name'
            )
            ->orderBy('barber_blocked_times.start_datetime')
            ->get();

        return response()->json([
            'holidays' => $holidays,
            'blocked_times' => $blockedTimes,
        ]);
    }

    public function storeHoliday(Request $request): JsonResponse
    {
        $data = $request->validate(
            [
                'date' => ['required', 'date', 'unique:holidays,date'],
                'name' => ['required', 'string', 'max:150'],
                'is_closed' => ['nullable', 'boolean'],
            ],
            [
                'date.unique' => 'Já existe um feriado ou fechamento cadastrado nesta data.',
            ]
        );

        $now = now();

        $id = DB::table('holidays')->insertGetId([
            'date' => $data['date'],
            'name' => $data['name'],
            'is_closed' => array_key_exists('is_closed', $data) ? (bool) $data['is_closed'] : true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        return response()->json([
            'message' => 'Feriado / fechamento cadastrado com sucesso!',
            'id' => $id,
        ], 201);
    }

    public function destroyHoliday(int $id): JsonResponse
    {
        $exists = DB::table('holidays')->where('id', $id)->exists();

        if (! $exists) {
            return response()->json(['message' => 'Feriado não encontrado.'], 404);
        }

        DB::table('holidays')->where('id', $id)->delete();

        return response()->json(['message' => 'Feriado removido com sucesso.']);
    }

    public function storeBlockedTime(Request $request): JsonResponse
    {
        $allDay = filter_var($request->input('all_day', false), FILTER_VALIDATE_BOOLEAN);

        $data = $request->validate(
            [
                'barber_id' => ['required', 'exists:barbers,id'],
                'date' => ['required', 'date'],
                'all_day' => ['nullable', 'boolean'],
                'start_time' => [$allDay ? 'nullable' : 'required', 'date_format:H:i'],
                'end_time' => [$allDay ? 'nullable' : 'required', 'date_format:H:i', 'after:start_time'],
                'reason' => ['nullable', 'string', 'max:255'],
            ],
            [
                'end_time.after' => 'O horário final deve ser maior que o horário inicial.',
            ]
        );

        $startDatetime = $allDay
            ? $data['date'] . ' 00:00:00'
            : $data['date'] . ' ' . $data['start_time'] . ':00';

        $endDatetime = $allDay
            ? $data['date'] . ' 23:59:59'
            : $data['date'] . ' ' . $data['end_time'] . ':00';

        $now = now();

        $id = DB::table('barber_blocked_times')->insertGetId([
            'barber_id' => $data['barber_id'],
            'start_datetime' => $startDatetime,
            'end_datetime' => $endDatetime,
            'reason' => $data['reason'] ?? null,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        return response()->json([
            'message' => 'Bloqueio do barbeiro cadastrado com sucesso!',
            'id' => $id,
        ], 201);
    }

    public function destroyBlockedTime(int $id): JsonResponse
    {
        $exists = DB::table('barber_blocked_times')->where('id', $id)->exists();

        if (! $exists) {
            return response()->json(['message' => 'Bloqueio não encontrado.'], 404);
        }

        DB::table('barber_blocked_times')->where('id', $id)->delete();

        return response()->json(['message' => 'Bloqueio removido com sucesso.']);
    }
}
