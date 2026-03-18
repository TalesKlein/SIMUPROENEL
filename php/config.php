<?php

if (!function_exists('env_value')) {
    function env_value(string $key, mixed $default): mixed
    {
        $value = getenv($key);
        return $value === false ? $default : $value;
    }
}

return [
    'db' => [
        'driver' => env_value('DB_DRIVER', 'mysql'),
        'host' => env_value('DB_HOST', '127.0.0.1'),
        'port' => (int) env_value('DB_PORT', 3306),
        'database' => env_value('DB_NAME', 'simupro_php'),
        'username' => env_value('DB_USER', 'root'),
        'password' => env_value('DB_PASSWORD', ''),
        'charset' => env_value('DB_CHARSET', 'utf8mb4'),
        'schema' => env_value('DB_SCHEMA', 'public'),
    ],
    'cors' => [
        'allowed_origins' => [
            'http://localhost',
            'http://127.0.0.1',
            'http://localhost:5173',
            'https://talesland.org',
            'http://talesland.org',
            'https://simulador.energprojects.com',
            'http://simulador.energprojects.com',
        ],
    ],
];
