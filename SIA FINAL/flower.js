// Database API URLs
const API_URL = 'api/';
let currentUser = phpCurrentUser || null;
let products = phpProducts || [];
let orders = [];
let cart = [];
let orderIdCounter = 1;
let selectedQuantity = 1;
let selectedColor = '';
let selectedFlowerCount = 0;
let selectedFlowerTypes = [];

// AI Message Templates
const aiMessageTemplates = {
    anniversary: [
        "Happy anniversary! May your love continue to bloom like these beautiful flowers. Wishing you many more years of happiness together.",
        "Celebrating the love you share today and always. Happy anniversary to a wonderful couple!",
        "Another year of love, laughter, and beautiful memories. Happy anniversary!"
    ],
    birthday: [
        "Wishing you a day filled with joy and a year filled with happiness. Happy birthday!",
        "May your special day be as bright and beautiful as these flowers. Happy birthday!",
        "Sending you smiles for every moment of your special day. Have a wonderful birthday!"
    ],
    love: [
        "Just like these flowers, my love for you grows stronger every day. Thinking of you always.",
        "You are the sunshine in my life and the reason for my smile. Sending all my love.",
        "Every petal represents a reason why I love you. You mean the world to me."
    ],
    getWell: [
        "Wishing you a speedy recovery! Hope these flowers bring some sunshine to your day.",
        "Thinking of you and hoping you feel better soon. Get well quickly!",
        "Sending healing thoughts and warm wishes your way. Hope you're back on your feet soon!"
    ],
    congratulations: [
        "Congratulations on your amazing achievement! Wishing you continued success in all your endeavors.",
        "So proud of you and all that you've accomplished. Congratulations!",
        "Your hard work and dedication have paid off. Celebrating your success with you!"
    ],
    thankYou: [
        "Thank you for everything you do. Your kindness means the world to me.",
        "Just a small token of my appreciation for your wonderful support. Thank you!",
        "Words cannot express how grateful I am. Thank you for being so amazing."
    ]
};

// Initialize
function init() {
    renderNavigation();
    renderProducts();
    updateCartBadge();
    loadCart();
    
    // Add event listeners for category changes in modals
    const newCategorySelect = document.getElementById('newProductCategory');
    const editCategorySelect = document.getElementById('editProductCategory');
    
    if (newCategorySelect) {
        newCategorySelect.addEventListener('change', function() {
            const bouquetFields = document.getElementById('bouquetCustomizationFields');
            bouquetFields.style.display = this.value === 'Bouquet' ? 'block' : 'none';
        });
    }
    
    if (editCategorySelect) {
        editCategorySelect.addEventListener('change', function() {
            const bouquetFields = document.getElementById('editBouquetCustomizationFields');
            bouquetFields.style.display = this.value === 'Bouquet' ? 'block' : 'none';
        });
    }
}

// Navigation
function renderNavigation() {
    const navButtons = document.getElementById('navButtons');
    if (currentUser) {
        if (currentUser.role === 'admin') {
            navButtons.innerHTML = `
                <button class="btn btn-secondary" onclick="switchView('customer')">👥 Customer View</button>
                <button class="btn btn-primary" onclick="logout()">Logout (${currentUser.name})</button>
            `;
            switchView('admin');
            loadAdminData();
        } else {
            navButtons.innerHTML = `
                <button class="btn btn-secondary" onclick="openModal('cartModal'); renderCart()">
                    🛒 Cart <span class="cart-badge" id="cartBadge">0</span>
                </button>
                <button class="btn btn-primary" onclick="logout()">Logout (${currentUser.name})</button>
            `;
            switchView('customer');
        }
    } else {
        navButtons.innerHTML = `
            <button class="btn btn-secondary" onclick="openModal('loginModal')">Login</button>
            <button class="btn btn-primary" onclick="openModal('registerModal')">Register</button>
        `;
        switchView('customer');
    }
}

// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('flowerCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartBadge();
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('flowerCart', JSON.stringify(cart));
    updateCartBadge();
}

function switchView(view) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    if (view === 'admin') {
        document.getElementById('adminView').classList.add('active');
        renderDashboard();
    } else {
        document.getElementById('customerView').classList.add('active');
        renderProducts();
    }
}

// Authentication - Using AJAX calls
function login() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    fetch('api/login.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            currentUser = data.user;
            closeModal('loginModal');
            showNotification('Login successful!', 'success');
            renderNavigation();
            location.reload();
        } else {
            showNotification(data.message || 'Invalid credentials!', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Login failed. Please try again.', 'error');
    });
}

function register() {
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const phone = document.getElementById('regPhone').value;
    const barangay = document.getElementById('regAddress').value;
    const street = document.getElementById('regStreet').value;
    const password = document.getElementById('regPassword').value;
    
    if (!name || !email || !phone || !barangay || !street || !password) {
        showNotification('Please fill all fields!', 'error');
        return;
    }
    
    fetch('api/register.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, phone, barangay, street, password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            currentUser = data.user;
            closeModal('registerModal');
            showNotification('Registration successful!', 'success');
            renderNavigation();
            location.reload();
        } else {
            showNotification(data.message || 'Registration failed!', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Registration failed. Please try again.', 'error');
    });
}

