<?php
require dirname(__DIR__) . '/_bootstrap.php';
require dirname(__DIR__, 2) . '/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_response(['error' => 'Method not allowed'], 405);
}

$body = read_json_body();
$email = trim((string)($body['email'] ?? ''));
$password = (string)($body['password'] ?? '');

if ($email === '' || $password === '') {
    json_response(['error' => 'Email y password son requeridos'], 422);
}

try {
    $pdo = get_pdo();
    $stmt = $pdo->prepare('SELECT id, email, full_name, role, password_hash FROM users WHERE email = :email LIMIT 1');
    $stmt->execute(['email' => $email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        json_response(['error' => 'Credenciales invalidas'], 401);
    }

    $token = bin2hex(random_bytes(24));

    json_response([
        'token' => $token,
        'user' => [
            'id' => (int)$user['id'],
            'email' => $user['email'],
            'full_name' => $user['full_name'],
            'role' => $user['role'],
        ],
    ]);
} catch (Throwable $e) {
    json_response(['error' => 'Error interno', 'detail' => $e->getMessage()], 500);
}
