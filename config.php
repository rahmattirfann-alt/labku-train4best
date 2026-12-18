<?php
declare(strict_types=1);

// Konfigurasi database dibaca dari environment variable server.
// Untuk XAMPP lokal, nilai bawaan di bawah biasanya langsung bisa dipakai.
// Jangan menulis password hosting asli ke repository publik; atur lewat
// environment variable DB_HOST, DB_NAME, DB_USER, dan DB_PASS di hosting.

return [
    'host' => getenv('DB_HOST') ?: '127.0.0.1',
    'port' => getenv('DB_PORT') ?: '3306',
    'name' => getenv('DB_NAME') ?: 'labku',
    'user' => getenv('DB_USER') ?: 'root',
    'pass' => getenv('DB_PASS') ?: '',
];
