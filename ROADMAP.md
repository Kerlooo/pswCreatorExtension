# Roadmap

## v0.1 - Base (completata)

- [x] Generatore con `crypto.getRandomValues` e rejection sampling
- [x] Lunghezza 4-128, set di caratteri selezionabili, esclusione ambigui
- [x] Indicatore di forza basato sull'entropia
- [x] Copia negli appunti e opzioni salvate
- [x] Tema chiaro/scuro

## v0.2 - Comodità d'uso

- [x] Scorciatoia da tastiera per aprire il popup o copiare al volo una nuova password
- [x] Menu contestuale "Genera password qui" sui campi password
- [x] Svuotamento automatico degli appunti dopo 30-60 secondi
- [x] Preset rapidi di lunghezza (12 / 16 / 24 / 32)
- [x] Anteprima con numeri e simboli colorati

## v0.3 - Passphrase

- [x] Modalità passphrase stile diceware con wordlist italiana e inglese
- [x] Opzioni: numero di parole, separatore, maiuscole, numero aggiunto
- [x] Modalità PIN (solo cifre, 4-12)

## v0.4 - Personalizzazione

- [x] Set di simboli personalizzato
- [x] Profili salvati (es. "Banca", "Wi-Fi")
- [x] Pagina opzioni completa
- [x] Localizzazione italiano/inglese con `_locales`

## v0.5 - Controllo e sicurezza

- [x] Verifica della forza di una password inserita dall'utente
- [x] Controllo opzionale su Have I Been Pwned via k-anonymity (solo prefisso SHA-1)
- [x] Cronologia delle ultime password solo in `storage.session`, disattivata di default

## v1.0 - Pubblicazione (versione 1.0.0 pronta)

- [x] Script di build zip/xpi con `web-ext`
- [x] CI con GitHub Actions (test e lint)
- [x] Pacchetti pronti per Chrome Web Store e addons.mozilla.org (`npm run build`)
- [x] Privacy policy, screenshot e descrizione per gli store
- [ ] Caricamento sugli store: manuale, richiede i tuoi account (vedi `docs/PUBBLICAZIONE.md`)
