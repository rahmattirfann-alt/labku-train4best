<?php
declare(strict_types=1);

// Konfigurasi database dibaca dari environment variable server.
// Untuk XAMPP lokal, nilai bawaan di bawah biasanya langsung bisa dipakai.
// Di hosting, salin config.local.example.php menjadi config.local.php lalu
// isi kredensial database hosting di file itu. config.local.php tidak ikut
// repository/ZIP pembaruan, jadi password tidak tertimpa saat update folder.
// Jangan menulis password hosting asli ke repository publik.

$config = [
    'host' => getenv('DB_HOST') ?: '127.0.0.1',
    'port' => getenv('DB_PORT') ?: '3306',
    'name' => getenv('DB_NAME') ?: 'labku',
    'user' => getenv('DB_USER') ?: 'root',
    'pass' => getenv('DB_PASS') ?: '',
];

$localConfigFile = __DIR__ . '/config.local.php';
if (is_file($localConfigFile)) {
    $localConfig = require $localConfigFile;
    if (is_array($localConfig)) {
        $config = array_merge($config, $localConfig);
    }
}

return $config;
