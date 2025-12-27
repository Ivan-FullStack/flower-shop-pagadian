<?php
require_once '../db.php';
session_start();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $user_id = $data['userId'];
    $total = $data['total'];
    $phone = sanitize($data['phone']);
    $barangay = sanitize($data['barangay']);
    $street = sanitize($data['street']);
    $house_number = sanitize($data['house_number']);
    $payment_method = sanitize($data['payment_method']);
    $message = sanitize($data['message']);
    
    // Start transaction
    $conn->begin_transaction();
    
    try {
        // Create order
        $order_sql = "INSERT INTO orders (user_id, total, phone, barangay, street, house_number, payment_method, message, status) 
                      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')";
        $order_stmt = $conn->prepare($order_sql);
        $order_stmt->bind_param("idssssss", $user_id, $total, $phone, $barangay, $street, $house_number, $payment_method, $message);
        $order_stmt->execute();
        $order_id = $conn->insert_id;
        
        // Add order items
        foreach ($data['items'] as $item) {
            $product_id = $item['product_id'];
            $quantity = $item['quantity'];
            $price = $item['price'];
            $wrapper_color = $item['wrapper_color'] ? sanitize($item['wrapper_color']) : null;
            $flower_count = $item['flower_count'];
            $flower_types = $item['flower_types'] ? json_encode($item['flower_types']) : null;
            
            $item_sql = "INSERT INTO order_items (order_id, product_id, quantity, price, wrapper_color, flower_count, flower_types) 
                         VALUES (?, ?, ?, ?, ?, ?, ?)";
            $item_stmt = $conn->prepare($item_sql);
            $item_stmt->bind_param("iiidsis", $order_id, $product_id, $quantity, $price, $wrapper_color, $flower_count, $flower_types);
            $item_stmt->execute();
            
            // Update product stock
            $update_sql = "UPDATE products SET stock = stock - ? WHERE id = ?";
            $update_stmt = $conn->prepare($update_sql);
            $update_stmt->bind_param("ii", $quantity, $product_id);
            $update_stmt->execute();
        }
        
        $conn->commit();
        echo json_encode(['success' => true, 'order_id' => $order_id]);
        
    } catch (Exception $e) {
        $conn->rollback();
        echo json_encode(['success' => false, 'message' => 'Checkout failed: ' . $e->getMessage()]);
    }
}
?>