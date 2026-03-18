<?php
require dirname(__DIR__) . '/_bootstrap.php';
require dirname(__DIR__, 2) . '/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    json_response(['error' => 'Method not allowed'], 405);
}

try {
    $pdo = get_pdo();
    $sql = 'SELECT id, client_name, rut, address, contract_years, auto_generation, gwh_offered, total_amount, status, is_draft, version, previous_version_id, updated_by, created_at, updated_at FROM proposals ORDER BY created_at DESC';
    $rows = $pdo->query($sql)->fetchAll();

    json_response([
        'items' => $rows,
        'count' => count($rows),
    ]);
} catch (Throwable $e) {
    json_response(['error' => 'Error interno', 'detail' => $e->getMessage()], 500);
}
