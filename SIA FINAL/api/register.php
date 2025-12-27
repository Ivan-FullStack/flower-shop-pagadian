<?php
require_once '../db.php';
session_start();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $name = sanitize($data['name']);
    $email = sanitize($data['email']);
    $phone = sanitize($data['phone']);
    $barangay = sanitize($data['barangay']);
    $street = sanitize($data['street']);
    $password = $data['password'];
    
    // Check if email already exists
    $check_sql = "SELECT id FROM users WHERE email = ?";
    $check_stmt = $conn->prepare($check_sql);
    $check_stmt->bind_param("s", $email);
    $check_stmt->execute();
    $check_result = $check_stmt->get_result();
    
    if ($check_result->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'Email already exists']);
        exit;
    }
    
    // Insert new user
    $sql = "INSERT INTO users (name, email, phone, barangay, street, password, role) 
            VALUES (?, ?, ?, ?, ?, ?, 'customer')";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ssssss", $name, $email, $phone, $barangay, $street, $password);
    
    if ($stmt->execute()) {
        $user_id = $conn->insert_id;
        $_SESSION['user_id'] = $user_id;
        
        echo json_encode([
            'success' => true,
            'user' => [
                'id' => $user_id,
                'name' => $name,
                'email' => $email,
                'phone' => $phone,
                'barangay' => $barangay,
                'street' => $street,
                'role' => 'customer'
            ]
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Registration failed']);
    }
}
?>