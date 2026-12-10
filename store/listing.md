# Testi per gli store

Da copiare nei moduli di Chrome Web Store e addons.mozilla.org.

## Italiano

**Nome:** Psw Creator

**Descrizione breve** (max 132 caratteri):

Genera password, passphrase e PIN sicuri. Verifica la forza delle password. Tutto in locale, nessun dato raccolto.

**Descrizione:**

Psw Creator genera password sicure direttamente nel browser, con un click.

Tre modalità:
- Password: lunghezza da 4 a 128 caratteri, maiuscole, minuscole, numeri e simboli (anche solo quelli accettati dal sito), esclusione dei caratteri ambigui
- Passphrase: parole casuali in italiano o inglese, facili da ricordare
- PIN: da 4 a 12 cifre

Comodità:
- Tasto destro su un campo password: "Genera password qui" (riempie anche il campo di conferma)
- Scorciatoie da tastiera: Alt+Shift+P apre il generatore, Alt+Shift+O copia subito una nuova password
- Svuotamento automatico degli appunti
- Profili salvati, per esempio "Banca" o "Wi-Fi"
- Cronologia delle ultime password, facoltativa e solo in memoria

Sicurezza:
- Casualità crittografica (crypto.getRandomValues) senza bias
- Verifica della forza di una password esistente: riconosce password comuni, nomi, anni, sequenze e sostituzioni tipo "P@ssw0rd"
- Controllo facoltativo nei data breach noti con Have I Been Pwned: viene inviato solo un prefisso di 5 caratteri dell'hash
- Nessun dato raccolto, nessun account, open source

## English

**Name:** Psw Creator

**Short description** (max 132 characters):

Generate strong passwords, passphrases and PINs. Check password strength. Everything stays local, no data collected.

**Description:**

Psw Creator generates strong passwords right in your browser, in one click.

Three modes:
- Password: 4 to 128 characters, uppercase, lowercase, numbers and symbols (even only those a site accepts), excludes ambiguous characters
- Passphrase: random words in English or Italian, easy to remember
- PIN: 4 to 12 digits

Convenience:
- Right-click a password field: "Generate password here" (also fills the confirmation field)
- Keyboard shortcuts: Alt+Shift+P opens the generator, Alt+Shift+O copies a new password right away
- Automatic clipboard clearing
- Saved profiles, for example "Bank" or "Wi-Fi"
- Optional, memory-only history of recent passwords

Security:
- Unbiased cryptographic randomness (crypto.getRandomValues)
- Strength check for existing passwords: spots common passwords, names, years, sequences and substitutions like "P@ssw0rd"
- Optional check against known data breaches with Have I Been Pwned: only a 5-character hash prefix is sent
- No data collected, no account, open source

## Categoria

- Chrome Web Store: Strumenti / Tools (o Privacy e sicurezza)
- addons.mozilla.org: Privacy e sicurezza / Privacy & Security

## Immagini

- Icona: `icons/icon-128.png`
- Screenshot 1280x800: `store/screenshots/` (rigenerabili con `npm run screenshots`)