// Function to update streets dropdown based on selected barangay
function updateStreets() {
    const barangaySelect = event ? event.target : document.getElementById('regAddress');
    const barangay = barangaySelect.value;
    
    const streetDropdown = document.getElementById('regStreet');
    if (!streetDropdown) return;
    
    const streets = phpPagadianLocations[barangay] || [];
    
    streetDropdown.innerHTML = '<option value="">Select street</option>';
    
    streets.forEach(street => {
        const option = document.createElement('option');
        option.value = street;
        option.textContent = street;
        streetDropdown.appendChild(option);
    });
}

function updateCheckoutStreets() {
    const barangaySelect = document.getElementById('checkoutBarangay');
    if (!barangaySelect) return;
    
    const barangay = barangaySelect.value;
    const streetDropdown = document.getElementById('checkoutStreet');
    
    if (!streetDropdown) return;
    
    const streets = phpPagadianLocations[barangay] || [];
    
    streetDropdown.innerHTML = '<option value="">Select street</option>';
    
    streets.forEach(street => {
        const option = document.createElement('option');
        option.value = street;
        option.textContent = street;
        streetDropdown.appendChild(option);
    });
}

function logout() {
    fetch('api/logout.php')
    .then(() => {
        currentUser = null;
        cart = [];
        localStorage.removeItem('flowerCart');
        closeModal('cartModal');
        renderNavigation();
        showNotification('Logged out successfully!', 'success');
        location.reload();
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Logout failed. Please try again.', 'error');
    });
}

// Products
function renderProducts(category = 'all') {
    const grid = document.getElementById('productGrid');
    
    let filteredProducts = products;
    if (category !== 'all') {
        filteredProducts = products.filter(p => p.category === category);
    }
    
    if (filteredProducts.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <div class="empty-state-icon">🔍</div>
                <h3>No products found in this category</h3>
                <p>Try selecting a different category</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = filteredProducts.map(p => `
        <div class="product-card">
            ${p.best_seller ? `<div class="best-seller-badge">🔥 Best Seller</div>` : ''}
            <div class="product-image">
                ${p.image ? `<img src="${p.image}" alt="${p.name}" class="product-image-img">` : `<div class="product-image-fallback">${p.icon}</div>`}
            </div>
            <div class="product-info">
                <div class="product-category" style="color: #ff6b9d; font-size: 12px; font-weight: 600; margin-bottom: 5px;">${p.category}</div>
                <div class="product-name">${p.name}</div>
                <div class="product-description">${p.description}</div>
                <div class="product-price">₱${parseFloat(p.price).toFixed(2)}</div>
                <div class="product-stock">📦 ${p.stock} in stock</div>
                <button class="btn btn-primary" onclick="viewProduct(${p.id})" style="width: 100%;">
                    View Details
                </button>
            </div>
        </div>
    `).join('');
}

function filterByCategory(category) {
    document.querySelectorAll('.category-tab').forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');
    renderProducts(category);
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput.value) {
        searchProducts(category);
    }
}

function searchProducts(category = 'all') {
    const search = document.getElementById('searchInput').value.toLowerCase();
    
    const activeCategory = document.querySelector('.category-tab.active');
    const currentCategory = activeCategory ? activeCategory.getAttribute('onclick').replace("filterByCategory('", "").replace("')", "") : 'all';
    
    let filtered = products;
    
    if (currentCategory !== 'all') {
        filtered = filtered.filter(p => p.category === currentCategory);
    }
    
    filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(search) || 
        p.description.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)
    );
    
    const grid = document.getElementById('productGrid');
    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <div class="empty-state-icon">🔍</div>
                <h3>No products found</h3>
                <p>Try searching with different keywords or select a different category</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = filtered.map(p => `
        <div class="product-card">
            ${p.best_seller ? `<div class="best-seller-badge">🔥 Best Seller</div>` : ''}
            <div class="product-image">
                ${p.image ? `<img src="${p.image}" alt="${p.name}" class="product-image-img">` : `<div class="product-image-fallback">${p.icon}</div>`}
            </div>
            <div class="product-info">
                <div class="product-category" style="color: #ff6b9d; font-size: 12px; font-weight: 600; margin-bottom: 5px;">${p.category}</div>
                <div class="product-name">${p.name}</div>
                <div class="product-description">${p.description}</div>
                <div class="product-price">₱${parseFloat(p.price).toFixed(2)}</div>
                <div class="product-stock">📦 ${p.stock} in stock</div>
                <button class="btn btn-primary" onclick="viewProduct(${p.id})" style="width: 100%;">
                    View Details
                </button>
            </div>
        </div>
    `).join('');
}

function viewProduct(id) {
    const product = products.find(p => p.id == id);
    const content = document.getElementById('productModalContent');
    
    const isBouquet = product.category === 'Bouquet';
    
    content.innerHTML = `
        <div class="product-image" style="height: 200px; margin-bottom: 20px;">
            ${product.image ? 
                `<img src="${product.image}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 10px;">` : 
                `<div style="font-size: 100px; display: flex; align-items: center; justify-content: center; height: 100%;">${product.icon}</div>`
            }
        </div>
        <h2 style="color: #ff6b9d; margin-bottom: 10px;">${product.name}</h2>
        <p style="color: #666; margin-bottom: 15px;">${product.description}</p>
        <div style="font-size: 28px; color: #ff6b9d; font-weight: 700; margin-bottom: 10px;">
            ₱${parseFloat(product.price).toFixed(2)}
        </div>
        <div style="color: #4CAF50; font-weight: 600; margin-bottom: 20px;">
            📦 ${product.stock} available
        </div>
        
        ${isBouquet ? getBouquetCustomizationHTML(product) : ''}
        
        <div class="quantity-control">
            <button class="quantity-btn" onclick="changeQuantity(-1)">-</button>
            <div class="quantity-display" id="quantityDisplay">1</div>
            <button class="quantity-btn" onclick="changeQuantity(1)">+</button>
        </div>
        
        ${isBouquet ? `<div id="customizationSummary" class="customization-summary" style="display: none;"></div>` : ''}
        
        <button class="btn btn-success" onclick="addToCart(${product.id})" style="width: 100%; margin-top: 20px;">
            🛒 Add to Cart
        </button>
    `;
    
    selectedQuantity = 1;
    document.getElementById('quantityDisplay').textContent = selectedQuantity;
    
    if (isBouquet) {
        initializeBouquetCustomization(product);
    }
    
    openModal('productModal');
}

