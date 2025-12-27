<?php
require_once '../db.php';
session_start();

header('Content-Type: application/json');

$user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : 0;

if (!$user_id) {
    echo json_encode(['success' => false, 'message' => 'User ID required']);
    exit;
}

// Get user orders
$sql = "SELECT o.*, u.name as customer_name 
        FROM orders o 
        JOIN users u ON o.user_id = u.id 
        WHERE o.user_id = ? 
        ORDER BY o.created_at DESC";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

$orders = [];
while ($row = $result->fetch_assoc()) {
    // Get order items
    $items_sql = "SELECT oi.*, p.name as product_name, p.image as product_image, p.icon as product_icon 
                  FROM order_items oi 
                  JOIN products p ON oi.product_id = p.id 
                  WHERE oi.order_id = ?";
    $items_stmt = $conn->prepare($items_sql);
    $items_stmt->bind_param("i", $row['id']);
    $items_stmt->execute();
    $items_result = $items_stmt->get_result();
    
    $row['items'] = [];
    while ($item = $items_result->fetch_assoc()) {
        if ($item['flower_types']) {
            $item['flower_types'] = json_decode($item['flower_types'], true);
        }
        $row['items'][] = $item;
    }
    
    $orders[] = $row;
}

echo json_encode(['success' => true, 'orders' => $orders]);
?>