<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    public function slots(Request $request): JsonResponse
    {
        $data = $request->validate([
            'barber_id' => ['required', 'exists:barbers,id'],
            'service_id' => ['required', 'exists:services,id'],
            'date' => ['required', 'date', 'after_or_equal:today'],
        ]);

        $date = Carbon::parse($data['date']);
        $dayOfWeek = $date->dayOfWeek; // 0 = Domingo ... 6 = Sábado

        $businessHour = DB::table('business_hours')
            ->where('day_of_week', $dayOfWeek)
            ->first();

        if (! $businessHour || ! $businessHour->is_open || ! $businessHour->open_time || ! $businessHour->close_time) {
            return response()->json(['slots' => [], 'message' => 'A barbearia está fechada nesta data.']);
        }

        $service = DB::table('services')->where('id', $data['service_id'])->first();
        $duration = (int) ($service->duration_minutes ?? 30);

        $slotInterval = (int) (DB::table('business_settings')
            ->where('key', 'slot_interval_minutes')
            ->value('value') ?? 30);

        if ($slotInterval < 5) {
            $slotInterval = 30;
        }

        $existingAppointments = DB::table('appointments')
            ->where('barber_id', $data['barber_id'])
            ->where('appointment_date', $data['date'])
            ->whereNull('deleted_at')
            ->whereNotIn('status', ['cancelled'])
            ->get(['start_time', 'end_time']);

        $open = Carbon::parse($data['date'] . ' ' . $businessHour->open_time);
        $close = Carbon::parse($data['date'] . ' ' . $businessHour->close_time);
        $now = Carbon::now();

        $slots = [];
        $cursor = $open->copy();

        while ($cursor->copy()->addMinutes($duration)->lte($close)) {
            $slotStart = $cursor->copy();
            $slotEnd = $cursor->copy()->addMinutes($duration);

            // Ignora horários que já passaram hoje
            if ($date->isToday() && $slotStart->lte($now)) {
                $cursor->addMinutes($slotInterval);
                continue;
            }

            $hasConflict = false;
            foreach ($existingAppointments as $appt) {
                $apptStart = Carbon::parse($data['date'] . ' ' . $appt->start_time);
                $apptEnd = Carbon::parse($data['date'] . ' ' . $appt->end_time);

                if ($slotStart->lt($apptEnd) && $slotEnd->gt($apptStart)) {
                    $hasConflict = true;
                    break;
                }
            }

            if (! $hasConflict) {
                $slots[] = $slotStart->format('H:i');
            }

            $cursor->addMinutes($slotInterval);
        }

        return response()->json(['slots' => $slots]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'barber_id' => ['required', 'exists:barbers,id'],
            'service_id' => ['required', 'exists:services,id'],
            'appointment_date' => ['required', 'date', 'after_or_equal:today'],
            'start_time' => ['required', 'date_format:H:i'],
            'client_name' => ['required', 'string', 'max:150'],
            'client_phone' => ['required', 'string', 'max:20'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $service = DB::table('services')->where('id', $data['service_id'])->first();
        $barber = DB::table('barbers')
            ->join('users', 'barbers.user_id', '=', 'users.id')
            ->where('barbers.id', $data['barber_id'])
            ->select('barbers.id', 'users.name')
            ->first();

        $duration = (int) ($service->duration_minutes ?? 30);
        $startTime = Carbon::createFromFormat('H:i', $data['start_time']);
        $endTime = $startTime->copy()->addMinutes($duration);

        // Verifica conflito antes de salvar
        $conflict = DB::table('appointments')
            ->where('barber_id', $data['barber_id'])
            ->where('appointment_date', $data['appointment_date'])
            ->whereNull('deleted_at')
            ->whereNotIn('status', ['cancelled'])
            ->where(function ($query) use ($startTime, $endTime) {
                $query->where('start_time', '<', $endTime->format('H:i:s'))
                    ->where('end_time', '>', $startTime->format('H:i:s'));
            })
            ->exists();

        if ($conflict) {
            return response()->json([
                'message' => 'Este horário acabou de ser reservado. Escolha outro horário.',
            ], 422);
        }

        // Normaliza o telefone para evitar clientes duplicados por causa de máscara
        $phone = preg_replace('/\D/', '', $data['client_phone']) ?: trim($data['client_phone']);

        // Salva cliente, agendamento e serviço vinculado em uma única transação
        $booking = DB::transaction(function () use ($data, $phone, $service, $duration, $startTime, $endTime) {
            $now = now();

            $existingClient = DB::table('clients')
                ->where('phone', $phone)
                ->whereNull('deleted_at')
                ->first();

            if ($existingClient) {
                $clientId = $existingClient->id;

                DB::table('clients')
                    ->where('id', $clientId)
                    ->update([
                        'name' => $data['client_name'],
                        'updated_at' => $now,
                    ]);
            } else {
                $clientId = DB::table('clients')->insertGetId([
                    'name' => $data['client_name'],
                    'phone' => $phone,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            // Gera um código único para o agendamento (ex: DM-A9F2C1)
            do {
                $code = 'DM-' . strtoupper(Str::random(6));
            } while (DB::table('appointments')->where('code', $code)->exists());

            $appointmentId = DB::table('appointments')->insertGetId([
                'code' => $code,
                'client_id' => $clientId,
                'barber_id' => $data['barber_id'],
                'appointment_date' => $data['appointment_date'],
                'start_time' => $startTime->format('H:i:s'),
                'end_time' => $endTime->format('H:i:s'),
                'total_price' => $service->price,
                'status' => 'pending',
                'notes' => $data['notes'] ?? null,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            DB::table('appointment_services')->insert([
                'appointment_id' => $appointmentId,
                'service_id' => $service->id,
                'price_snapshot' => $service->price,
                'duration_snapshot' => $duration,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            return [
                'id' => $appointmentId,
                'code' => $code,
            ];
        });

        // Monta o link do WhatsApp com os dados do agendamento e configurações atuais
        $settings = DB::table('business_settings')
            ->whereIn('key', ['whatsapp', 'business_name'])
            ->pluck('value', 'key');

        $businessName = $settings['business_name'] ?? 'BARBEARIA-DM';
        $whatsappNumber = preg_replace('/\D/', '', (string) ($settings['whatsapp'] ?? ''));

        $formattedDate = Carbon::parse($data['appointment_date'])->format('d/m/Y');
        $formattedPrice = number_format((float) $service->price, 2, ',', '.');
        $barberName = $barber->name ?? 'Barbeiro';

        $text = "Olá! Acabei de agendar na *{$businessName}*:\n"
            . "• *Código:* {$booking['code']}\n"
            . "• *Cliente:* {$data['client_name']}\n"
            . "• *Serviço:* {$service->name} (R$ {$formattedPrice})\n"
            . "• *Barbeiro:* {$barberName}\n"
            . "• *Data:* {$formattedDate} às {$data['start_time']}";

        $whatsappUrl = $whatsappNumber
            ? 'https://wa.me/' . $whatsappNumber . '?text=' . urlencode($text)
            : null;

        return response()->json([
            'message' => 'Agendamento realizado com sucesso!',
            'appointment_id' => $booking['id'],
            'code' => $booking['code'],
            'whatsapp_url' => $whatsappUrl,
        ], 201);
    }
}