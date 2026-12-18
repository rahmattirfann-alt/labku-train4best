<?php
declare(strict_types=1);

// Salin file ini menjadi config.local.php di hosting, lalu ganti nilainya
// dengan database yang dibuat di CyberPanel. Jangan unggah config.local.php
// ke GitHub dan jangan kirim password database lewat chat.

return [
    'host' => 'localhost',
    'port' => '3306',
    'name' => 'NAMA_DATABASE_DARI_CYBERPANEL',
    'user' => 'USERNAME_DATABASE_DARI_CYBERPANEL',
    'pass' => 'PASSWORD_DATABASE_DARI_CYBERPANEL',
];
