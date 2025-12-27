<?php
session_start();
require_once 'db.php';

// Check if user is logged in
$currentUser = null;
if (isset($_SESSION['user_id'])) {
    $user_id = $_SESSION['user_id'];
    $sql = "SELECT * FROM users WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $currentUser = $result->fetch_assoc();
}

// Get products from database
$products = [];
$sql = "SELECT * FROM products ORDER BY best_seller DESC, name ASC";
$result = $conn->query($sql);
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        // Convert JSON fields to arrays
        if ($row['wrapper_colors']) {
            $row['wrapper_colors'] = json_decode($row['wrapper_colors'], true);
        }
        if ($row['flower_types']) {
            $row['flower_types'] = json_decode($row['flower_types'], true);
        }
        $products[] = $row;
    }
}

// Get barangays list (you can also store this in database if needed)
$pagadianLocations = [
    'Balangasan' => ['Rizal Street', 'Magsaysay Street', 'Burgos Street', 'Aguinaldo Street', 'Lapu-lapu Street', 'Bonifacio Street', 'Quezon Avenue', 'Luna Street', 'Mabini Street', 'Osmeña Street', 'Roxas Street', 'Gomez Street'],
    'Baloyboan' => ['Baloyboan Main Road', 'Sitio Upper', 'Sitio Lower', 'Coastal Road', 'Purok 1', 'Purok 2', 'Purok 3', 'Purok 4', 'Purok 5', 'Purok 6', 'Purok 7'],
    'Bombon' => ['Bombon Road', 'Purok San Isidro', 'Purok San Jose', 'Purok San Vicente', 'Purok San Roque', 'Purok San Pedro', 'Purok San Lorenzo', 'Purok San Miguel'],
    'Buenavista' => ['Buenavista Main Road', 'Purok Pag-asa', 'Purok Masagana', 'Purok Maligaya', 'Purok Bagong Silang', 'Purok Sampaguita', 'Purok Rosal', 'Purok Ilang-ilang'],
    'Bulatok' => ['Bulatok Road', 'Sitio Centro', 'Sitio Riverside', 'Sitio Upland', 'Sitio Coastal', 'Purok 1', 'Purok 2', 'Purok 3', 'Purok 4', 'Purok 5', 'Mangrove Street', 'Seaside Avenue', 'Hilltop Road'],
    'Danlugan' => ['Danlugan Highway', 'Purok 1', 'Purok 2', 'Purok 3', 'Purok 4', 'Purok 5', 'Purok 6', 'Purok 7'],
    'Dampalan' => ['Dampalan Road', 'Seaside Road', 'Purok Malinaw', 'Purok Masaya', 'Purok Maunlad', 'Purok Masaganang'],
    'Dumagoc' => ['Dumagoc Road', 'Purok San Miguel', 'Purok San Pablo', 'Purok Santo Niño', 'Purok San Lorenzo', 'Purok San Antonio'],
    'Gubawan' => ['Gubawan Road', 'Purok Upper', 'Purok Lower', 'Purok Center', 'Purok Riverside', 'Purok Coastal'],
    'Kagawasan' => ['Kagawasan Road', 'Purok Kawayan', 'Purok Narra', 'Purok Acacia', 'Purok Mahogany', 'Purok Molave'],
    'Kahayagan' => ['Kahayagan Road', 'Purok East', 'Purok West', 'Purok North', 'Purok South', 'Purok Central'],
    'Kawit' => ['Kawit Road', 'Purok Seaside', 'Purok Upland', 'Purok Valley', 'Purok Hilltop', 'Purok Bayan'],
    'Lala' => ['Lala Main Road', 'Purok 1', 'Purok 2', 'Purok 3', 'Purok 4', 'Purok 5', 'Purok 6', 'Purok 7'],
    'Lapidian' => ['Lapidian Road', 'Purok San Antonio', 'Purok San Francisco', 'Purok San Juan', 'Purok San Luis', 'Purok San Isidro'],
    'Lenienza' => ['Lenienza Road', 'Purok Greenhills', 'Purok Greenvalley', 'Purok Greenmeadows', 'Purok Greenfields', 'Purok Greenery'],
    'Lower Sibatang' => ['Sibatang Road', 'Purok Lower A', 'Purok Lower B', 'Purok Lower C', 'Purok Lower D', 'Purok Lower E'],
    'Lumad' => ['Lumad Road', 'Purok Upper', 'Purok Lower', 'Purok Center', 'Purok Riverside', 'Purok Hill'],
    'Macasing' => ['Macasing Road', 'Purok San Roque', 'Purok San Vicente', 'Purok San Isidro', 'Purok San Jose', 'Purok San Pedro'],
    'Napolan' => ['Napolan Road', 'Purok North', 'Purok South', 'Purok East', 'Purok West', 'Purok Central'],
    'Palpalan' => ['Palpalan Road', 'Purok Upper', 'Purok Lower', 'Purok Center', 'Purok Riverside', 'Purok Seaside'],
    'Poloyagan' => ['Poloyagan Road', 'Purok Upper', 'Purok Lower', 'Purok Center', 'Purok Riverside', 'Purok Valley'],
    'San Jose' => ['San Jose Street', 'Sta. Lucia Street', 'Sta. Monica Street', 'Sta. Clara Street', 'Sta. Rita Street', 'Sta. Cruz Street', 'Sta. Ana Street', 'Sta. Isabel Street'],
    'San Pedro' => ['San Pedro Street', 'Sta. Lucia Street', 'Sta. Monica Street', 'Sta. Clara Street', 'Sta. Rita Street', 'Sta. Cruz Street', 'Sta. Ana Street', 'Sta. Isabel Street'],
    'Santiago' => ['Santiago Road', 'Purok Upper', 'Purok Lower', 'Purok Center', 'Purok Riverside', 'Purok Bayan'],
    'Tiguma' => ['Tiguma Main Road', 'Purok 1', 'Purok 2', 'Purok 3', 'Purok 4', 'Purok 5', 'Purok 6', 'Purok 7'],
    'Tuburan' => ['Tuburan Road', 'Purok Upper', 'Purok Lower', 'Purok Center', 'Purok Riverside', 'Purok Spring'],
    'Upper Sibatang' => ['Sibatang Road', 'Purok Upper A', 'Purok Upper B', 'Purok Upper C', 'Purok Upper D', 'Purok Upper E'],
    'White Beach' => ['White Beach Road', 'Beachfront Road', 'Coastal Road', 'Purok Seaside', 'Purok Bayview', 'Purok Sunset']
];
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Online Flower Shop - Pagadian City</title>
    <link rel="stylesheet" href="flower.css">
