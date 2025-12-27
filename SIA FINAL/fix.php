<?php
// fix.php - Run this to fix XAMPP setup
echo "<h1>XAMPP Flower Shop Setup Fix</h1>";

// Check current directory
echo "Current directory: " . __DIR__ . "<br>";
echo "Checking XAMPP htdocs location...<br>";

// Check if we're in htdocs
$is_in_htdocs = strpos(__DIR__, 'xampp\htdocs') !== false || 
                strpos(__DIR__, 'xampp/htdocs') !== false;

if ($is_in_htdocs) {
    echo "✓ Good! Files are in htdocs<br>";
} else {
    echo "✗ Warning: Files might not be in htdocs<br>";
    echo "Move files to: C:\\xampp\\htdocs\\flower-shop\\<br>";
}

// List files
echo "<h3>Files in current directory:</h3>";
$files = scandir('.');
foreach ($files as $file) {
    if ($file != '.' && $file != '..') {
        $type = is_dir($file) ? '[DIR]' : '[FILE]';
        echo "$type $file<br>";
    }
}

// Create .htaccess if not exists
if (!file_exists('.htaccess')) {
    $htaccess = 'DirectoryIndex flower.php index.php index.html';
    file_put_contents('.htaccess', $htaccess);
    echo "<br>✓ Created .htaccess file";
}

// Create a test index.php for easier access
if (!file_exists('index.php')) {
    $index_content = '<?php
// Redirect to flower.php
header("Location: flower.php");
exit();
?>';
    file_put_contents('index.php', $index_content);
    echo "<br>✓ Created index.php redirect";
}

echo "<h2>Access URLs:</h2>";
echo "1. <a href='flower.php'>http://localhost/flower-shop/flower.php</a><br>";
echo "2. <a href='.'>http://localhost/flower-shop/</a> (if you have index.php)<br>";

echo "<h2>Checklist:</h2>";
echo "✓ 1. XAMPP Control Panel: Apache is running (green)<br>";
echo "✓ 2. XAMPP Control Panel: MySQL is running (green)<br>";
echo "✓ 3. Files are in: C:\\xampp\\htdocs\\flower-shop\\<br>";
echo "✓ 4. Database created (run the SQL file in phpMyAdmin)<br>";

// Check if XAMPP is running
echo "<h2>XAMPP Status:</h2>";
exec('tasklist | findstr "httpd.exe"', $apache_output);
exec('tasklist | findstr "mysqld.exe"', $mysql_output);

if (!empty($apache_output)) {
    echo "✓ Apache is running<br>";
} else {
    echo "✗ Apache is NOT running - Start it from XAMPP Control Panel<br>";
}

if (!empty($mysql_output)) {
    echo "✓ MySQL is running<br>";
} else {
    echo "✗ MySQL is NOT running - Start it from XAMPP Control Panel<br>";
}
?>