function getBouquetCustomizationHTML(product) {
    const wrapperColors = product.wrapper_colors || [];
    const flowerCount = product.flower_count || 12;
    const flowerTypes = product.flower_types || [];
    
    return `
        <div class="customization-section">
            <div class="customization-title">🎨 Customize Your Bouquet</div>
            
            <div>
                <label style="font-weight: 600; margin-bottom: 8px; display: block;">Wrapper Color:</label>
                <div class="color-options" id="colorOptions">
                    ${wrapperColors.map((color, index) => `
                        <div class="color-option ${index === 0 ? 'selected' : ''}" 
                             style="background: ${getColorValue(color)}"
                             onclick="selectColor('${color}', this)"
                             data-color="${color}">
                            <div class="color-tooltip">${color}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div style="margin-top: 20px;">
                <label style="font-weight: 600; margin-bottom: 8px; display: block;">Number of Flowers:</label>
                <div class="flower-count-control">
                    <button class="quantity-btn" onclick="changeFlowerCount(-1, ${flowerCount})">-</button>
                    <div class="flower-count-display" id="flowerCountDisplay">${flowerCount}</div>
                    <button class="quantity-btn" onclick="changeFlowerCount(1, ${flowerCount})">+</button>
                </div>
            </div>
            
            <div style="margin-top: 20px;">
                <label style="font-weight: 600; margin-bottom: 8px; display: block;">Flower Types:</label>
                <div class="flower-types" id="flowerTypes">
                    ${flowerTypes.map((type, index) => `
                        <div class="flower-type-option ${index === 0 ? 'selected' : ''}" 
                             onclick="selectFlowerType('${type}', this)">
                            ${type}
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

function getColorValue(colorName) {
    const colorMap = {
        'Red': '#ff4444',
        'Pink': '#ff69b4',
        'White': '#ffffff',
        'Black': '#333333',
        'Purple': '#9370db',
        'Lavender': '#e6e6fa',
        'Blue': '#4169e1',
        'Navy': '#000080',
        'Gold': '#ffd700',
        'Silver': '#c0c0c0'
    };
    return colorMap[colorName] || '#cccccc';
}

function initializeBouquetCustomization(product) {
    const wrapperColors = product.wrapper_colors || [];
    const flowerTypes = product.flower_types || [];
    
    selectedColor = wrapperColors[0] || '';
    selectedFlowerCount = product.flower_count || 12;
    selectedFlowerTypes = [flowerTypes[0] || ''];
    updateCustomizationSummary(product);
}

function selectColor(color, element) {
    document.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('selected'));
    element.classList.add('selected');
    selectedColor = color;
    updateCustomizationSummary();
}

function changeFlowerCount(delta, defaultCount) {
    const minCount = Math.max(1, defaultCount - 5);
    const maxCount = defaultCount + 10;
    selectedFlowerCount = Math.max(minCount, Math.min(maxCount, selectedFlowerCount + delta));
    document.getElementById('flowerCountDisplay').textContent = selectedFlowerCount;
    updateCustomizationSummary();
}

function selectFlowerType(type, element) {
    if (element.classList.contains('selected')) {
        element.classList.remove('selected');
        selectedFlowerTypes = selectedFlowerTypes.filter(t => t !== type);
    } else {
        element.classList.add('selected');
        selectedFlowerTypes.push(type);
    }
    updateCustomizationSummary();
}

function updateCustomizationSummary(product) {
    const summaryElement = document.getElementById('customizationSummary');
    if (summaryElement) {
        summaryElement.innerHTML = `
            <h4>📋 Your Customization</h4>
            <div class="customization-details">
                <div><strong>Wrapper Color:</strong> ${selectedColor}</div>
                <div><strong>Number of Flowers:</strong> ${selectedFlowerCount}</div>
                <div><strong>Flower Types:</strong> ${selectedFlowerTypes.join(', ')}</div>
            </div>
        `;
        summaryElement.style.display = 'block';
    }
}

function changeQuantity(delta) {
    selectedQuantity = Math.max(1, selectedQuantity + delta);
    document.getElementById('quantityDisplay').textContent = selectedQuantity;
}

function addToCart(productId) {
    if (!currentUser) {
        closeModal('productModal');
        showNotification('Please login to add items to cart', 'error');
        openModal('loginModal');
        return;
    }
    
    const product = products.find(p => p.id == productId);
    
    if (selectedQuantity > product.stock) {
        showNotification('Not enough stock available!', 'error');
        return;
    }
    
    const isBouquet = product.category === 'Bouquet';
    const customization = isBouquet ? {
        wrapperColor: selectedColor,
        flowerCount: selectedFlowerCount,
        flowerTypes: selectedFlowerTypes
    } : null;
    
    const existingItemIndex = cart.findIndex(item => 
        item.product.id == productId && 
        JSON.stringify(item.customization) === JSON.stringify(customization)
    );
    
    if (existingItemIndex !== -1) {
        cart[existingItemIndex].quantity += selectedQuantity;
    } else {
        cart.push({
            product: product,
            quantity: selectedQuantity,
            customization: customization
        });
    }
    
    saveCart();
    closeModal('productModal');
    
    const message = isBouquet ? 
        `Added ${selectedQuantity} customized ${product.name} to cart!` :
        `Added ${selectedQuantity} ${product.name} to cart!`;
    
    showNotification(message, 'success');
    selectedQuantity = 1;
    
    if (isBouquet) {
        selectedColor = '';
        selectedFlowerCount = 0;
        selectedFlowerTypes = [];
    }
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (badge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = totalItems;
    }
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const checkoutSection = document.getElementById('checkoutSection');
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🛒</div>
                <h3>Your cart is empty</h3>
                <p>Add some beautiful flowers to your cart!</p>
            </div>
        `;
        checkoutSection.innerHTML = '';
        return;
    }
    
    cartItems.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">
                    ${item.product.image ? 
                        `<img src="${item.product.image}" alt="${item.product.name}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 5px; margin-right: 10px; vertical-align: middle;">` : 
                        item.product.icon
                    } ${item.product.name}
                </div>
                ${item.customization ? `
                    <div class="customization-details" style="font-size: 12px; color: #666; margin: 5px 0;">
                        <div><strong>Wrapper:</strong> ${item.customization.wrapperColor}</div>
                        <div><strong>Flowers:</strong> ${item.customization.flowerCount} ${item.customization.flowerTypes.join(', ')}</div>
                    </div>
                ` : ''}
                <div>Quantity: ${item.quantity}</div>
                <div class="cart-item-price">₱${(parseFloat(item.product.price) * item.quantity).toFixed(2)}</div>
            </div>
            <button class="btn btn-danger btn-sm" onclick="removeFromCart(${index})">Remove</button>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (parseFloat(item.product.price) * item.quantity), 0);
    
    const barangayOptions = barangays.map(barangay => 
        `<option value="${barangay}" ${currentUser && currentUser.barangay === barangay ? 'selected' : ''}>${barangay}</option>`
    ).join('');
    
    checkoutSection.innerHTML = `
        <div class="cart-total">
            <h3>Total: ₱${total.toFixed(2)}</h3>
        </div>
        
        <div class="checkout-form">
            <h4 style="color: #ff6b9d; margin-bottom: 15px; border-bottom: 2px solid #ff6b9d; padding-bottom: 10px;">📦 Delivery Information</h4>
            
            <div class="form-group">
                <label>📱 Phone Number</label>
                <input type="tel" id="checkoutPhone" placeholder="Enter your phone number" value="${currentUser.phone || ''}">
            </div>
            
            <div class="form-group">
                <label>📍 Delivery Barangay</label>
                <select id="checkoutBarangay" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px;">
                    <option value="">Select your barangay</option>
                    ${barangayOptions}
                </select>
            </div>
            
            <div class="form-group">
                <label>📍 Exact Street/Location</label>
                <select id="checkoutStreet" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px;">
                    <option value="">Select street</option>
                    ${currentUser && currentUser.barangay ? 
                        phpPagadianLocations[currentUser.barangay].map(street => 
                            `<option value="${street}" ${currentUser.street === street ? 'selected' : ''}>${street}</option>`
                        ).join('') : ''
                    }
                </select>
            </div>
            
            <div class="form-group">
                <label>📍 House Number/Building Name</label>
                <input type="text" id="checkoutHouseNumber" placeholder="e.g., 123, Villa Maria, Apartment 5B">
                <small style="color: #666; font-size: 12px;">Enter house number, building name, or apartment unit</small>
            </div>
            
            <h4 style="color: #ff6b9d; margin: 20px 0 15px 0; border-bottom: 2px solid #ff6b9d; padding-bottom: 10px;">💳 Payment Method</h4>
            
            <div class="form-group">
                <select id="checkoutPaymentMethod" style="width: 100%; padding: 12px; border: 2px solid #ffd1e0; border-radius: 8px;">
                    <option value="">Select Payment Method</option>
                    <option value="Cash on Delivery">💵 Cash on Delivery</option>
                    <option value="GCash">📱 GCash</option>
                    <option value="Credit Card">💳 Credit Card</option>
                    <option value="Bank Transfer">🏦 Bank Transfer</option>
                </select>
            </div>
            
            <h4 style="color: #ff6b9d; margin: 20px 0 15px 0; border-bottom: 2px solid #ff6b9d; padding-bottom: 10px;">💌 Add a Message/Card</h4>
            
            <div class="form-group">
                <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                    <input type="checkbox" id="addMessageCheckbox" onchange="toggleMessageSection()">
                    <span>Add a personalized message or greeting card</span>
                </label>
            </div>
            
            <div id="messageSection" style="display: none; margin-top: 15px;">
                <div class="form-group">
                    <label>How would you like to create your message?</label>
                    <div style="display: flex; gap: 15px; margin-top: 10px;">
                        <label style="display: flex; align-items: center; gap: 5px; cursor: pointer;">
                            <input type="radio" name="messageType" value="own" checked onchange="toggleMessageInput()">
                            <span>✍️ Write my own</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 5px; cursor: pointer;">
                            <input type="radio" name="messageType" value="ai" onchange="toggleMessageInput()">
                            <span>🤖 AI Generate</span>
                        </label>
                    </div>
                </div>
                
                <div id="ownMessageSection">
                    <div class="form-group">
                        <label>Your Message</label>
                        <textarea id="checkoutMessage" rows="4" placeholder="Write your heartfelt message here..."></textarea>
                    </div>
                </div>
                
                <div id="aiMessageSection" style="display: none;">
                    <div class="form-group">
                        <label>Select Occasion</label>
                        <select id="aiOccasion" onchange="generateAIMessage()" style="width: 100%; padding: 12px; border: 2px solid #ffd1e0; border-radius: 8px;">
                            <option value="">Select an occasion</option>
                            <option value="anniversary">💑 Anniversary</option>
                            <option value="birthday">🎂 Birthday</option>
                            <option value="love">💖 Love & Romance</option>
                            <option value="getWell">🤒 Get Well Soon</option>
                            <option value="congratulations">🎉 Congratulations</option>
                            <option value="thankYou">🙏 Thank You</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>AI Generated Message</label>
                        <textarea id="aiGeneratedMessage" rows="4" placeholder="Select an occasion to generate a message..." readonly></textarea>
                    </div>
                    
                    <button type="button" class="btn btn-secondary" onclick="generateAIMessage()" style="width: 100%; margin-bottom: 10px;">
                        🔄 Generate New Message
                    </button>
                    
                    <div class="form-group">
                        <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                            <input type="checkbox" id="useAIMessage">
                            <span>Use this AI generated message</span>
                        </label>
                    </div>
                </div>
            </div>
            
            <button class="btn btn-success" onclick="processCheckout()" style="width: 100%; margin-top: 20px;">
                💳 Complete Order
            </button>
        </div>
    `;
    
    // Add event listener for barangay selection AFTER the HTML is rendered
    setTimeout(() => {
        const barangaySelect = document.getElementById('checkoutBarangay');
        if (barangaySelect) {
            barangaySelect.addEventListener('change', updateCheckoutStreets);
        }
    }, 100);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
    showNotification('Item removed from cart', 'success');
}

