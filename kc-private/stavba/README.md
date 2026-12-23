# Stavba webu
Upravuje se jen tahle složka, zbytek (index.html, projekty/, sochy/, na-miru/, special/, tobias-equipment/, en/, assets/, sitemap.xml) se generuje.

    node kc-private/stavba/postav.mjs

- `zdroj.html` – vzhled, české texty a data projektů (`const P`)
- `projekty.mjs` – adresy, titulky a popisky pro Google, anglické texty projektů
- `preklad.mjs` – anglické texty rozhraní

Nový projekt: záznam do `const P` + záznam se stejným klíčem do `projekty.mjs`, obrázek `thumbs/<klíč>.webp`. Když chybí překlad, stavba skončí chybou a nic nepřepíše.
