<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        DB::table('roles')->insertOrIgnore([
            ['id' => 1, 'name' => 'admin', 'label' => 'Administrador', 'created_at' => $now, 'updated_at' => $now],
            ['id' => 2, 'name' => 'barber', 'label' => 'Barbeiro', 'created_at' => $now, 'updated_at' => $now],
            ['id' => 3, 'name' => 'client', 'label' => 'Cliente', 'created_at' => $now, 'updated_at' => $now],
        ]);

        DB::table('users')->insertOrIgnore([
            'role_id' => 1,
            'name' => 'Administrador DM',
            'email' => 'admin@barbeariadm.com',
            'phone' => '99999999999',
            'password' => Hash::make('Admin@123'),
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $hours = [
            ['day_of_week' => 0, 'open_time' => null, 'close_time' => null, 'is_open' => false],
            ['day_of_week' => 1, 'open_time' => '09:00:00', 'close_time' => '20:00:00', 'is_open' => true],
            ['day_of_week' => 2, 'open_time' => '09:00:00', 'close_time' => '20:00:00', 'is_open' => true],
            ['day_of_week' => 3, 'open_time' => '09:00:00', 'close_time' => '20:00:00', 'is_open' => true],
            ['day_of_week' => 4, 'open_time' => '09:00:00', 'close_time' => '20:00:00', 'is_open' => true],
            ['day_of_week' => 5, 'open_time' => '09:00:00', 'close_time' => '20:00:00', 'is_open' => true],
            ['day_of_week' => 6, 'open_time' => '09:00:00', 'close_time' => '18:00:00', 'is_open' => true],
        ];
        foreach ($hours as $hour) {
            DB::table('business_hours')->insertOrIgnore(array_merge($hour, [
                'created_at' => $now,
                'updated_at' => $now,
            ]));
        }

        $serviceCategories = [
            ['name' => 'Cabelo', 'slug' => 'cabelo', 'sort_order' => 1],
            ['name' => 'Barba', 'slug' => 'barba', 'sort_order' => 2],
            ['name' => 'Combos', 'slug' => 'combos', 'sort_order' => 3],
            ['name' => 'Acabamentos & Estética', 'slug' => 'acabamentos-estetica', 'sort_order' => 4],
        ];
        foreach ($serviceCategories as $cat) {
            DB::table('service_categories')->insertOrIgnore(array_merge($cat, [
                'created_at' => $now,
                'updated_at' => $now,
            ]));
        }

        $portfolioCategories = [
            ['name' => 'Degradê', 'slug' => 'degrade'],
            ['name' => 'Corte Social', 'slug' => 'corte-social'],
            ['name' => 'Corte Clássico', 'slug' => 'corte-classico'],
            ['name' => 'Barba', 'slug' => 'barba'],
            ['name' => 'Corte Infantil', 'slug' => 'corte-infantil'],
            ['name' => 'Transformações', 'slug' => 'transformacoes'],
        ];
        foreach ($portfolioCategories as $cat) {
            DB::table('portfolio_categories')->insertOrIgnore(array_merge($cat, [
                'created_at' => $now,
                'updated_at' => $now,
            ]));
        }

        $settings = [
            ['key' => 'business_name', 'value' => 'BARBEARIA-DM', 'group' => 'general'],
            ['key' => 'tagline', 'value' => 'Seu estilo começa aqui.', 'group' => 'general'],
            ['key' => 'about_text', 'value' => 'Tradição, precisão e atendimento premium em cada detalhe.', 'group' => 'general'],
            ['key' => 'address', 'value' => 'Av. Principal, 100 - Centro', 'group' => 'contact'],
            ['key' => 'phone', 'value' => '(99) 99999-9999', 'group' => 'contact'],
            ['key' => 'whatsapp', 'value' => '5599999999999', 'group' => 'contact'],
            ['key' => 'instagram', 'value' => 'https://www.instagram.com/barbearia._.dm/', 'group' => 'contact'],
            ['key' => 'slot_interval_minutes', 'value' => '15', 'group' => 'booking'],
            ['key' => 'cancellation_min_hours', 'value' => '2', 'group' => 'booking'],
        ];
        foreach ($settings as $setting) {
            DB::table('business_settings')->insertOrIgnore(array_merge($setting, [
                'created_at' => $now,
                'updated_at' => $now,
            ]));
        }
    }
}