<?php
declare(strict_types=1);

// API JSON LabKu untuk frontend HTML/CSS/JavaScript.
// Contoh:
//   GET    api.php?resource=tools
//   GET    api.php?resource=loans
//   POST   api.php?resource=loans
//   PATCH  api.php?resource=loans&id=UUID   {"action":"return"}
//   DELETE api.php?resource=loans&id=UUID

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $config = require __DIR__ . '/config.php';
    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        $config['host'],
        $config['port'],
        $config['name']
    );

    $pdo = new PDO($dsn, $config['user'], $config['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function requestJson(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        respond(['ok' => false, 'message' => 'Body JSON tidak valid.'], 422);
    }
    return $data;
}

function uuidV4(): string
{
    $bytes = random_bytes(16);
    $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
    $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($bytes), 4));
}

function mapTool(array $row): array
{
    return [
        'id' => $row['id'],
        'name' => $row['name'],
        'category' => $row['category'],
        'total' => (int) $row['total_stock'],
        'condition' => $row['condition_status'],
        'icon' => $row['icon'],
        'description' => $row['description'],
        'specs' => $row['specs'],
    ];
}

function mapLoan(array $row): array
{
    return [
        'id' => $row['id'],
        'borrowerName' => $row['borrower_name'],
        'borrowerId' => $row['borrower_id'],
        'toolId' => $row['tool_id'],
        'purpose' => $row['purpose'],
        'borrowDate' => $row['borrow_date'],
        'returnDate' => $row['return_date'],
        'returned' => $row['returned_at'] !== null,
    ];
}

function findLoan(PDO $pdo, string $id): ?array
{
    $stmt = $pdo->prepare('SELECT * FROM loans WHERE id = :id');
    $stmt->execute(['id' => $id]);
    $row = $stmt->fetch();
    return $row === false ? null : $row;
}

$resource = $_GET['resource'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    $pdo = db();

    if ($resource === 'tools' && $method === 'GET') {
        $rows = $pdo->query('SELECT * FROM tools ORDER BY category, name')->fetchAll();
        respond(['ok' => true, 'data' => array_map('mapTool', $rows)]);
    }

    if ($resource === 'loans' && $method === 'GET') {
        $rows = $pdo->query('SELECT * FROM loans ORDER BY borrow_date DESC, created_at DESC')->fetchAll();
        respond(['ok' => true, 'data' => array_map('mapLoan', $rows)]);
    }

    if ($resource === 'loans' && $method === 'POST') {
        $data = requestJson();
        $borrowerName = trim((string) ($data['borrowerName'] ?? ''));
        $borrowerId = trim((string) ($data['borrowerId'] ?? ''));
        $toolId = trim((string) ($data['toolId'] ?? ''));
        $purpose = trim((string) ($data['purpose'] ?? ''));
        $borrowDate = trim((string) ($data['borrowDate'] ?? ''));
        $returnDate = trim((string) ($data['returnDate'] ?? ''));

        if (mb_strlen($borrowerName) < 3) {
            respond(['ok' => false, 'message' => 'Nama mahasiswa minimal 3 karakter.'], 422);
        }
        if (!preg_match('/^\d{6,15}$/', $borrowerId)) {
            respond(['ok' => false, 'message' => 'NIM harus berupa angka 6 sampai 15 digit.'], 422);
        }
        if (mb_strlen($purpose) < 5) {
            respond(['ok' => false, 'message' => 'Keperluan peminjaman minimal 5 karakter.'], 422);
        }
        $borrow = DateTimeImmutable::createFromFormat('Y-m-d', $borrowDate);
        $return = DateTimeImmutable::createFromFormat('Y-m-d', $returnDate);
        if ($borrow === false || $return === false || $return < $borrow) {
            respond(['ok' => false, 'message' => 'Tanggal pinjam/kembali tidak valid.'], 422);
        }

        $pdo->beginTransaction();
        $toolStmt = $pdo->prepare('SELECT * FROM tools WHERE id = :id FOR UPDATE');
        $toolStmt->execute(['id' => $toolId]);
        $tool = $toolStmt->fetch();
        if ($tool === false) {
            $pdo->rollBack();
            respond(['ok' => false, 'message' => 'Alat tidak ditemukan.'], 404);
        }

        $activeStmt = $pdo->prepare(
            'SELECT COUNT(*) FROM loans WHERE tool_id = :tool_id AND returned_at IS NULL'
        );
        $activeStmt->execute(['tool_id' => $toolId]);
        $active = (int) $activeStmt->fetchColumn();
        if ($active >= (int) $tool['total_stock']) {
            $pdo->rollBack();
            respond(['ok' => false, 'message' => 'Stok alat sudah habis dipinjam.'], 409);
        }

        $id = uuidV4();
        $insert = $pdo->prepare(
            'INSERT INTO loans
             (id, borrower_name, borrower_id, tool_id, purpose, borrow_date, return_date)
             VALUES (:id, :borrower_name, :borrower_id, :tool_id, :purpose, :borrow_date, :return_date)'
        );
        $insert->execute([
            'id' => $id,
            'borrower_name' => $borrowerName,
            'borrower_id' => $borrowerId,
            'tool_id' => $toolId,
            'purpose' => $purpose,
            'borrow_date' => $borrowDate,
            'return_date' => $returnDate,
        ]);
        $loan = findLoan($pdo, $id);
        $pdo->commit();
        respond(['ok' => true, 'data' => mapLoan($loan)], 201);
    }

    if ($resource === 'loans' && $method === 'PATCH') {
        $id = trim((string) ($_GET['id'] ?? ''));
        $data = requestJson();
        if ($id === '' || ($data['action'] ?? '') !== 'return') {
            respond(['ok' => false, 'message' => 'Aksi tidak dikenal.'], 422);
        }
        $stmt = $pdo->prepare(
            'UPDATE loans SET returned_at = COALESCE(returned_at, NOW()) WHERE id = :id'
        );
        $stmt->execute(['id' => $id]);
        $loan = findLoan($pdo, $id);
        if ($loan === null) {
            respond(['ok' => false, 'message' => 'Data peminjaman tidak ditemukan.'], 404);
        }
        respond(['ok' => true, 'data' => mapLoan($loan)]);
    }

    if ($resource === 'loans' && $method === 'DELETE') {
        $id = trim((string) ($_GET['id'] ?? ''));
        if ($id === '') {
            respond(['ok' => false, 'message' => 'ID peminjaman wajib diisi.'], 422);
        }
        $stmt = $pdo->prepare('DELETE FROM loans WHERE id = :id');
        $stmt->execute(['id' => $id]);
        if ($stmt->rowCount() === 0) {
            respond(['ok' => false, 'message' => 'Data peminjaman tidak ditemukan.'], 404);
        }
        respond(['ok' => true, 'message' => 'Data peminjaman dihapus.']);
    }

    respond(['ok' => false, 'message' => 'Endpoint tidak ditemukan.'], 404);
} catch (Throwable $error) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('LabKu API error: ' . $error->getMessage());
    respond([
        'ok' => false,
        'message' => 'Database belum terhubung. Periksa config.php dan impor database.sql.',
    ], 500);
}
