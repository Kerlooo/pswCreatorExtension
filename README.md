# Psw Creator

[![CI](https://github.com/Kerlooo/pswCreatorExtension/actions/workflows/ci.yml/badge.svg)](https://github.com/Kerlooo/pswCreatorExtension/actions/workflows/ci.yml)
[![Licenza: MIT](https://img.shields.io/badge/licenza-MIT-blue.svg)](LICENSE)

Estensione browser per generare password, passphrase e PIN sicuri. Funziona su Chrome, Edge, Brave e Firefox (Manifest V3).

Tutto avviene sul dispositivo: nessun account, nessun dato raccolto.

![Psw Creator](store/screenshots/it-password.png)

## Funzionalità

**Generazione**

- **Password**: da 4 a 128 caratteri, con maiuscole, minuscole, numeri e simboli. Puoi limitare i simboli a quelli accettati da un sito ed escludere i caratteri ambigui (`I l 1 O 0 o`)
- **Passphrase**: parole casuali in italiano o inglese, con separatore, iniziali maiuscole e numero a scelta
- **PIN**: da 4 a 12 cifre
- Indicatore di forza calcolato sull'entropia reale della configurazione

**Comodità**

- Tasto destro su un campo: **"Genera password qui"**, che riempie anche il campo di conferma
- Scorciatoie: `Alt+Shift+P` apre il popup, `Alt+Shift+O` copia subito una nuova password
- Svuotamento automatico degli appunti, solo se contengono ancora la password copiata
- Profili salvati (es. "Banca", "Wi-Fi")
- Cronologia delle ultime 10 password, facoltativa e solo in memoria

**Sicurezza**

- **Verifica** di una password esistente: riconosce password comuni, nomi, anni, sequenze, righe della tastiera e sostituzioni tipo `P@ssw0rd`
- Controllo facoltativo nei **data breach** noti con [Have I Been Pwned](https://haveibeenpwned.com/Passwords): viene inviato solo un prefisso di 5 caratteri dell'hash SHA-1 (k-anonymity)
- Casualità crittografica (`crypto.getRandomValues`) con rejection sampling, senza bias

| Passphrase | Verifica | Impostazioni |
|---|---|---|
| ![](store/screenshots/it-passphrase.png) | ![](store/screenshots/it-check.png) | ![](store/screenshots/it-options.png) |

## Privacy

- Le password generate non vengono salvate su disco né inviate.
- Nello storage locale ci sono solo le impostazioni.
- L'unica richiesta di rete possibile è il controllo data breach, disattivato di default e avviato solo quando premi il pulsante.

Dettagli e motivazione di ogni permesso in [PRIVACY.md](PRIVACY.md).

## Installazione

**Dagli store**: in arrivo.

**Da una release**: scarica lo zip (Chrome) o l'xpi (Firefox) dalla pagina [Releases](https://github.com/Kerlooo/pswCreatorExtension/releases).

**Dal codice sorgente**

```sh
git clone https://github.com/Kerlooo/pswCreatorExtension.git
```

- **Chrome / Edge / Brave**: apri `chrome://extensions`, attiva "Modalità sviluppatore", poi "Carica estensione non pacchettizzata" e scegli la cartella del progetto.
- **Firefox**: apri `about:debugging#/runtime/this-firefox`, poi "Carica componente aggiuntivo temporaneo" e scegli `manifest.json`.

Non serve compilare nulla: il codice è JavaScript puro, caricato così com'è.

## Sviluppo

Serve Node.js 22 o superiore (per lint, test e build) e Firefox (per i test nel browser).

```sh
npm install           # strumenti di sviluppo
npm test              # test della logica (node)
npm run test:browser  # test delle pagine in Firefox headless
npm run lint          # eslint + web-ext lint
npm run build         # crea dist/*-chrome.zip e dist/*-firefox.xpi
npm start             # apre Firefox con l'estensione caricata
npm run serve         # server locale per aprire le pagine a mano
npm run i18n          # rigenera _locales/ da scripts/messages.js
npm run screenshots   # rigenera gli screenshot per gli store
npm run icons         # rigenera le icone
```

### Struttura

```
manifest.json         configurazione dell'estensione
src/background.js     menu contestuale, scorciatoie, svuotamento appunti
src/lib/              logica: generatori, forza, profili, impostazioni, traduzioni
src/popup/            popup
src/options/          pagina impostazioni
src/offscreen/        documento nascosto per gli appunti (Chrome)
src/ui/               tema CSS e binding dei form condivisi
src/wordlists/        liste di parole per le passphrase
_locales/             traduzioni generate (non modificare a mano)
scripts/              build, server di sviluppo, test nel browser, traduzioni
test/                 test node; test/browser/ pagine di test per Firefox
store/                testi e screenshot per gli store
docs/                 guida alla pubblicazione
```

### Traduzioni

I testi stanno in `scripts/messages.js`, con italiano e inglese affiancati. Dopo una modifica esegui `npm run i18n`. L'interfaccia segue la lingua del browser.

## Contribuire

Leggi [CONTRIBUTING.md](CONTRIBUTING.md). Per problemi di sicurezza vedi [SECURITY.md](SECURITY.md).

Le modifiche tra una versione e l'altra sono in [CHANGELOG.md](CHANGELOG.md), i piani futuri in [ROADMAP.md](ROADMAP.md).

## Crediti

Liste di parole da [BIP-0039](https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki), licenza MIT.

## Licenza

[MIT](LICENSE), kerlo
