<?php
require __DIR__ . '/_bootstrap.php';

json_response([
    'status' => 'ok',
    'service' => 'simupro-php-api',
    'timestamp' => date('c'),
]);
