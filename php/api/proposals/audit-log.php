<?php
require dirname(__DIR__) . '/_bootstrap.php';
require dirname(__DIR__, 2) . '/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    json_response(['error' => 'Method not allowed'], 405);
}

$proposalId = (int)($_GET['proposal_id'] ?? 0);
if ($proposalId <= 0) {
    json_response(['error' => 'proposal_id es requerido'], 422);
}

try {
    $pdo = get_pdo();

    $relatedIds = [$proposalId];

    $currentId = $proposalId;
    for ($i = 0; $i < 20; $i++) {
        $stmt = $pdo->prepare('SELECT previous_version_id FROM proposals WHERE id = :id');
        $stmt->execute(['id' => $currentId]);
        $row = $stmt->fetch();
        if (!$row || !$row['previous_version_id']) {
            break;
        }

        $prevId = (int)$row['previous_version_id'];
        if (in_array($prevId, $relatedIds, true)) {
            break;
        }

        $relatedIds[] = $prevId;
        $currentId = $prevId;
    }

    $idList = implode(',', array_map('intval', $relatedIds));

    $sql = "
        SELECT id, proposal_id, event_type, actor, description, created_at
        FROM proposal_audit_logs
        WHERE proposal_id IN ($idList)
        ORDER BY created_at DESC
        LIMIT 100
    ";

    $items = $pdo->query($sql)->fetchAll();

    json_response([
        'items' => $items,
        'count' => count($items),
    ]);
} catch (Throwable $e) {
    json_response(['error' => 'Error interno', 'detail' => $e->getMessage()], 500);
}
