<?php

function get_db_config(): array
{
    static $config = null;

    if (is_array($config)) {
        return $config;
    }

    $allConfig = require __DIR__ . '/config.php';
    $config = $allConfig['db'];
    return $config;
}

function get_db_driver(): string
{
    return strtolower((string) (get_db_config()['driver'] ?? 'mysql'));
}

function get_pdo(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $db = get_db_config();
    $driver = get_db_driver();

    if ($driver === 'pgsql' || $driver === 'postgres' || $driver === 'postgresql') {
        $dsn = sprintf(
            'pgsql:host=%s;port=%d;dbname=%s',
            $db['host'],
            $db['port'],
            $db['database']
        );
    } else {
        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=%s',
            $db['host'],
            $db['port'],
            $db['database'],
            $db['charset']
        );
    }

    $pdo = new PDO($dsn, $db['username'], $db['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    if ($driver === 'pgsql' || $driver === 'postgres' || $driver === 'postgresql') {
        $schema = trim((string) ($db['schema'] ?? 'public'));
        if ($schema !== '') {
            $pdo->exec(sprintf('SET search_path TO "%s", public', str_replace('"', '""', $schema)));
        }
    }

    return $pdo;
}

function get_last_insert_id(PDO $pdo, string $table, string $column = 'id'): int
{
    $driver = get_db_driver();

    if ($driver === 'pgsql' || $driver === 'postgres' || $driver === 'postgresql') {
        $sequence = sprintf('%s_%s_seq', $table, $column);
        return (int) $pdo->lastInsertId($sequence);
    }

    return (int) $pdo->lastInsertId();
}

function write_audit_log(PDO $pdo, int $proposalId, string $eventType, ?string $actor, string $description): void
{
    $stmt = $pdo->prepare(
        'INSERT INTO proposal_audit_logs (proposal_id, event_type, actor, description) VALUES (:proposal_id, :event_type, :actor, :description)'
    );

    $stmt->execute([
        'proposal_id' => $proposalId,
        'event_type' => $eventType,
        'actor' => $actor,
        'description' => $description,
    ]);
}
