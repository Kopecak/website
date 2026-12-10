<?php
// HTML šablona poděkování zákazníkovi po odeslání poptávky. Volá ji poptavka.php.
// Obrázky se načítají z kopecak.com/podpis/, aby mail zůstal malý.
function kcThanksHtml(string $first): string {
    $hi = 'Zdravím,';   // bez jména: 5. pád (Káčo, Honzo) nejde spolehlivě vytvořit automaticky
    $img = 'https://kopecak.com/podpis';
    return <<<HTML
<!DOCTYPE html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark light"><meta name="supported-color-schemes" content="dark light">
<title>Díky za poptávku</title></head>
<body style="margin:0;padding:0;background:#07070b;">
<div style="display:none;max-height:0;overflow:hidden;">Poptávka dorazila do dílny. Ozvu se hned, jakmile to bude možné.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#07070b;">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#0d0d13;border:1px solid #24242f;border-radius:20px;overflow:hidden;font-family:Helvetica,Arial,sans-serif;">
    <tr><td><a href="https://kopecak.com/"><img src="{$img}/banner.png" width="560" alt="kopecak – Nápady, které můžete vzít do ruky." style="display:block;width:100%;height:auto;border:0;"></a></td></tr>
    <tr><td style="padding:32px 32px 8px 32px;color:#f3f3f8;">
      <p style="margin:0 0 6px 0;font-size:13px;font-weight:bold;color:#ff4fb8;letter-spacing:.04em;">POPTÁVKA DORAZILA</p>
      <h1 style="margin:0 0 18px 0;font-size:26px;line-height:1.2;color:#f3f3f8;">Váš nápad je na cestě do dílny.</h1>
      <p style="margin:0 0 14px 0;font-size:16px;line-height:1.6;color:#cfcfdc;">{$hi}</p>
      <p style="margin:0 0 14px 0;font-size:16px;line-height:1.6;color:#cfcfdc;">díky za poptávku, dorazila v pořádku. Projdu ji a <b style="color:#f3f3f8;">ozvu se hned, jakmile to bude možné</b>, klidně i s prvními otázkami nebo návrhem.</p>
      <p style="margin:0 0 24px 0;font-size:16px;line-height:1.6;color:#cfcfdc;">Kdybyste chtěli něco doplnit, třeba skicu, fotku nebo rozměry, stačí odpovědět na tenhle e-mail.</p>
    </td></tr>
    <tr><td style="padding:0 32px 28px 32px;">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:999px;background:#ff4fb8;">
        <a href="https://kopecak.com/#projekty" style="display:inline-block;padding:13px 24px;font-size:15px;font-weight:bold;color:#0a0a10;text-decoration:none;border-radius:999px;">Mezitím mrkněte na projekty →</a>
      </td></tr></table>
    </td></tr>
    <tr><td style="padding:0 32px;"><div style="height:1px;background:#24242f;line-height:1px;font-size:1px;">&nbsp;</div></td></tr>
    <tr><td style="padding:24px 32px 12px 32px;"><img src="{$img}/v2/karta.png" width="496" alt="Marek Kopecký – Designer &amp; Maker, kopecak · kreativní studio a dílna" style="display:block;width:100%;height:auto;border:0;border-radius:14px;"></td></tr>
    <tr><td style="padding:4px 32px 28px 32px;font-size:13px;line-height:1.6;color:#8f8fa3;">
      <a href="https://kopecak.com/" style="color:#cfcfdc;text-decoration:none;">kopecak.com</a> ·
      <a href="https://www.instagram.com/kopecak" style="color:#cfcfdc;text-decoration:none;">Instagram</a> ·
      <a href="https://www.tiktok.com/@kopecakthemaker" style="color:#cfcfdc;text-decoration:none;">TikTok</a> ·
      <a href="https://www.youtube.com/@kopecak" style="color:#cfcfdc;text-decoration:none;">YouTube</a> ·
      <a href="https://soundcloud.com/kopecak" style="color:#cfcfdc;text-decoration:none;">SoundCloud</a><br>
      Tento e-mail odešel automaticky, protože jste vyplnili poptávkový formulář na kopecak.com.
    </td></tr>
  </table>
</td></tr></table>
</body></html>
HTML;
}

function kcThanksText(string $first): string {
    return "Zdravím,\n\n"
         . "díky za poptávku, dorazila v pořádku. Projdu ji a ozvu se hned, jakmile to bude možné.\n"
         . "Kdybyste chtěli něco doplnit (skicu, fotku, rozměry), stačí odpovědět na tenhle e-mail.\n\n"
         . "Mezitím mrkněte na projekty: https://kopecak.com/#projekty\n\n"
         . "Marek Kopecký\nDesigner & Maker · kopecak – kreativní studio a dílna\nhttps://kopecak.com\n";
}
