<?php
require_once '../db.php';
session_start();

header('Content-Type: application/json');

// Check if user is admin
if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not authenticated']);
    exit;
}

$user_id = $_SESSION['user_id'];
$user_sql = "SELECT role FROM users WHERE id = ?";
$user_stmt = $conn->prepare($user_sql);
$user_stmt->bind_param("i", $user_id);
$user_stmt->execute();
$user_result = $user_stmt->get_result();
$user = $user_result->fetch_assoc();

if ($user['role'] !== 'admin') {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

// Get statistics
$stats = [];

// Total revenue
$revenue_sql = "SELECT SUM(total) as total_revenue FROM orders WHERE status = 'Completed'";
$revenue_result = $conn->query($revenue_sql);
$stats['total_revenue'] = $revenue_result->fetch_assoc()['total_revenue'] ?? 0;

// Total orders
$orders_sql = "SELECT COUNT(*) as total_orders FROM orders";
$orders_result = $conn->query($orders_sql);
$stats['total_orders'] = $orders_result->fetch_assoc()['total_orders'] ?? 0;

// Total products
$products_sql = "SELECT COUNT(*) as total_products FROM products";
$products_result = $conn->query($products_sql);
$stats['total_products'] = $products_result->fetch_assoc()['total_products'] ?? 0;

// Low stock items
$low_stock_sql = "SELECT COUNT(*) as low_stock FROM products WHERE stock < 5";
$low_stock_result = $conn->query($low_stock_sql);
$stats['low_stock'] = $low_stock_result->fetch_assoc()['low_stock'] ?? 0;

echo json_encode(['success' => true, ...$stats]);
?>