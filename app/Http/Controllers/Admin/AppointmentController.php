<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AppointmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = DB::table('appointments')
            ->join('clients', 'appointments.client_id', '=', 'clients.id')
            ->join('barbers', 'appointments.barber_id', '=', 'barbers.id')
            ->join('users', 'barbers.user_id', '=', 'users.id')
            ->whereNull('appointments.deleted_at')
            ->select(
                'appointments.id',
                'appointments.code',
                'appointments.appointment_date',
                'appointments.start_time',
                'appointments.end_time',
                'appointments.total_price',
                'appointments.status',
                'appointments.notes',
                'appointments.cancellation_reason',
                'appointments.created_at',
                'clients.id as client_id',
                'clients.name as client_name',
                'clients.phone as client_phone',
                'barbers.id as barber_id',
                'users.name as barber_name'
            );

        if ($request->filled('date')) {
            $query->where('appointments.appointment_date', $request->string('date')->toString());
        }

        if ($request->filled('status') && $request->string('status')->toString() !== 'all') {
            $query->where('appointments.status', $request->string('status')->toString());
        }

        if ($request->filled('barber_id')) {
            $query->where('appointments.barber_id', (int) $request->input('barber_id'));
        }

        if ($request->filled('search')) {
            $search = '%' . trim($request->string('search')->toString()) . '%';
            $query->where(function ($q) use ($search) {
                $q->where('clients.name', 'like', $search)
                    ->orWhere('clients.phone', 'like', $search)
                    ->orWhere('appointments.code', 'like', $search);
            });
        }

        $appointments = $query
            ->orderBy('appointments.appointment_date', 'desc')
            ->orderBy('appointments.start_time', 'asc')
            ->get();

        $appointmentIds = $appointments->pluck('id');

        // Busca os serviços de todos os agendamentos em 1 única consulta (evita problema N+1)
        $servicesByAppointment = $appointmentIds->isNotEmpty()
            ? DB::table('appointment_services')
                ->join('services', 'appointment_services.service_id', '=', 'services.id')
                ->whereIn('appointment_services.appointment_id', $appointmentIds)
                ->select(
                    'appointment_services.appointment_id',
                    'services.id as service_id',
                    'services.name',
                    'appointment_services.price_snapshot',
                    'appointment_services.duration_snapshot'
                )
                ->get()
                ->groupBy('appointment_id')
            : collect();

        $items = $appointments->map(function ($item) use ($servicesByAppointment) {
            $services = $servicesByAppointment->get($item->id, collect())->values();

            $digits = preg_replace('/\D/', '', (string) $item->client_phone);
            if ($digits && strlen($digits) <= 11 && ! str_starts_with($digits, '55')) {
                $digits = '55' . $digits;
            }

            return [
                'id' => $item->id,
                'code' => $item->code,
                'appointment_date' => $item->appointment_date,
                'start_time' => substr((string) $item->start_time, 0, 5),
                'end_time' => substr((string) $item->end_time, 0, 5),
                'total_price' => (float) $item->total_price,
                'status' => $item->status,
                'notes' => $item->notes,
                'cancellation_reason' => $item->cancellation_reason,
                'client_id' => $item->client_id,
                'client_name' => $item->client_name,
                'client_phone' => $item->client_phone,
                'client_whatsapp_url' => $digits ? 'https://wa.me/' . $digits : null,
                'barber_id' => $item->barber_id,
                'barber_name' => $item->barber_name,
                'services' => $services,
            ];
        });

        return response()->json([
            'appointments' => $items,
        ]);
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:pending,confirmed,completed,cancelled,no_show'],
            'cancellation_reason' => ['nullable', 'string', 'max:500'],
        ]);

        $appointment = DB::table('appointments')
            ->where('id', $id)
            ->whereNull('deleted_at')
            ->first();

        if (! $appointment) {
            return response()->json(['message' => 'Agendamento não encontrado.'], 404);
        }

        DB::table('appointments')
            ->where('id', $id)
            ->update([
                'status' => $data['status'],
                'cancellation_reason' => $data['status'] === 'cancelled'
                    ? ($data['cancellation_reason'] ?? null)
                    : null,
                'updated_at' => now(),
            ]);

        return response()->json([
            'message' => 'Status do agendamento atualizado com sucesso.',
            'status' => $data['status'],
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $affected = DB::table('appointments')
            ->where('id', $id)
            ->whereNull('deleted_at')
            ->update([
                'deleted_at' => now(),
                'updated_at' => now(),
            ]);

        if (! $affected) {
            return response()->json(['message' => 'Agendamento não encontrado.'], 404);
        }

        return response()->json([
            'message' => 'Agendamento removido com sucesso.',
        ]);
    }
}