function toggleMessageSection() {
    const messageSection = document.getElementById('messageSection');
    const checkbox = document.getElementById('addMessageCheckbox');
    messageSection.style.display = checkbox.checked ? 'block' : 'none';
}

function toggleMessageInput() {
    const ownMessageSection = document.getElementById('ownMessageSection');
    const aiMessageSection = document.getElementById('aiMessageSection');
    const messageType = document.querySelector('input[name="messageType"]:checked').value;
    
    if (messageType === 'own') {
        ownMessageSection.style.display = 'block';
        aiMessageSection.style.display = 'none';
    } else {
        ownMessageSection.style.display = 'none';
        aiMessageSection.style.display = 'block';
    }
}

function generateAIMessage() {
    const occasion = document.getElementById('aiOccasion').value;
    const messageField = document.getElementById('aiGeneratedMessage');
    
    if (!occasion) {
        showNotification('Please select an occasion first', 'error');
        return;
    }
    
    const templates = aiMessageTemplates[occasion];
    if (templates && templates.length > 0) {
        const randomIndex = Math.floor(Math.random() * templates.length);
        messageField.value = templates[randomIndex];
        showNotification('AI message generated!', 'success');
    }
}

function processCheckout() {
    if (!currentUser || cart.length === 0) return;
    
    const phone = document.getElementById('checkoutPhone').value;
    const barangay = document.getElementById('checkoutBarangay').value;
    const street = document.getElementById('checkoutStreet').value;
    const houseNumber = document.getElementById('checkoutHouseNumber').value;
    const paymentMethod = document.getElementById('checkoutPaymentMethod').value;
    const addMessage = document.getElementById('addMessageCheckbox').checked;
    
    if (!phone) {
        showNotification('Please enter your phone number', 'error');
        return;
    }
    
    if (!barangay) {
        showNotification('Please select your barangay', 'error');
        return;
    }
    
    if (!street) {
        showNotification('Please select your street', 'error');
        return;
    }
    
    if (!houseNumber) {
        showNotification('Please enter your house number/building name', 'error');
        return;
    }
    
    if (!paymentMethod) {
        showNotification('Please select a payment method', 'error');
        return;
    }
    
    let finalMessage = '';
    if (addMessage) {
        const messageType = document.querySelector('input[name="messageType"]:checked').value;
        
        if (messageType === 'own') {
            finalMessage = document.getElementById('checkoutMessage').value;
        } else {
            const useAIMessage = document.getElementById('useAIMessage').checked;
            if (useAIMessage) {
                finalMessage = document.getElementById('aiGeneratedMessage').value;
            } else {
                showNotification('Please use the AI generated message or switch to writing your own', 'error');
                return;
            }
        }
        
        if (!finalMessage.trim()) {
            showNotification('Please write or generate a message', 'error');
            return;
        }
    }
    
    const orderData = {
        userId: currentUser.id,
        items: cart.map(item => ({
            product_id: item.product.id,
            quantity: item.quantity,
            price: item.product.price,
            wrapper_color: item.customization?.wrapperColor || null,
            flower_count: item.customization?.flowerCount || null,
            flower_types: item.customization?.flowerTypes || null
        })),
        total: cart.reduce((sum, item) => sum + (parseFloat(item.product.price) * item.quantity), 0),
        phone: phone,
        barangay: barangay,
        street: street,
        house_number: houseNumber,
        payment_method: paymentMethod,
        message: finalMessage
    };
    
    fetch('api/checkout.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            cart = [];
            localStorage.removeItem('flowerCart');
            updateCartBadge();
            closeModal('cartModal');
            showNotification('Order placed successfully!', 'success');
            renderProducts();
            
            if (currentUser.role === 'admin') {
                renderDashboard();
            }
        } else {
            showNotification(data.message || 'Order failed!', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Checkout failed. Please try again.', 'error');
    });
}

