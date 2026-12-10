# Psw Creator

Estensione browser (Manifest V3) per generare password sicure. Funziona su Chrome, Edge, Brave e Firefox.

## Funzionalità

- Lunghezza da 4 a 128 caratteri
- Set selezionabili: maiuscole, minuscole, numeri, simboli
- Esclusione dei caratteri ambigui (`I l 1 O 0 o`)
- Almeno un carattere per ogni set selezionato
- Indicatore di forza basato sull'entropia
- Copia negli appunti
- Le opzioni vengono ricordate

La casualità viene da `crypto.getRandomValues` con rejection sampling, quindi senza bias da modulo. Nessuna password viene salvata o inviata: solo le opzioni restano in `storage.local`.

## Stack

- JavaScript vanilla con ES modules, nessun build step
- Test con `node:test`, nessuna dipendenza

## Struttura

```
manifest.json         configurazione dell'estensione
src/generator.js      logica di generazione (testata)
src/popup/            interfaccia del popup
icons/                icone PNG
scripts/make-icons.js rigenera le icone
test/                 test del generatore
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

## Comandi

```sh
npm test        # esegue i test
npm run icons   # rigenera le icone
```

## Licenza

MIT, kerlo
