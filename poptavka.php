<?php
// Poptávkový formulář kopecak.com → e-mail na inquiries@kopecak.com (s přílohou)
// Ochrana: honeypot, Cloudflare Turnstile, limit odeslání z IP, filtr obsahu, log zablokovaných pokusů.
header('Content-Type: application/json; charset=utf-8');

const TO       = 'inquiries@kopecak.com';
const FROM     = 'noreply@kopecak.com';      // odesílatel z vlastní domény (kvůli SPF)
const MAX_FILE = 10 * 1024 * 1024;           // 10 MB
const LIMIT_HOUR = 3;                        // poptávek z jedné IP za hodinu
const LIMIT_DAY  = 10;                       // poptávek z jedné IP za den
const DATA_DIR = __DIR__ . '/kc-private/data';

$cfg = @include __DIR__ . '/kc-private/config.php';
$ip  = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';

function out($ok, $msg = '', $code = 200) { http_response_code($code); echo json_encode(['ok' => $ok, 'msg' => $msg]); exit; }

function logBlock($why, $extra = '') {
    global $ip;
    if (!is_dir(DATA_DIR)) @mkdir(DATA_DIR, 0750, true);
    $line = date('c') . "\t" . $ip . "\t" . $why . "\t" . str_replace(["\n", "\r", "\t"], ' ', mb_substr($extra, 0, 200)) . "\n";
    @file_put_contents(DATA_DIR . '/blocked.log', $line, FILE_APPEND | LOCK_EX);
}
// Tiché zahození: bot vidí „odesláno“, nic se ale neposílá
function drop($why, $extra = '') { logBlock($why, $extra); out(true); }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(false, 'method', 405);
if (!empty($_POST['bot'])) drop('honeypot');

$clean  = fn($k) => trim(str_replace(["\r", "\0"], '', (string)($_POST[$k] ?? '')));
$jmeno  = mb_substr($clean('jmeno'), 0, 200);
$email  = $clean('email');
$zprava = mb_substr((string)($_POST['zprava'] ?? ''), 0, 20000);
$kusu   = mb_substr($clean('kusu'), 0, 50);
$termin = mb_substr($clean('termin'), 0, 50);
$lang   = $clean('lang') === 'en' ? 'en' : 'cs';   // jazyk stránky, ze které poptávka přišla

if ($jmeno === '' || $zprava === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) out(false, 'invalid', 422);
if (empty($_POST['souhlas'])) out(false, 'gdpr', 422);
if (($_FILES['priloha']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_INI_SIZE || ($_FILES['priloha']['size'] ?? 0) > MAX_FILE) out(false, 'file', 413);

// 1) Cloudflare Turnstile
$token = (string)($_POST['cf-turnstile-response'] ?? '');
if ($token === '' || empty($cfg['turnstile_secret'])) { logBlock('turnstile-missing', $jmeno); out(false, 'captcha', 403); }
$ch = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => http_build_query(['secret' => $cfg['turnstile_secret'], 'response' => $token, 'remoteip' => $ip]),
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 8,
]);
$res = json_decode((string)curl_exec($ch), true);
curl_close($ch);
if (empty($res['success'])) { logBlock('turnstile-fail', implode(',', $res['error-codes'] ?? ['no-response'])); out(false, 'captcha', 403); }

// 2) Limit odeslání z jedné IP
if (!is_dir(DATA_DIR)) @mkdir(DATA_DIR, 0750, true);
$rlFile = DATA_DIR . '/ratelimit.json';
$fh = @fopen($rlFile, 'c+');
if ($fh && flock($fh, LOCK_EX)) {
    $now = time();
    $all = json_decode(stream_get_contents($fh) ?: '{}', true) ?: [];
    foreach ($all as $k => $times) {                         // úklid záznamů starších než den
        $all[$k] = array_values(array_filter($times, fn($t) => $t > $now - 86400));
        if (!$all[$k]) unset($all[$k]);
    }
    $key  = hash('sha256', $ip);                              // IP neukládáme v čitelné podobě
    $mine = $all[$key] ?? [];
    $hour = count(array_filter($mine, fn($t) => $t > $now - 3600));
    if ($hour >= LIMIT_HOUR || count($mine) >= LIMIT_DAY) {
        flock($fh, LOCK_UN); fclose($fh);
        logBlock('rate-limit', $jmeno);
        out(false, 'limit', 429);
    }
    $all[$key][] = $now;
    ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($all));
    flock($fh, LOCK_UN); fclose($fh);
}

// 3) Filtr obsahu (tiché zahození)
$all_text = "$jmeno $zprava";
if (preg_match('~\p{Cyrillic}|\p{Han}|\p{Hiragana}|\p{Katakana}|\p{Hangul}~u', $all_text)) drop('script', $jmeno);
if (preg_match('~https?://|www\.~i', $jmeno)) drop('link-in-name', $jmeno);
if (preg_match_all('~https?://~i', $zprava) > 2) drop('many-links', $jmeno);
if (preg_match('~https?://~i', $zprava) && mb_strlen(trim(preg_replace('~https?://\S+~i', '', $zprava))) < 20) drop('link-only', $jmeno);
if (preg_match('~\b(casino|crypto|bitcoin|forex|viagra|cialis|backlinks?|seo (services?|agency|ranking)|escort|loan offer)\b~iu', $all_text)) drop('spam-words', $jmeno);

// Odeslání
$jmeno = str_replace("\n", ' ', $jmeno);
$body = "Nová poptávka z kopecak.com\n\n"
      . "Jméno: $jmeno\nE-mail: $email\nKusů: $kusu\nTermín: $termin\nJazyk webu: " . ($lang === 'en' ? 'angličtina' : 'čeština') . "\n\n"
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

// Automatické poděkování zákazníkovi (bez kopie jeho zprávy, aby formulář nešel zneužít k rozesílání spamu)
if ($ok) {
    require_once __DIR__ . '/kc-private/dekujeme.php';
    $first = mb_substr(preg_replace('~[^\p{L}\p{M} \-]~u', '', explode(' ', $jmeno)[0]), 0, 40);
    $bd = 'kt' . bin2hex(random_bytes(12));
    $th = "From: =?UTF-8?B?" . base64_encode('Marek Kopecký – kopecak') . "?= <" . FROM . ">\r\nReply-To: " . TO . "\r\nMIME-Version: 1.0\r\n"
        . "Auto-Submitted: auto-replied\r\nContent-Type: multipart/alternative; boundary=\"$bd\"";
    $tm = "--$bd\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode(kcThanksText($first, $lang))) . "\r\n"
        . "--$bd\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode(kcThanksHtml($first, $lang))) . "\r\n--$bd--";
    @mail($email, '=?UTF-8?B?' . base64_encode($lang === 'en' ? 'Thanks for your enquiry – it’s on its way to the workshop' : 'Díky za poptávku – je na cestě do dílny') . '?=', $tm, $th, '-f' . FROM);
}

out($ok, $ok ? '' : 'mail', $ok ? 200 : 500);
