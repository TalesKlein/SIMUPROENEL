<?php
require dirname(__DIR__) . '/_bootstrap.php';
require dirname(__DIR__, 2) . '/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_response(['error' => 'Method not allowed'], 405);
}

$body = read_json_body();
$id = (int)($body['id'] ?? 0);
$status = trim((string)($body['status'] ?? ''));
$editedBy = trim((string)($body['edited_by'] ?? ''));

$allowedStatuses = ['internal-review', 'sent-to-client', 'accepted', 'lost', 'won'];
if ($id <= 0 || !in_array($status, $allowedStatuses, true)) {
    json_response(['error' => 'id o status invalido'], 422);
}

try {
    $pdo = get_pdo();
    $stmt = $pdo->prepare('UPDATE proposals SET status = :status, is_draft = 0, updated_by = :updated_by WHERE id = :id');
    $stmt->execute([
        'status' => $status,
        'updated_by' => $editedBy !== '' ? $editedBy : null,
        'id' => $id,
    ]);

    write_audit_log(
        $pdo,
        $id,
        'status_changed',
        $editedBy !== '' ? $editedBy : null,
        sprintf('Cambio de estado a %s', $status)
    );

    $resultStmt = $pdo->prepare('SELECT id, client_name, rut, address, contract_years, auto_generation, gwh_offered, total_amount, status, is_draft, version, previous_version_id, updated_by, created_at, updated_at FROM proposals WHERE id = :id');
    $resultStmt->execute(['id' => $id]);
    $item = $resultStmt->fetch();

    if (!$item) {
        json_response(['error' => 'Propuesta no encontrada'], 404);
    }

    json_response([
        'item' => $item,
    ]);
} catch (Throwable $e) {
    json_response(['error' => 'Error interno', 'detail' => $e->getMessage()], 500);
}