</head>
<body>
    <div class="container">
        <header>
            <div class="header-content">
                <div class="logo">
                    <h1>🌸 Florista ng Pagadian</h1>
                    <p>Pagadian City, Zamboanga Del Sur</p>
                </div>
                <div class="nav-buttons" id="navButtons">
                    <!-- Navigation buttons will be inserted by JavaScript -->
                </div>
            </div>
        </header>

        <!-- Customer View -->
        <div id="customerView" class="view active">
            <div class="tabs">
                <div class="tab active" onclick="showSection('products')">🌺 Products</div>
                <div class="tab" onclick="showSection('myOrders')">📦 My Orders</div>
            </div>

            <div id="productsSection" class="section active">
                <div class="search-filter">
                    <input type="text" id="searchInput" placeholder="🔍 Search for flowers..." onkeyup="searchProducts()">
                </div>
                
                <div class="category-filter">
                    <div class="category-tabs">
                        <div class="category-tab active" onclick="filterByCategory('all')">All Products</div>
                        <div class="category-tab" onclick="filterByCategory('Fresh Flowers')">🌹 Fresh Flowers</div>
                        <div class="category-tab" onclick="filterByCategory('Satin Flowers')">🎀 Satin Flowers</div>
                        <div class="category-tab" onclick="filterByCategory('Key Chain')">🔑 Key Chain</div>
                        <div class="category-tab" onclick="filterByCategory('Graduation Lei')">🌺 Graduation Lei</div>
                        <div class="category-tab" onclick="filterByCategory('Tulips Flower')">🌷 Tulips Flower</div>
                    </div>
                </div>
                
                <div class="product-grid" id="productGrid">
                    <!-- Products will be loaded from database -->
                    <?php foreach($products as $product): ?>
                    <div class="product-card">
                        <?php if($product['best_seller']): ?>
                        <div class="best-seller-badge">🔥 Best Seller</div>
                        <?php endif; ?>
                        <div class="product-image">
                            <?php if($product['image']): ?>
                                <img src="<?php echo htmlspecialchars($product['image']); ?>" alt="<?php echo htmlspecialchars($product['name']); ?>" class="product-image-img">
                            <?php else: ?>
                                <div class="product-image-fallback"><?php echo $product['icon']; ?></div>
                            <?php endif; ?>
                        </div>
                        <div class="product-info">
                            <div class="product-category" style="color: #ff6b9d; font-size: 12px; font-weight: 600; margin-bottom: 5px;">
                                <?php echo htmlspecialchars($product['category']); ?>
                            </div>
                            <div class="product-name"><?php echo htmlspecialchars($product['name']); ?></div>
                            <div class="product-description"><?php echo htmlspecialchars($product['description']); ?></div>
                            <div class="product-price">₱<?php echo number_format($product['price'], 2); ?></div>
                            <div class="product-stock">📦 <?php echo $product['stock']; ?> in stock</div>
                            <button class="btn btn-primary" onclick="viewProduct(<?php echo $product['id']; ?>)" style="width: 100%;">
                                View Details
                            </button>
                        </div>
                    </div>
                    <?php endforeach; ?>
                </div>
            </div>

            <div id="myOrdersSection" class="section" style="display: none;">
                <div id="customerOrdersList"></div>
            </div>
        </div>

        <!-- Admin Dashboard -->
        <div id="adminView" class="view">
            <div class="tabs">
                <div class="tab active" onclick="showAdminSection('dashboard')">📊 Dashboard</div>
                <div class="tab" onclick="showAdminSection('orders')">📦 Orders</div>
                <div class="tab" onclick="showAdminSection('inventory')">📋 Inventory</div>
            </div>

            <div id="dashboardSection" class="section active">
                <div class="dashboard-stats" id="dashboardStats"></div>
            </div>

            <div id="ordersSection" class="section" style="display: none;">
                <div id="adminOrdersList"></div>
            </div>

            <div id="inventorySection" class="section" style="display: none;">
                <button class="btn btn-primary" onclick="showAddProductModal()" style="margin-bottom: 20px;">
                    ➕ Add New Product
                </button>
                <div class="inventory-table" id="inventoryTable"></div>
            </div>
        </div>
    </div>

    <!-- Login Modal -->
    <div id="loginModal" class="modal">
        <div class="modal-content">
            <button class="close-btn" onclick="closeModal('loginModal')">&times;</button>
            <h2 style="margin-bottom: 20px; color: #ff6b9d;">👋 Welcome Back</h2>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="loginEmail" placeholder="Enter your email">
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" id="loginPassword" placeholder="Enter your password">
            </div>
            <button class="btn btn-primary" onclick="login()" style="width: 100%;">Login</button>
            <p style="text-align: center; margin-top: 15px; color: #666;">
                Don't have an account? <a href="#" onclick="switchToRegister()" style="color: #ff6b9d; font-weight: 600;">Register</a>
            </p>
        </div>
    </div>

    <!-- Register Modal -->
    <div id="registerModal" class="modal">
        <div class="modal-content">
            <button class="close-btn" onclick="closeModal('registerModal')">&times;</button>
            <h2 style="margin-bottom: 20px; color: #ff6b9d;">🌸 Create Account</h2>
            <div class="form-group">
                <label>Full Name</label>
                <input type="text" id="regName" placeholder="Enter your full name">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="regEmail" placeholder="Enter your email">
            </div>
            <div class="form-group">
                <label>Phone</label>
                <input type="tel" id="regPhone" placeholder="Enter your phone number">
            </div>
            <div class="form-group">
                <label>Address (Barangay)</label>
                <select id="regAddress" onchange="updateStreets()">
                    <option value="">Select your barangay</option>
                    <?php foreach(array_keys($pagadianLocations) as $barangay): ?>
                    <option value="<?php echo htmlspecialchars($barangay); ?>"><?php echo htmlspecialchars($barangay); ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div class="form-group">
                <label>Street</label>
                <select id="regStreet">
                    <option value="">Select street</option>
                </select>
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" id="regPassword" placeholder="Create a password">
            </div>
            <button class="btn btn-primary" onclick="register()" style="width: 100%;">Register</button>
            <p style="text-align: center; margin-top: 15px; color: #666;">
                Already have an account? <a href="#" onclick="switchToLogin()" style="color: #ff6b9d; font-weight: 600;">Login</a>
            </p>
        </div>
    </div>

    <!-- Cart Modal -->
    <div id="cartModal" class="modal">
        <div class="modal-content">
            <button class="close-btn" onclick="closeModal('cartModal')">&times;</button>
            <h2 style="margin-bottom: 20px; color: #ff6b9d;">🛒 Shopping Cart</h2>
            <div id="cartItems"></div>
            <div id="checkoutSection"></div>
        </div>
    </div>

    <!-- Product Details Modal -->
    <div id="productModal" class="modal">
        <div class="modal-content">
            <button class="close-btn" onclick="closeModal('productModal')">&times;</button>
            <div id="productModalContent"></div>
        </div>
    </div>

    <!-- Add Product Modal -->
    <div id="addProductModal" class="modal">
        <div class="modal-content">
            <button class="close-btn" onclick="closeModal('addProductModal')">&times;</button>
            <h2 style="margin-bottom: 20px; color: #ff6b9d;">➕ Add New Product</h2>
            <form id="addProductForm" onsubmit="event.preventDefault(); addProduct();">
                <div class="form-group">
                    <label>Product Name</label>
                    <input type="text" id="newProductName" placeholder="e.g., Rose Bouquet" required>
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea id="newProductDesc" rows="3" placeholder="Describe the product" required></textarea>
                </div>
                <div class="form-group">
                    <label>Price (₱)</label>
                    <input type="number" id="newProductPrice" placeholder="0.00" step="0.01" required>
                </div>
                <div class="form-group">
                    <label>Stock Quantity</label>
                    <input type="number" id="newProductStock" placeholder="0" required>
                </div>
                <div class="form-group">
                    <label>Category</label>
                    <select id="newProductCategory" required>
                        <option value="Fresh Flowers">Fresh Flowers</option>
                        <option value="Satin Flowers">Satin Flowers</option>
                        <option value="Key Chain">Key Chain</option>
                        <option value="Graduation Lei">Graduation Lei</option>
                        <option value="Tulips Flower">Tulips Flower</option>
                        <option value="Bouquet">Bouquet</option>
                    </select>
                </div>
                <div id="bouquetCustomizationFields" style="display: none;">
                    <div class="form-group">
                        <label>Available Wrapper Colors</label>
                        <input type="text" id="newProductWrapperColors" placeholder="e.g., Red, Pink, White, Blue">
                        <small style="color: #666; font-size: 12px;">Separate colors with commas</small>
                    </div>
                    <div class="form-group">
                        <label>Default Flower Count</label>
                        <input type="number" id="newProductFlowerCount" placeholder="e.g., 12" min="1">
                    </div>
                    <div class="form-group">
                        <label>Available Flower Types</label>
                        <input type="text" id="newProductFlowerTypes" placeholder="e.g., Roses, Tulips, Lilies">
                        <small style="color: #666; font-size: 12px;">Separate types with commas</small>
                    </div>
                </div>
                <div class="form-group">
                    <label>Image URL (Optional)</label>
                    <input type="text" id="newProductImage" placeholder="e.g., product-image.jpg">
                    <small style="color: #666; font-size: 12px;">Enter image filename or URL</small>
                </div>
                <div class="form-group">
                    <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                        <input type="checkbox" id="newProductBestSeller">
                        <span>Mark as Best Seller 🔥</span>
                    </label>
                </div>
                <button class="btn btn-success" type="submit" style="width: 100%;">Add Product</button>
            </form>
        </div>
    </div>

    <!-- Edit Product Modal -->
    <div id="editProductModal" class="modal">
        <div class="modal-content">
            <button class="close-btn" onclick="closeModal('editProductModal')">&times;</button>
            <h2 style="margin-bottom: 20px; color: #ff6b9d;">✏️ Edit Product</h2>
            <form id="editProductForm" onsubmit="event.preventDefault(); updateProduct();">
                <input type="hidden" id="editProductId">
                <div class="form-group">
                    <label>Product Name</label>
                    <input type="text" id="editProductName" required>
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea id="editProductDesc" rows="3" required></textarea>
                </div>
                <div class="form-group">
                    <label>Price (₱)</label>
                    <input type="number" id="editProductPrice" step="0.01" required>
                </div>
                <div class="form-group">
                    <label>Stock Quantity</label>
                    <input type="number" id="editProductStock" required>
                </div>
                <div class="form-group">
                    <label>Category</label>
                    <select id="editProductCategory" required>
                        <option value="Fresh Flowers">Fresh Flowers</option>
                        <option value="Satin Flowers">Satin Flowers</option>
                        <option value="Key Chain">Key Chain</option>
                        <option value="Graduation Lei">Graduation Lei</option>
                        <option value="Tulips Flower">Tulips Flower</option>
                        <option value="Bouquet">Bouquet</option>
                    </select>
                </div>
                <div id="editBouquetCustomizationFields" style="display: none;">
                    <div class="form-group">
                        <label>Available Wrapper Colors</label>
                        <input type="text" id="editProductWrapperColors" placeholder="e.g., Red, Pink, White, Blue">
                    </div>
                    <div class="form-group">
                        <label>Default Flower Count</label>
                        <input type="number" id="editProductFlowerCount" placeholder="e.g., 12" min="1">
                    </div>
                    <div class="form-group">
                        <label>Available Flower Types</label>
                        <input type="text" id="editProductFlowerTypes" placeholder="e.g., Roses, Tulips, Lilies">
                    </div>
                </div>
                <div class="form-group">
                    <label>Image URL</label>
                    <input type="text" id="editProductImage" placeholder="e.g., product-image.jpg">
                </div>
                <div class="form-group">
                    <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                        <input type="checkbox" id="editProductBestSeller">
                        <span>Mark as Best Seller 🔥</span>
                    </label>
                </div>
                <button class="btn btn-success" type="submit" style="width: 100%;">Update Product</button>
            </form>
        </div>
    </div>

    <!-- Video Modal -->
    <div id="videoModal" class="modal">
        <div class="modal-content" style="max-width: 800px;">
            <button class="close-btn" onclick="closeModal('videoModal')">&times;</button>
            <h2 style="margin-bottom: 20px; color: #ff6b9d; text-align: center;">🎥 Product Video</h2>
            <div id="videoModalContent"></div>
        </div>
    </div>

    <script>
        // Pass PHP data to JavaScript
        const phpProducts = <?php echo json_encode($products); ?>;
        const phpCurrentUser = <?php echo json_encode($currentUser); ?>;
        const phpPagadianLocations = <?php echo json_encode($pagadianLocations); ?>;
        const barangays = <?php echo json_encode(array_keys($pagadianLocations)); ?>;
    </script>
    <script src="flower.js"></script>
</body>
</html>