function showSection(section) {
    document.querySelectorAll('#customerView .tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    if (section === 'products') {
        document.getElementById('productsSection').style.display = 'block';
        document.getElementById('myOrdersSection').style.display = 'none';
    } else if (section === 'myOrders') {
        document.getElementById('productsSection').style.display = 'none';
        document.getElementById('myOrdersSection').style.display = 'block';
        renderCustomerOrders();
    }
}

function renderCustomerOrders() {
    const container = document.getElementById('customerOrdersList');
    
    if (!currentUser) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🔐</div>
                <h3>Please login to view orders</h3>
            </div>
        `;
        return;
    }
    
    fetch(`api/get_orders.php?user_id=${currentUser.id}`)
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            const userOrders = data.orders;
            
            if (userOrders.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">📦</div>
                        <h3>No orders yet</h3>
                        <p>Start shopping to place your first order!</p>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = userOrders.map(order => `
                <div class="order-card">
                    <div class="order-header">
                        <div class="order-id">Order #${order.id}</div>
                        <div class="order-status status-${order.status.toLowerCase()}">${order.status}</div>
                    </div>
                    <div class="order-details">
                        <div><strong>Date:</strong> ${new Date(order.created_at).toLocaleString()}</div>
                        <div><strong>Phone:</strong> ${order.phone}</div>
                        <div><strong>Payment Method:</strong> ${order.payment_method}</div>
                        <div><strong>Delivery Address:</strong> ${order.house_number}, ${order.street}, ${order.barangay}, Pagadian City</div>
                        <div><strong>Items:</strong></div>
                        <ul style="margin-left: 20px; margin-top: 5px;">
                            ${order.items.map(item => `
                                <li>
                                    ${item.product_image ? 
                                        `<img src="${item.product_image}" alt="${item.product_name}" style="width: 20px; height: 20px; object-fit: cover; border-radius: 3px; margin-right: 5px; vertical-align: middle;">` : 
                                        item.product_icon || '🌸'
                                    } ${item.product_name} × ${item.quantity} - ₱${(parseFloat(item.price) * item.quantity).toFixed(2)}
                                    ${item.wrapper_color ? `
                                        <br><small style="color: #666;">
                                            <strong>Customization:</strong> ${item.wrapper_color} wrapper, 
                                            ${item.flower_count} flowers, 
                                            ${item.flower_types}
                                        </small>
                                    ` : ''}
                                </li>
                            `).join('')}
                        </ul>
                        <div style="margin-top: 10px;"><strong>Total:</strong> ₱${parseFloat(order.total).toFixed(2)}</div>
                        ${order.message ? `
                            <div style="margin-top: 10px;">
                                <strong>Message:</strong> 
                                <div style="background: #f8f9fa; padding: 10px; border-radius: 5px; margin-top: 5px; font-style: italic;">
                                    "${order.message}"
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">❌</div>
                    <h3>Error loading orders</h3>
                    <p>${data.message}</p>
                </div>
            `;
        }
    })
    .catch(error => {
        console.error('Error:', error);
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">❌</div>
                <h3>Error loading orders</h3>
                <p>Please try again later</p>
            </div>
        `;
    });
}

// Admin Dashboard
function showAdminSection(section) {
    document.querySelectorAll('#adminView .tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    document.querySelectorAll('#adminView .section').forEach(s => s.style.display = 'none');
    
    if (section === 'dashboard') {
        document.getElementById('dashboardSection').style.display = 'block';
        renderDashboard();
    } else if (section === 'orders') {
        document.getElementById('ordersSection').style.display = 'block';
        renderAdminOrders();
    } else if (section === 'inventory') {
        document.getElementById('inventorySection').style.display = 'block';
        renderInventory();
    }
}

function loadAdminData() {
    renderDashboard();
    renderInventory();
}

function renderDashboard() {
    const stats = document.getElementById('dashboardStats');
    
    fetch('api/admin_stats.php')
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            stats.innerHTML = `
                <div class="stat-card">
                    <div class="stat-icon">💰</div>
                    <div class="stat-value">₱${parseFloat(data.total_revenue || 0).toFixed(2)}</div>
                    <div class="stat-label">Total Revenue</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">📦</div>
                    <div class="stat-value">${data.total_orders || 0}</div>
                    <div class="stat-label">Total Orders</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">🌸</div>
                    <div class="stat-value">${data.total_products || 0}</div>
                    <div class="stat-label">Products</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">⚠️</div>
                    <div class="stat-value">${data.low_stock || 0}</div>
                    <div class="stat-label">Low Stock Items</div>
                </div>
            `;
        } else {
            stats.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">❌</div>
                    <h3>Error loading dashboard</h3>
                </div>
            `;
        }
    })
    .catch(error => {
        console.error('Error:', error);
        stats.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">❌</div>
                <h3>Error loading dashboard</h3>
            </div>
        `;
    });
}

function renderAdminOrders() {
    const container = document.getElementById('adminOrdersList');
    
    fetch('api/admin_orders.php')
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            const orders = data.orders;
            
            if (orders.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">📦</div>
                        <h3>No orders yet</h3>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = orders.map(order => `
                <div class="order-card">
                    <div class="order-header">
                        <div class="order-id">Order #${order.id}</div>
                        <div class="order-status status-${order.status.toLowerCase()}">${order.status}</div>
                    </div>
                    <div class="order-details">
                        <div><strong>Customer:</strong> ${order.customer_name}</div>
                        <div><strong>Phone:</strong> ${order.phone}</div>
                        <div><strong>Payment Method:</strong> ${order.payment_method}</div>
                        <div><strong>Date:</strong> ${new Date(order.created_at).toLocaleString()}</div>
                        <div><strong>Delivery Address:</strong> ${order.house_number}, ${order.street}, ${order.barangay}, Pagadian City</div>
                        <div><strong>Items:</strong></div>
                        <ul style="margin-left: 20px; margin-top: 5px;">
                            ${order.items.map(item => `
                                <li>
                                    ${item.product_image ? 
                                        `<img src="${item.product_image}" alt="${item.product_name}" style="width: 20px; height: 20px; object-fit: cover; border-radius: 3px; margin-right: 5px; vertical-align: middle;">` : 
                                        item.product_icon || '🌸'
                                    } ${item.product_name} × ${item.quantity} - ₱${(parseFloat(item.price) * item.quantity).toFixed(2)}
                                    ${item.wrapper_color ? `
                                        <br><small style="color: #666;">
                                            <strong>Customization:</strong> ${item.wrapper_color} wrapper, 
                                            ${item.flower_count} flowers, 
                                            ${item.flower_types}
                                        </small>
                                    ` : ''}
                                </li>
                            `).join('')}
                        </ul>
                        <div style="margin-top: 10px;"><strong>Total:</strong> ₱${parseFloat(order.total).toFixed(2)}</div>
                        ${order.message ? `
                            <div style="margin-top: 10px;">
                                <strong>Message:</strong> 
                                <div style="background: #f8f9fa; padding: 10px; border-radius: 5px; margin-top: 5px; font-style: italic;">
                                    "${order.message}"
                                </div>
                            </div>
                        ` : ''}
                    </div>
                    <div class="action-btns" style="margin-top: 15px;">
                        ${order.status === 'Pending' ? `
                            <button class="btn btn-primary btn-sm" onclick="updateOrderStatus(${order.id}, 'Processing')">
                                Confirm Order
                            </button>
                        ` : ''}
                        ${order.status === 'Processing' ? `
                            <button class="btn btn-success btn-sm" onclick="updateOrderStatus(${order.id}, 'Completed')">
                                Mark as Completed
                            </button>
                        ` : ''}
                        ${order.status !== 'Cancelled' ? `
                            <button class="btn btn-danger btn-sm" onclick="updateOrderStatus(${order.id}, 'Cancelled')">
                                Cancel Order
                            </button>
                        ` : ''}
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">❌</div>
                    <h3>Error loading orders</h3>
                    <p>${data.message}</p>
                </div>
            `;
        }
    })
    .catch(error => {
        console.error('Error:', error);
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">❌</div>
                <h3>Error loading orders</h3>
                <p>Please try again later</p>
            </div>
        `;
    });
}

