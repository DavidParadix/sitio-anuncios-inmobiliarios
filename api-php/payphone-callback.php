<?php
require_once __DIR__ . '/config.php';
header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);
$transactionId       = (int)($input['id'] ?? 0);
$clientTransactionId = trim($input['clientTransactionId'] ?? '');

if ($transactionId <= 0 || !$clientTransactionId) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Parámetros inválidos.']);
    exit;
}

// 1. Confirmar transacción directamente con PayPhone
$ch = curl_init(PAYPHONE_CONFIRM_URL);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        "Authorization: Bearer " . PAYPHONE_TOKEN,
        "Content-Type: application/json"
    ],
    CURLOPT_POSTFIELDS => json_encode([
        'id'                  => $transactionId,
        'clientTxId'          => $clientTransactionId
    ])
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$confirmData = json_decode($response, true);

// En PayPhone V2/Confirm: statusCode === 3 y transactionStatus === 'Approved'
$isApproved = ($httpCode === 200) && (($confirmData['statusCode'] ?? 0) === 3);

$fsToken = getFirestoreAccessToken();
$paymentDoc = firestoreGetDoc("payments/$clientTransactionId", $fsToken);

if (!$paymentDoc) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Registro de pago no encontrado.']);
    exit;
}

$propertyId = $paymentDoc['fields']['propertyId']['stringValue'] ?? '';
$planId     = $paymentDoc['fields']['planId']['stringValue'] ?? '';

if ($isApproved && $propertyId) {
    // Consultar si el plan otorga destacado
    $planDoc = firestoreGetDoc("plans/$planId", $fsToken);
    $isFeatured = $planDoc['fields']['isFeatured']['booleanValue'] ?? true;

    // 2. Actualizar pago a "paid"
    firestorePatchDoc("payments/$clientTransactionId", [
        'status'                => ['stringValue' => 'paid'],
        'payphoneTransactionId' => ['integerValue' => (string)$transactionId],
        'authorizationCode'     => ['stringValue' => $confirmData['authorizationCode'] ?? '']
    ], $fsToken);

    // 3. Actualizar anuncio en Firestore (queda pagado y destacado, listo para moderación)
    firestorePatchDoc("properties/$propertyId", [
        'paymentStatus' => ['stringValue' => 'paid'],
        'isFeatured'    => ['booleanValue' => $isFeatured],
        'paymentRef'    => ['stringValue' => $clientTransactionId]
    ], $fsToken);

    echo json_encode([
        'success'    => true,
        'status'     => 'approved',
        'propertyId' => $propertyId,
        'message'    => 'Pago confirmado. Tu anuncio destacado pasó a revisión.'
    ]);
} else {
    firestorePatchDoc("payments/$clientTransactionId", [
        'status' => ['stringValue' => 'failed']
    ], $fsToken);

    echo json_encode([
        'success' => false,
        'status'  => 'rejected',
        'message' => $confirmData['message'] ?? 'El pago no fue aprobado.'
    ]);
}
