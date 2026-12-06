<?php
// CORS para permitir peticiones desde tu dominio frontend
header("Access-Control-Allow-Origin: https://tudominio.com");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Credenciales PayPhone Developer
define('PAYPHONE_TOKEN', 'TU_TOKEN_DE_PAYPHONE_DEVELOPER');
define('PAYPHONE_STORE_ID', 'TU_STORE_ID_PAYPHONE');
define('PAYPHONE_PREPARE_URL', 'https://pay.payphonetodoesposible.com/api/button/Prepare');
define('PAYPHONE_CONFIRM_URL', 'https://pay.payphonetodoesposible.com/api/button/V2/Confirm');

// URL de retorno en tu frontend tras pagar
define('FRONTEND_RETURN_URL', 'https://tudominio.com/pago-resultado.html');

// Firebase Project ID y ruta al archivo JSON de Service Account (fuera de public_html si es posible)
define('FIREBASE_PROJECT_ID', 'TU_PROYECTO');
define('FIREBASE_SERVICE_ACCOUNT_PATH', __DIR__ . '/firebase-service-account.json');

/**
 * Obtiene un Access Token OAuth2 válido para Firestore usando la cuenta de servicio (sin Composer)
 */
function getFirestoreAccessToken(): string {
    $sa = json_decode(file_get_contents(FIREBASE_SERVICE_ACCOUNT_PATH), true);
    $now = time();

    $header = rtrim(strtr(base64_encode(json_encode(['alg' => 'RS256', 'typ' => 'JWT'])), '+/', '-_'), '=');
    $claim = rtrim(strtr(base64_encode(json_encode([
        'iss'   => $sa['client_email'],
        'scope' => 'https://www.googleapis.com/auth/datastore',
        'aud'   => 'https://oauth2.googleapis.com/token',
        'iat'   => $now,
        'exp'   => $now + 3600
    ])), '+/', '-_'), '=');

    $signature = '';
    openssl_sign("$header.$claim", $signature, $sa['private_key'], 'SHA256');
    $jwt = "$header.$claim." . rtrim(strtr(base64_encode($signature), '+/', '-_'), '=');

    $ch = curl_init('https://oauth2.googleapis.com/token');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query([
            'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            'assertion'  => $jwt
        ])
    ]);
    $response = json_decode(curl_exec($ch), true);
    curl_close($ch);

    return $response['access_token'] ?? '';
}

/**
 * Lee un documento de Firestore
 */
function firestoreGetDoc(string $path, string $token): ?array {
    $url = "https://firestore.googleapis.com/v1/projects/" . FIREBASE_PROJECT_ID . "/databases/(default)/documents/$path";
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ["Authorization: Bearer $token"]
    ]);
    $res = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    return ($code === 200) ? json_decode($res, true) : null;
}

/**
 * Actualiza campos específicos en un documento de Firestore (PATCH con updateMask)
 */
function firestorePatchDoc(string $path, array $fields, string $token): bool {
    $mask = implode('&', array_map(fn($k) => "updateMask.fieldPaths=" . urlencode($k), array_keys($fields)));
    $url = "https://firestore.googleapis.com/v1/projects/" . FIREBASE_PROJECT_ID . "/databases/(default)/documents/$path?$mask";

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => 'PATCH',
        CURLOPT_HTTPHEADER => [
            "Authorization: Bearer $token",
            "Content-Type: application/json"
        ],
        CURLOPT_POSTFIELDS => json_encode(['fields' => $fields])
    ]);
    curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    return ($code >= 200 && $code < 300);
}
