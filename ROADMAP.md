# Roadmap

## v0.1 - Base (completata)

- [x] Generatore con `crypto.getRandomValues` e rejection sampling
- [x] Lunghezza 4-128, set di caratteri selezionabili, esclusione ambigui
- [x] Indicatore di forza basato sull'entropia
- [x] Copia negli appunti e opzioni salvate
- [x] Tema chiaro/scuro

## v0.2 - Comodità d'uso

- [ ] Scorciatoia da tastiera per aprire il popup o copiare al volo una nuova password
- [ ] Menu contestuale "Genera password qui" sui campi password
- [ ] Svuotamento automatico degli appunti dopo 30-60 secondi
- [ ] Preset rapidi di lunghezza (12 / 16 / 24 / 32)
- [ ] Anteprima con numeri e simboli colorati

## v0.3 - Passphrase

- [ ] Modalità passphrase stile diceware con wordlist italiana e inglese
- [ ] Opzioni: numero di parole, separatore, maiuscole, numero aggiunto
- [ ] Modalità PIN (solo cifre, 4-12)

## v0.4 - Personalizzazione

- [ ] Set di simboli personalizzato
- [ ] Profili salvati (es. "Banca", "Wi-Fi")
- [ ] Pagina opzioni completa
- [ ] Localizzazione italiano/inglese con `_locales`

## v0.5 - Controllo e sicurezza

- [ ] Verifica della forza di una password inserita dall'utente
- [ ] Controllo opzionale su Have I Been Pwned via k-anonymity (solo prefisso SHA-1)
- [ ] Cronologia delle ultime password solo in `storage.session`, disattivata di default

## v1.0 - Pubblicazione

- [x] Script di build zip/xpi con `web-ext`
- [x] CI con GitHub Actions (test e lint)
- [ ] Pubblicazione su Chrome Web Store e addons.mozilla.org
- [ ] Privacy policy, screenshot e descrizione per gli store
