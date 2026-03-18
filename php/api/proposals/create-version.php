<?php
require dirname(__DIR__) . '/_bootstrap.php';
require dirname(__DIR__, 2) . '/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_response(['error' => 'Method not allowed'], 405);
}

$body = read_json_body();
$sourceId = (int)($body['source_id'] ?? 0);
$editedBy = trim((string)($body['edited_by'] ?? ''));

if ($sourceId <= 0) {
    json_response(['error' => 'source_id es requerido'], 422);
}

try {
    $pdo = get_pdo();

    $sourceStmt = $pdo->prepare('SELECT id, client_name, rut, address, contract_years, auto_generation, gwh_offered, total_amount, status, version FROM proposals WHERE id = :id');
    $sourceStmt->execute(['id' => $sourceId]);
    $source = $sourceStmt->fetch();

    if (!$source) {
        json_response(['error' => 'Propuesta origen no encontrada'], 404);
    }

    $newVersion = ((int)$source['version']) + 1;

    $insertStmt = $pdo->prepare(
           'INSERT INTO proposals (client_name, rut, address, contract_years, auto_generation, gwh_offered, total_amount, status, is_draft, version, previous_version_id)
            VALUES (:client_name, :rut, :address, :contract_years, :auto_generation, :gwh_offered, :total_amount, :status, 0, :version, :previous_version_id)'
    );

    $insertStmt->execute([
        'client_name' => $source['client_name'],
        'rut' => $source['rut'],
        'address' => $source['address'],
        'contract_years' => (int)$source['contract_years'],
        'auto_generation' => (int)$source['auto_generation'],
        'gwh_offered' => (float)$source['gwh_offered'],
        'total_amount' => $source['total_amount'],
        'status' => 'internal-review',
        'version' => $newVersion,
        'previous_version_id' => $sourceId,
    ]);

    $id = get_last_insert_id($pdo, 'proposals');
    write_audit_log(
        $pdo,
        $id,
        'version_created',
        $editedBy !== '' ? $editedBy : null,
        sprintf('Se creo la version %d desde propuesta #%d', $newVersion, $sourceId)
    );

    $resultStmt = $pdo->prepare('SELECT id, client_name, rut, address, contract_years, auto_generation, gwh_offered, total_amount, status, is_draft, version, previous_version_id, updated_by, created_at, updated_at FROM proposals WHERE id = :id');
    $resultStmt->execute(['id' => $id]);
    $item = $resultStmt->fetch();

    json_response(['item' => $item], 201);
} catch (Throwable $e) {
    json_response(['error' => 'Error interno', 'detail' => $e->getMessage()], 500);
}