function updateOrderStatus(orderId, newStatus) {
    fetch('api/update_order_status.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ order_id: orderId, status: newStatus })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification(`Order #${orderId} updated to ${newStatus}`, 'success');
            renderAdminOrders();
            renderDashboard();
        } else {
            showNotification(data.message || 'Update failed!', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Update failed. Please try again.', 'error');
    });
}

function renderInventory() {
    const container = document.getElementById('inventoryTable');
    
    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Product Image</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Best Seller</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${products.map(p => `
                    <tr>
                        <td>
                            ${p.image ? 
                                `<img src="${p.image}" alt="${p.name}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 5px;">` : 
                                `<div style="font-size: 24px;">${p.icon}</div>`
                            }
                        </td>
                        <td>${p.name}</td>
                        <td>${p.category}</td>
                        <td>₱${parseFloat(p.price).toFixed(2)}</td>
                        <td style="color: ${p.stock < 5 ? '#f44336' : '#4CAF50'}; font-weight: 600;">
                            ${p.stock} ${p.stock < 5 ? '⚠️' : ''}
                        </td>
                        <td style="text-align: center;">
                            ${p.best_seller ? '🔥' : ''}
                        </td>
                        <td>
                            <div class="action-btns">
                                <button class="btn btn-primary btn-sm" onclick="showEditProductModal(${p.id})">
                                    Edit
                                </button>
                                <button class="btn btn-danger btn-sm" onclick="deleteProduct(${p.id})">
                                    Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function showAddProductModal() {
    document.getElementById('newProductName').value = '';
    document.getElementById('newProductDesc').value = '';
    document.getElementById('newProductPrice').value = '';
    document.getElementById('newProductStock').value = '';
    document.getElementById('newProductCategory').value = 'Fresh Flowers';
    document.getElementById('newProductImage').value = '';
    document.getElementById('newProductBestSeller').checked = false;
    
    document.getElementById('newProductWrapperColors').value = '';
    document.getElementById('newProductFlowerCount').value = '';
    document.getElementById('newProductFlowerTypes').value = '';
    document.getElementById('bouquetCustomizationFields').style.display = 'none';
    
    openModal('addProductModal');
}

function addProduct() {
    const name = document.getElementById('newProductName').value;
    const desc = document.getElementById('newProductDesc').value;
    const price = parseFloat(document.getElementById('newProductPrice').value);
    const stock = parseInt(document.getElementById('newProductStock').value);
    const category = document.getElementById('newProductCategory').value;
    const image = document.getElementById('newProductImage').value;
    const bestSeller = document.getElementById('newProductBestSeller').checked;
    
    if (!name || !desc || !price || !stock) {
        showNotification('Please fill all required fields!', 'error');
        return;
    }
    
    const icons = {
        'Fresh Flowers': '🌹',
        'Satin Flowers': '🎀',
        'Key Chain': '🔑',
        'Graduation Lei': '🌺',
        'Tulips Flower': '🌷',
        'Bouquet': '💐'
    };
    
    const productData = {
        name, 
        description: desc, 
        price, 
        stock, 
        category,
        icon: icons[category],
        image: image || null,
        best_seller: bestSeller
    };
    
    if (category === 'Bouquet') {
        const wrapperColors = document.getElementById('newProductWrapperColors').value.split(',').map(c => c.trim()).filter(c => c);
        const flowerCount = parseInt(document.getElementById('newProductFlowerCount').value) || 12;
        const flowerTypes = document.getElementById('newProductFlowerTypes').value.split(',').map(t => t.trim()).filter(t => t);
        
        productData.wrapper_colors = wrapperColors.length > 0 ? wrapperColors : ['White', 'Pink', 'Red'];
        productData.flower_count = flowerCount;
        productData.flower_types = flowerTypes.length > 0 ? flowerTypes : ['Roses', 'Baby Breath'];
    }
    
    fetch('api/add_product.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            closeModal('addProductModal');
            showNotification('Product added successfully!', 'success');
            location.reload();
        } else {
            showNotification(data.message || 'Add product failed!', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Add product failed. Please try again.', 'error');
    });
}

function showEditProductModal(id) {
    const product = products.find(p => p.id == id);
    
    document.getElementById('editProductId').value = product.id;
    document.getElementById('editProductName').value = product.name;
    document.getElementById('editProductDesc').value = product.description;
    document.getElementById('editProductPrice').value = product.price;
    document.getElementById('editProductStock').value = product.stock;
    document.getElementById('editProductCategory').value = product.category;
    document.getElementById('editProductImage').value = product.image || '';
    document.getElementById('editProductBestSeller').checked = product.best_seller || false;
    
    const bouquetFields = document.getElementById('editBouquetCustomizationFields');
    if (bouquetFields) {
        bouquetFields.style.display = product.category === 'Bouquet' ? 'block' : 'none';
        
        if (product.category === 'Bouquet') {
            document.getElementById('editProductWrapperColors').value = product.wrapper_colors ? product.wrapper_colors.join(', ') : '';
            document.getElementById('editProductFlowerCount').value = product.flower_count || 12;
            document.getElementById('editProductFlowerTypes').value = product.flower_types ? product.flower_types.join(', ') : '';
        }
    }
    
    openModal('editProductModal');
}

function updateProduct() {
    const id = parseInt(document.getElementById('editProductId').value);
    
    const productData = {
        id: id,
        name: document.getElementById('editProductName').value,
        description: document.getElementById('editProductDesc').value,
        price: parseFloat(document.getElementById('editProductPrice').value),
        stock: parseInt(document.getElementById('editProductStock').value),
        category: document.getElementById('editProductCategory').value,
        image: document.getElementById('editProductImage').value || null,
        best_seller: document.getElementById('editProductBestSeller').checked
    };
    
    const icons = {
        'Fresh Flowers': '🌹',
        'Satin Flowers': '🎀',
        'Key Chain': '🔑',
        'Graduation Lei': '🌺',
        'Tulips Flower': '🌷',
        'Bouquet': '💐'
    };
    productData.icon = icons[productData.category];
    
    if (productData.category === 'Bouquet') {
        const wrapperColors = document.getElementById('editProductWrapperColors').value.split(',').map(c => c.trim()).filter(c => c);
        const flowerCount = parseInt(document.getElementById('editProductFlowerCount').value) || 12;
        const flowerTypes = document.getElementById('editProductFlowerTypes').value.split(',').map(t => t.trim()).filter(t => t);
        
        productData.wrapper_colors = wrapperColors.length > 0 ? wrapperColors : ['White', 'Pink', 'Red'];
        productData.flower_count = flowerCount;
        productData.flower_types = flowerTypes.length > 0 ? flowerTypes : ['Roses', 'Baby Breath'];
    }
    
    fetch('api/update_product.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            closeModal('editProductModal');
            showNotification('Product updated successfully!', 'success');
            location.reload();
        } else {
            showNotification(data.message || 'Update product failed!', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Update product failed. Please try again.', 'error');
    });
}

function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        fetch('api/delete_product.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ id: id })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showNotification('Product deleted successfully!', 'success');
                location.reload();
            } else {
                showNotification(data.message || 'Delete product failed!', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Delete product failed. Please try again.', 'error');
        });
    }
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function switchToRegister() {
    closeModal('loginModal');
    openModal('registerModal');
}

function switchToLogin() {
    closeModal('registerModal');
    openModal('loginModal');
}

// Notification
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div style="font-weight: 600; margin-bottom: 5px;">
            ${type === 'success' ? '✅ Success' : '❌ Error'}
        </div>
        <div>${message}</div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize on load
window.onload = init;