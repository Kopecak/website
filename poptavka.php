<?php
// Poptávkový formulář kopecak.com → e-mail na info@kopecak.com (s přílohou)
header('Content-Type: application/json; charset=utf-8');

const TO   = 'info@kopecak.com';
const FROM = 'web@kopecak.com';          // odesílatel z vlastní domény (kvůli SPF)
const MAX_FILE = 10 * 1024 * 1024;       // 10 MB

function out($ok, $msg = '') { echo json_encode(['ok' => $ok, 'msg' => $msg]); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); out(false, 'method'); }
if (!empty($_POST['bot'])) out(true);    // honeypot – tváříme se, že prošlo

$clean = fn($k) => trim(str_replace(["\r", "\0"], '', (string)($_POST[$k] ?? '')));
$jmeno = mb_substr($clean('jmeno'), 0, 200);
$email = $clean('email');
$zprava = mb_substr((string)($_POST['zprava'] ?? ''), 0, 20000);
$kusu = mb_substr($clean('kusu'), 0, 50);
$termin = mb_substr($clean('termin'), 0, 50);

if ($jmeno === '' || $zprava === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) { http_response_code(422); out(false, 'invalid'); }
if (empty($_POST['souhlas'])) { http_response_code(422); out(false, 'gdpr'); }
if (preg_match_all('~https?://~i', $zprava) > 2) { http_response_code(422); out(false, 'links'); }

$jmeno = str_replace("\n", ' ', $jmeno);
$body = "Nová poptávka z kopecak.com\n\n"
      . "Jméno: $jmeno\nE-mail: $email\nKusů: $kusu\nTermín: $termin\n\n"
      . "Zpráva:\n$zprava\n";

$subject = '=?UTF-8?B?' . base64_encode("Poptávka z webu: $jmeno") . '?=';
$headers = "From: kopecak web <" . FROM . ">\r\nReply-To: $email\r\nMIME-Version: 1.0\r\n";

$f = $_FILES['priloha'] ?? null;
if ($f && $f['error'] === UPLOAD_ERR_OK && $f['size'] > 0 && $f['size'] <= MAX_FILE) {
    $b = 'kc' . bin2hex(random_bytes(12));
    $name = preg_replace('~[^\w.\- ]~u', '_', basename($f['name']));
    $headers .= "Content-Type: multipart/mixed; boundary=\"$b\"";
    $msg  = "--$b\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
          . chunk_split(base64_encode($body)) . "\r\n";
    $msg .= "--$b\r\nContent-Type: application/octet-stream; name=\"$name\"\r\n"
          . "Content-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"$name\"\r\n\r\n"
          . chunk_split(base64_encode(file_get_contents($f['tmp_name']))) . "\r\n--$b--";
} else {
    $headers .= "Content-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64";
    $msg = chunk_split(base64_encode($body));
}

$ok = mail(TO, $subject, $msg, $headers, '-f' . FROM);
if (!$ok) http_response_code(500);
out($ok, $ok ? '' : 'mail');
