<?php
require dirname(__DIR__) . '/_bootstrap.php';
require dirname(__DIR__, 2) . '/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_response(['error' => 'Method not allowed'], 405);
}

$body = read_json_body();
$id = (int)($body['id'] ?? 0);
$clientName = trim((string)($body['client_name'] ?? ''));
$rut = trim((string)($body['rut'] ?? ''));
$address = trim((string)($body['address'] ?? ''));
$contractYears = max(1, (int)($body['contract_years'] ?? 1));
$autoGeneration = !empty($body['auto_generation']) ? 1 : 0;
$gwhOffered = (float)($body['gwh_offered'] ?? 0);
$totalAmount = (float)($body['total_amount'] ?? 0);
$editedBy = trim((string)($body['edited_by'] ?? ''));

if ($id <= 0 || $clientName === '' || $rut === '') {
    json_response(['error' => 'id, client_name y rut son requeridos'], 422);
}

try {
    $pdo = get_pdo();

    $updateStmt = $pdo->prepare(
        'UPDATE proposals
         SET client_name = :client_name,
             rut = :rut,
             address = :address,
             contract_years = :contract_years,
             auto_generation = :auto_generation,
             gwh_offered = :gwh_offered,
             total_amount = :total_amount,
             updated_by = :updated_by
         WHERE id = :id'
    );

    $updateStmt->execute([
        'id' => $id,
        'client_name' => $clientName,
        'rut' => $rut,
        'address' => $address,
        'contract_years' => $contractYears,
        'auto_generation' => $autoGeneration,
        'gwh_offered' => $gwhOffered,
        'total_amount' => $totalAmount,
        'updated_by' => $editedBy !== '' ? $editedBy : null,
    ]);

    write_audit_log(
        $pdo,
        $id,
        'proposal_updated',
        $editedBy !== '' ? $editedBy : null,
        'Se actualizaron datos de la propuesta'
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
