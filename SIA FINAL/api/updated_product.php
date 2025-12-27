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

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $id = intval($data['id']);
    $name = sanitize($data['name']);
    $description = sanitize($data['description']);
    $price = floatval($data['price']);
    $stock = intval($data['stock']);
    $category = sanitize($data['category']);
    $icon = $data['icon'] ?? '🌸';
    $image = sanitize($data['image']);
    $best_seller = $data['best_seller'] ? 1 : 0;
    
    $wrapper_colors = isset($data['wrapper_colors']) ? json_encode($data['wrapper_colors']) : null;
    $flower_count = isset($data['flower_count']) ? intval($data['flower_count']) : null;
    $flower_types = isset($data['flower_types']) ? json_encode($data['flower_types']) : null;
    
    $sql = "UPDATE products SET 
            name = ?, 
            description = ?, 
            price = ?, 
            stock = ?, 
            category = ?, 
            icon = ?, 
            image = ?, 
            best_seller = ?, 
            wrapper_colors = ?, 
            flower_count = ?, 
            flower_types = ? 
            WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ssdissisissi", $name, $description, $price, $stock, $category, $icon, $image, $best_seller, $wrapper_colors, $flower_count, $flower_types, $id);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update product']);
    }
}
?>