<?php
/**
 * Gestionnaire de formulaire de contact
 * Auto Detailing Reims
 * 
 * À placer sur votre serveur Hetzner
 * URL: https://www.auto-detailing-reims.com/api/contact.php
 */

// Headers CORS pour permettre les requêtes depuis le site
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: https://www.auto-detailing-reims.com');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Gérer les requêtes OPTIONS (preflight CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Vérifier que c'est une requête POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Méthode non autorisée']);
    exit;
}

// Configuration
$to_email = 'contact@auto-detailing-reims.com'; // Votre email de destination
$from_email = 'noreply@auto-detailing-reims.com'; // Email d'expéditeur
$site_name = 'Auto Detailing Reims';

// Récupérer les données du formulaire
$data = json_decode(file_get_contents('php://input'), true);

// Si les données ne sont pas en JSON, essayer les données POST classiques
if (!$data) {
    $data = $_POST;
}

// Validation des champs requis
$name = trim($data['name'] ?? '');
$email = trim($data['email'] ?? '');
$phone = trim($data['phone'] ?? '');
$service = trim($data['service'] ?? '');
$vehicle = trim($data['vehicle'] ?? '');
$message = trim($data['message'] ?? '');

// Vérifications
$errors = [];

if (empty($name)) {
    $errors[] = 'Le nom est requis';
}

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Email invalide';
}

if (empty($message)) {
    $errors[] = 'Le message est requis';
}

// Protection anti-spam basique
if (strlen($message) < 10) {
    $errors[] = 'Message trop court';
}

if (preg_match('/(http|https|www\.)/i', $name)) {
    $errors[] = 'Spam détecté';
}

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'errors' => $errors]);
    exit;
}

// Mapper les services
$services = [
    'ceramique' => 'Protection céramique Gtechniq',
    'ppf' => 'Film protection PPF XPEL',
    'restorfx' => 'Rénovation RestorFX',
    'vitres' => 'Films teintés vitrage',
    'covering' => 'Covering',
    'detailing' => 'Detailing complet',
    'boutique' => 'Question produit boutique en ligne',
    'autre' => 'Autre demande'
];
$service_label = $services[$service] ?? ($service ?: 'Non spécifié');

// Construire le contenu de l'email
$subject = "Nouveau message de contact - $site_name";

$email_body = "
<!DOCTYPE html>
<html>
<head>
    <meta charset='UTF-8'>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #cc0000; color: #fff; padding: 20px; text-align: center; }
        .content { background: #f9f9f9; padding: 20px; }
        .field { margin-bottom: 15px; }
        .field-label { font-weight: bold; color: #666; }
        .field-value { margin-top: 5px; }
        .footer { text-align: center; padding: 15px; font-size: 12px; color: #999; }
    </style>
</head>
<body>
    <div class='container'>
        <div class='header'>
            <h1>Nouveau message de contact</h1>
        </div>
        <div class='content'>
            <div class='field'>
                <div class='field-label'>Nom</div>
                <div class='field-value'>" . htmlspecialchars($name) . "</div>
            </div>
            <div class='field'>
                <div class='field-label'>Email</div>
                <div class='field-value'><a href='mailto:" . htmlspecialchars($email) . "'>" . htmlspecialchars($email) . "</a></div>
            </div>
            <div class='field'>
                <div class='field-label'>Téléphone</div>
                <div class='field-value'>" . htmlspecialchars($phone ?: 'Non renseigné') . "</div>
            </div>
            <div class='field'>
                <div class='field-label'>Service souhaité</div>
                <div class='field-value'>" . htmlspecialchars($service_label) . "</div>
            </div>
            <div class='field'>
                <div class='field-label'>Véhicule</div>
                <div class='field-value'>" . htmlspecialchars($vehicle ?: 'Non renseigné') . "</div>
            </div>
            <div class='field'>
                <div class='field-label'>Message</div>
                <div class='field-value'>" . nl2br(htmlspecialchars($message)) . "</div>
            </div>
        </div>
        <div class='footer'>
            <p>Email envoyé depuis le formulaire de contact de auto-detailing-reims.com</p>
            <p>Date: " . date('d/m/Y à H:i') . "</p>
        </div>
    </div>
</body>
</html>
";

// Headers de l'email
$headers = [];
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-type: text/html; charset=UTF-8';
$headers[] = "From: $site_name <$from_email>";
$headers[] = "Reply-To: $name <$email>";
$headers[] = 'X-Mailer: PHP/' . phpversion();

// Envoyer l'email
$sent = mail($to_email, $subject, $email_body, implode("\r\n", $headers));

if ($sent) {
    // Optionnel: Email de confirmation au client
    $client_subject = "Confirmation de votre demande - $site_name";
    $client_body = "
    <html>
    <body style='font-family: Arial, sans-serif; line-height: 1.6;'>
        <p>Bonjour $name,</p>
        <p>Nous avons bien reçu votre message et nous vous répondrons dans les plus brefs délais (sous 24 à 48h ouvrées).</p>
        <p><strong>Récapitulatif de votre demande :</strong></p>
        <ul>
            <li>Service: $service_label</li>
            <li>Véhicule: " . ($vehicle ?: 'Non renseigné') . "</li>
        </ul>
        <p>À très bientôt,</p>
        <p><strong>L'équipe Auto Detailing Reims</strong><br>
        102 Avenue Nationale, 51100 Reims<br>
        Tél: 03 26 40 63 32</p>
    </body>
    </html>
    ";
    
    $client_headers = [];
    $client_headers[] = 'MIME-Version: 1.0';
    $client_headers[] = 'Content-type: text/html; charset=UTF-8';
    $client_headers[] = "From: $site_name <$from_email>";
    
    mail($email, $client_subject, $client_body, implode("\r\n", $client_headers));
    
    echo json_encode(['success' => true, 'message' => 'Message envoyé avec succès']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur lors de l\'envoi']);
}
