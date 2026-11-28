<?php
// Change these to match your MySQL setup (XAMPP default: root, empty password).
date_default_timezone_set('Asia/Kolkata');
const SLOTS = ['12:00', '14:00', '18:00', '20:00', '22:00'];

function db(): PDO {
    static $pdo = null;
    if (!$pdo) {
        $dsn = getenv('DB_DSN') ?: 'mysql:host=127.0.0.1;dbname=restaurant_booking;charset=utf8mb4';
        $user = getenv('DB_USER') ?: 'root';
        $pass = getenv('DB_PASS') ?: '';
        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    }
    return $pdo;
}
