<?php
require __DIR__ . '/config.php';
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();
header('Content-Type: application/json');

function send($data, int $code = 200): void { http_response_code($code); echo json_encode($data); exit; }
function fail(string $msg, int $code = 400): void { send(['error' => $msg], $code); }
function query(string $sql, array $args = []): PDOStatement { $s = db()->prepare($sql); $s->execute($args); return $s; }
function user(): array { return $_SESSION['user'] ?? fail('Please log in', 401); }
function admin(): void { if (user()['role'] !== 'admin') fail('Admins only', 403); }
function field(array $in, string $key): string { return is_scalar($in[$key] ?? null) ? trim((string)$in[$key]) : ''; }

function checkWhen(string $date, string $slot): void {
    $d = DateTime::createFromFormat('Y-m-d', $date);
    if (!$d || $d->format('Y-m-d') !== $date) fail('Invalid date');
    if (!in_array($slot, SLOTS, true)) fail('Invalid time slot');
    if (strtotime("$date $slot") <= time()) fail('Please choose a future date and time');
}

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];
$in = [];
if ($method === 'POST') {
    // Requiring JSON blocks cross-site HTML form submissions (CSRF).
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) fail('JSON required', 415);
    $in = json_decode(file_get_contents('php://input'), true) ?: [];
}

try {
    switch ("$method $action") {
        case 'GET me':
            send(['user' => $_SESSION['user'] ?? null, 'slots' => SLOTS]);

        case 'POST register':
            $name = field($in, 'name');
            $email = strtolower(field($in, 'email'));
            $pass = field($in, 'password');
            if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Enter a name and valid email');
            if (strlen($pass) < 6) fail('Password needs at least 6 characters');
            if (query('SELECT 1 FROM users WHERE email = ?', [$email])->fetch()) fail('Email already registered');
            query('INSERT INTO users (name, email, password_hash) VALUES (?,?,?)',
                [$name, $email, password_hash($pass, PASSWORD_DEFAULT)]);
            // fall through to log the new user in

        case 'POST login':
            $u = query('SELECT * FROM users WHERE email = ?', [strtolower(field($in, 'email'))])->fetch();
            if (!$u || !password_verify(field($in, 'password'), $u['password_hash'])) fail('Wrong email or password', 401);
            session_regenerate_id(true);
            $_SESSION['user'] = ['id' => (int)$u['id'], 'name' => $u['name'], 'role' => $u['role']];
            send(['user' => $_SESSION['user']]);

        case 'POST logout':
            $_SESSION = [];
            session_destroy();
            send(['ok' => true]);

        case 'GET availability':
            $date = field($_GET, 'date'); $slot = field($_GET, 'slot'); $guests = (int)field($_GET, 'guests');
            checkWhen($date, $slot);
            if ($guests < 1) fail('Guests must be at least 1');
            send(query('SELECT id, name, seats FROM dining_tables WHERE seats >= ? AND id NOT IN
                (SELECT table_id FROM bookings WHERE booking_date = ? AND slot = ? AND active = 1)
                ORDER BY seats, name', [$guests, $date, $slot])->fetchAll());

        case 'POST book':
            $u = user();
            $date = field($in, 'date'); $slot = field($in, 'slot'); $phone = field($in, 'phone');
            $guests = (int)field($in, 'guests'); $tableId = (int)field($in, 'table_id');
            checkWhen($date, $slot);
            if (!preg_match('/^[0-9]{10}$/', $phone)) fail('Enter a 10 digit phone number');
            $t = query('SELECT seats FROM dining_tables WHERE id = ?', [$tableId])->fetch();
            if (!$t || $guests < 1 || $guests > $t['seats']) fail('Table does not fit that many guests');
            try {
                query('INSERT INTO bookings (user_id, table_id, booking_date, slot, guests, phone) VALUES (?,?,?,?,?,?)',
                    [$u['id'], $tableId, $date, $slot, $guests, $phone]);
            } catch (PDOException $e) {
                if ($e->getCode() === '23000') fail('Sorry, that table was just booked', 409);
                throw $e;
            }
            send(['ok' => true], 201);

        case 'GET my_bookings':
        case 'GET all_bookings':
            $u = user();
            $all = $action === 'all_bookings';
            if ($all) admin();
            send(query('SELECT b.id, b.booking_date, b.slot, b.guests, b.phone, b.active, t.name AS table_name, u.name AS customer
                FROM bookings b JOIN dining_tables t ON t.id = b.table_id JOIN users u ON u.id = b.user_id '
                . ($all ? '' : 'WHERE b.user_id = ? ')
                . 'ORDER BY b.booking_date DESC, b.slot DESC', $all ? [] : [$u['id']])->fetchAll());

        case 'POST cancel':
            $u = user();
            $sql = 'UPDATE bookings SET active = NULL WHERE id = ? AND active = 1';
            $args = [(int)field($in, 'id')];
            if ($u['role'] !== 'admin') { $sql .= ' AND user_id = ?'; $args[] = $u['id']; }
            if (!query($sql, $args)->rowCount()) fail('Booking not found', 404);
            send(['ok' => true]);

        case 'POST add_table':
            admin();
            $name = field($in, 'name'); $seats = (int)field($in, 'seats');
            if ($name === '' || $seats < 1 || $seats > 20) fail('Enter a table name and 1-20 seats');
            if (query('SELECT 1 FROM dining_tables WHERE name = ?', [$name])->fetch()) fail('Table name already exists');
            query('INSERT INTO dining_tables (name, seats) VALUES (?,?)', [$name, $seats]);
            send(['ok' => true], 201);

        default:
            fail('Not found', 404);
    }
} catch (Throwable $e) {
    error_log($e->getMessage());
    fail('Server error. Check the database settings.', 500);
}
