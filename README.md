# Psw Creator

Estensione browser (Manifest V3) per generare password sicure. Funziona su Chrome, Edge, Brave e Firefox.

## Funzionalità

Tre modalità:

- **Password**: caratteri casuali
- **Passphrase**: parole casuali (lista BIP39 italiana o inglese, 2048 parole, 11 bit a parola) con separatore, iniziali maiuscole e numero opzionali
- **PIN**: da 4 a 12 cifre

Opzioni della password:

- Lunghezza da 4 a 128 caratteri, con preset rapidi 12 / 16 / 24 / 32
- Anteprima con numeri e simboli colorati
- Set selezionabili: maiuscole, minuscole, numeri, simboli (con elenco di simboli personalizzabile)
- Esclusione dei caratteri ambigui (`I l 1 O 0 o`)
- Almeno un carattere per ogni set selezionato
- Indicatore di forza basato sull'entropia
- Copia negli appunti
- Scorciatoie: `Alt+Shift+P` apre il popup, `Alt+Shift+O` copia subito una password nuova (modificabili da `chrome://extensions/shortcuts` o da Firefox > Componenti aggiuntivi > Gestisci scorciatoie)
- Svuotamento automatico degli appunti (di default dopo 1 minuto, configurabile), solo se contengono ancora la password copiata
- Profili salvati (es. "Banca", "Wi-Fi"): si creano dal popup e si gestiscono nella pagina impostazioni
- Verifica di una password esistente (icona scudo): riconosce password comuni, parole note, sequenze, ripetizioni, anni e leet speak; tutto calcolato in locale
- Controllo facoltativo nei data breach noti (Have I Been Pwned), da attivare nelle impostazioni: viene inviato solo il prefisso di 5 caratteri dell'hash SHA-1 (k-anonymity)
- Cronologia delle ultime 10 password (icona orologio), disattivata di default: solo in memoria (`storage.session`), mascherata, cancellabile
- Pagina impostazioni (icona ingranaggio nel popup)
- Tasto destro su un campo: "Genera password qui" (riempie anche il campo di conferma)
- Le opzioni vengono ricordate

L'unica richiesta di rete possibile è il controllo data breach, solo se attivato e solo quando premi il pulsante.

La casualità viene da `crypto.getRandomValues` con rejection sampling, quindi senza bias da modulo. Nessuna password viene salvata su disco o inviata (la cronologia, se attivata, resta solo in memoria): solo le opzioni restano in `storage.local`. Per lo svuotamento degli appunti viene conservato temporaneamente solo l'hash SHA-256 della password copiata, in `storage.session` (memoria, cancellata alla chiusura del browser).

## Stack

- JavaScript vanilla con ES modules, nessun build step
- Test con `node:test`
- eslint e web-ext (Mozilla) per lint, build e avvio in sviluppo
- CI con GitHub Actions

## Struttura

```
manifest.json         configurazione dell'estensione
src/lib/              logica: generatori, impostazioni, traduzioni
src/background.js     menu contestuale e scorciatoie
src/popup/            interfaccia del popup
src/options/          pagina impostazioni
src/ui/               tema CSS e binding dei form condivisi
icons/                icone PNG
scripts/make-icons.js rigenera le icone
test/                 test (node) e test/browser/ (pagine da aprire nel browser)
```

## Installazione in sviluppo

**Chrome / Edge / Brave**

1. Apri `chrome://extensions`
2. Attiva "Modalità sviluppatore"
3. "Carica estensione non pacchettizzata" e seleziona la cartella del progetto

**Firefox**

1. Apri `about:debugging#/runtime/this-firefox`
2. "Carica componente aggiuntivo temporaneo" e seleziona `manifest.json`

Dopo una modifica al codice basta ricaricare l'estensione dalla stessa pagina.

## Privacy e pubblicazione

- [PRIVACY.md](PRIVACY.md): cosa viene salvato e perché servono i permessi
- [docs/PUBBLICAZIONE.md](docs/PUBBLICAZIONE.md): come pubblicare su Chrome Web Store e addons.mozilla.org
- [store/](store/): testi e screenshot per gli store

## Traduzioni

I testi stanno in `scripts/messages.js` (italiano e inglese affiancati). Dopo una modifica eseguire `npm run i18n` per rigenerare `_locales/`. L'interfaccia segue la lingua del browser.

## Comandi

```sh
npm install           # installa gli strumenti di sviluppo (una volta sola)
npm test              # test della logica (node)
npm run test:browser  # test delle pagine in Firefox headless
npm run serve         # server locale per aprire le pagine a mano
npm run lint          # controlla il codice (eslint + web-ext lint)
npm run build         # crea dist/*-chrome.zip e dist/*-firefox.xpi
npm start             # apre Firefox con l'estensione caricata
npm run screenshots   # rigenera gli screenshot per gli store
npm run icons         # rigenera le icone
npm run i18n          # rigenera _locales/ da scripts/messages.js
```

## Crediti

Liste di parole da [BIP-0039](https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki), licenza MIT.

## Licenza

MIT, kerlo
