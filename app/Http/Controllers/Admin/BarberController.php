<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class BarberController extends Controller
{
    public function index(): JsonResponse
    {
        $barbers = DB::table('barbers')
            ->join('users', 'barbers.user_id', '=', 'users.id')
            ->whereNull('barbers.deleted_at')
            ->select(
                'barbers.id',
                'barbers.user_id',
                'users.name',
                'users.email',
                'users.phone',
                'barbers.specialties',
                'barbers.bio',
                'barbers.experience_years',
                'barbers.is_active'
            )
            ->orderBy('users.name')
            ->get();

        return response()->json(['barbers' => $barbers]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:20'],
            'password' => ['required', 'string', 'min:6'],
            'specialties' => ['nullable', 'string', 'max:255'],
            'bio' => ['nullable', 'string'],
            'experience_years' => ['nullable', 'integer', 'min:0', 'max:60'],
        ]);

        $barberRole = Role::where('name', 'barber')->firstOrFail();

        DB::transaction(function () use ($data, $barberRole) {
            $user = User::create([
                'role_id' => $barberRole->id,
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'password' => Hash::make($data['password']),
                'is_active' => true,
            ]);

            DB::table('barbers')->insert([
                'user_id' => $user->id,
                'specialties' => $data['specialties'] ?? null,
                'bio' => $data['bio'] ?? null,
                'experience_years' => $data['experience_years'] ?? 0,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        return response()->json(['message' => 'Barbeiro cadastrado com sucesso.'], 201);
    }

    public function destroy(int $id): JsonResponse
    {
        DB::table('barbers')
            ->where('id', $id)
            ->update(['deleted_at' => now(), 'updated_at' => now()]);

        return response()->json(['message' => 'Barbeiro removido com sucesso.']);
    }
}