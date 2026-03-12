<?php
// Configuration for Database and API
define('DB_HOST', 'localhost');
define('DB_NAME', 'couple_restorer');
define('DB_USER', 'root');
define('DB_PASS', '');

define('GEMINI_API_KEY', 'YOUR_GEMINI_API_KEY_HERE');

// Database Connection
try {
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME, DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    // In a real app, handle this more gracefully
    // die("Connection failed: " . $e->getMessage());
}

// Helper to call Gemini API
function callGemini($payload) {
    $url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=" . GEMINI_API_KEY;
    
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    
    if ($httpCode !== 200) {
        throw new Exception("API Error: " . $response);
    }
    
    curl_close($ch);
    return json_decode($response, true);
}
?>
