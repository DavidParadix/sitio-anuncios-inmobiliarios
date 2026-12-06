<?php
require_once __DIR__ . '/config.php';
header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);
$propertyId = trim($input['propertyId'] ?? '');
$planId     = trim($input['planId'] ?? '');
$userId     = trim($input['userId'] ?? '');

if (!$propertyId || !$planId || !$userId) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Datos incompletos.']);
    exit;
}

$fsToken = getFirestoreAccessToken();
if (!$fsToken) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error de autenticación interna con Firebase.']);
    exit;
}

// 1. Consultar el precio real del plan en Firestore
$planDoc = firestoreGetDoc("plans/$planId", $fsToken);
if (!$planDoc) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Plan no encontrado.']);
    exit;
}

$fields = $planDoc['fields'] ?? [];
$priceUsd = (float)($fields['price']['doubleValue'] ?? $fields['price']['integerValue'] ?? 0);
$planName = $fields['name']['stringValue'] ?? 'Plan Destacado';

if ($priceUsd <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'El plan seleccionado no requiere pago.']);
    exit;
}

// PayPhone trabaja en centavos (ej: $10.00 = 1000)
$amountCents = (int) round($priceUsd * 100);
// clientTransactionId único (máx 15-50 caracteres según PayPhone)
$clientTxId = substr("PROP_" . $propertyId . "_" . time(), 0, 45);

// 2. Guardar registro de pago pendiente en Firestore: payments/{clientTxId}
firestorePatchDoc("payments/$clientTxId", [
    'propertyId'          => ['stringValue' => $propertyId],
    'planId'              => ['stringValue' => $planId],
    'userId'              => ['stringValue' => $userId],
    'amountUsd'           => ['doubleValue' => $priceUsd],
    'status'              => ['stringValue' => 'pending'],
    'clientTransactionId' => ['stringValue' => $clientTxId]
], $fsToken);

// 3. Llamar a PayPhone Prepare
$payload = [
    'amount'              => $amountCents,
    'amountWithoutTax'    => $amountCents,
    'amountWithTax'       => 0,
    'tax'                 => 0,
    'service'             => 0,
    'tip'                 => 0,
    'currency'            => 'USD',
    'clientTransactionId' => $clientTxId,
    'storeId'             => PAYPHONE_STORE_ID,
    'reference'           => "Anuncio Inmobiliario - $planName",
    'responseUrl'         => FRONTEND_RETURN_URL,
    'cancellationUrl'     => FRONTEND_RETURN_URL
];

$ch = curl_init(PAYPHONE_PREPARE_URL);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        "Authorization: Bearer " . PAYPHONE_TOKEN,
        "Content-Type: application/json"
    ],
    CURLOPT_POSTFIELDS => json_encode($payload)
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$ppData = json_decode($response, true);

if ($httpCode === 200 && !empty($ppData['payWithCard'])) {
    echo json_encode([
        'success'             => true,
        'payWithCardUrl'      => $ppData['payWithCard'],
        'clientTransactionId' => $clientTxId
    ]);
} else {
    http_response_code(502);
    echo json_encode([
        'success' => false,
        'message' => 'Error al generar orden en PayPhone.',
        'debug'   => $ppData
    ]);
}
