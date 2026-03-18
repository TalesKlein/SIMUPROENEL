<?php
require dirname(__DIR__) . '/_bootstrap.php';
require dirname(__DIR__, 2) . '/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_response(['error' => 'Method not allowed'], 405);
}

$body = read_json_body();
$clientName = trim((string)($body['client_name'] ?? ''));
$rut = trim((string)($body['rut'] ?? ''));
$address = trim((string)($body['address'] ?? ''));
$contractYears = max(1, (int)($body['contract_years'] ?? 1));
$autoGeneration = !empty($body['auto_generation']) ? 1 : 0;
$gwhOffered = (float)($body['gwh_offered'] ?? 0);
$totalAmount = (float)($body['total_amount'] ?? 0);
$status = trim((string)($body['status'] ?? 'internal-review'));
$isDraft = !empty($body['is_draft']) ? 1 : 0;
$editedBy = trim((string)($body['edited_by'] ?? ''));

if ($clientName === '' || $rut === '') {
    json_response(['error' => 'client_name y rut son requeridos'], 422);
}

$allowedStatuses = ['internal-review', 'sent-to-client', 'accepted', 'lost', 'won'];
if (!in_array($status, $allowedStatuses, true)) {
    $status = 'internal-review';
}

try {
    $pdo = get_pdo();
    $stmt = $pdo->prepare(
        'INSERT INTO proposals (client_name, rut, address, contract_years, auto_generation, gwh_offered, total_amount, status, is_draft, version, previous_version_id) VALUES (:client_name, :rut, :address, :contract_years, :auto_generation, :gwh_offered, :total_amount, :status, :is_draft, 1, NULL)'
    );
    $stmt->execute([
        'client_name' => $clientName,
        'rut' => $rut,
        'address' => $address,
        'contract_years' => $contractYears,
        'auto_generation' => $autoGeneration,
        'gwh_offered' => $gwhOffered,
        'total_amount' => $totalAmount,
        'status' => $status,
        'is_draft' => $isDraft,
    ]);

    $id = get_last_insert_id($pdo, 'proposals');
    write_audit_log(
        $pdo,
        $id,
        $isDraft === 1 ? 'draft_saved' : 'proposal_created',
        $editedBy !== '' ? $editedBy : null,
        $isDraft === 1 ? 'Se guardo un borrador de propuesta' : 'Se creo una nueva propuesta'
    );

    $result = $pdo->query('SELECT id, client_name, rut, address, contract_years, auto_generation, gwh_offered, total_amount, status, is_draft, version, previous_version_id, updated_by, created_at, updated_at FROM proposals WHERE id = ' . $id)->fetch();

    json_response([
        'item' => $result,
    ], 201);
} catch (Throwable $e) {
    json_response(['error' => 'Error interno', 'detail' => $e->getMessage()], 500);
}
