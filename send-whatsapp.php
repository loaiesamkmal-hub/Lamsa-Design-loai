<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method Not Allowed'], JSON_UNESCAPED_UNICODE);
    exit;
}

/*
 * IMPORTANT:
 * A browser cannot silently send a WhatsApp message to your phone.
 * This endpoint is the private server-side layer.
 *
 * Configure these values on your hosting server:
 *   WHATSAPP_API_URL
 *   WHATSAPP_ACCESS_TOKEN
 *   WHATSAPP_TO
 *
 * The receiving number must be a WhatsApp recipient supported by your
 * chosen WhatsApp Business/Cloud API setup. Do NOT put the access token
 * in script.js or any public HTML file.
 */

$apiUrl = getenv('WHATSAPP_API_URL') ?: '';
$accessToken = getenv('WHATSAPP_ACCESS_TOKEN') ?: '';
$to = getenv('WHATSAPP_TO') ?: '';

if (!$apiUrl || !$accessToken || !$to) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'إعدادات واتساب على السيرفر غير مكتملة.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw ?: '', true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'بيانات الطلب غير صحيحة.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$name = trim((string)($data['name'] ?? ''));
$email = trim((string)($data['email'] ?? ''));
$brand = trim((string)($data['brand'] ?? ''));
$services = $data['services'] ?? [];
$projectSize = trim((string)($data['projectSize'] ?? 'غير محدد'));
$message = trim((string)($data['message'] ?? ''));

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'من فضلك اكتب الاسم والإيميل بشكل صحيح.'], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!is_array($services)) {
    $services = [];
}

$servicesText = $services ? implode(' - ', array_map('strval', $services)) : 'غير محدد';

$text = "السلام عليكم، وصل طلب تصميم جديد من الموقع.\n\n"
      . "👤 الاسم: {$name}\n"
      . "📧 الإيميل: {$email}\n"
      . "🏢 اسم البراند: {$brand}\n"
      . "🎨 الخدمة: {$servicesText}\n"
      . "📦 حجم المشروع: {$projectSize}\n"
      . "📝 تفاصيل المشروع: {$message}";

$payload = json_encode([
    'messaging_product' => 'whatsapp',
    'to' => $to,
    'type' => 'text',
    'text' => [
        'preview_url' => false,
        'body' => $text
    ]
], JSON_UNESCAPED_UNICODE);

$ch = curl_init($apiUrl);
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_HTTPHEADER => [
        'Authorization: Bearer ' . $accessToken,
        'Content-Type: application/json',
        'Content-Length: ' . strlen($payload)
    ],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 20,
]);

$response = curl_exec($ch);
$httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($response === false || $curlError || $httpCode < 200 || $httpCode >= 300) {
    error_log('WhatsApp send failed: HTTP ' . $httpCode . ' ' . $curlError . ' ' . (string)$response);
    http_response_code(502);
    echo json_encode([
        'success' => false,
        'message' => 'تعذر إرسال الطلب حاليًا.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode(['success' => true], JSON_UNESCAPED_UNICODE);
