# Contribuire a Psw Creator

Grazie per l'interesse. Segnalazioni, idee e pull request sono benvenute.

## Segnalare un problema

Apri una [issue](https://github.com/Kerlooo/pswCreatorExtension/issues) indicando:

- browser e versione (es. Firefox 146, Chrome 143)
- versione dell'estensione (la trovi in fondo alla pagina impostazioni)
- cosa hai fatto, cosa ti aspettavi e cosa è successo

**Non incollare mai password reali** nelle issue.

Per vulnerabilità di sicurezza non aprire una issue pubblica: segui [SECURITY.md](SECURITY.md).

## Preparare l'ambiente

Servono Node.js 22+ e Firefox.

```sh
git clone https://github.com/Kerlooo/pswCreatorExtension.git
cd pswCreatorExtension
npm install
```

Per provare l'estensione mentre la modifichi, usa `npm start` (Firefox) oppure caricala come estensione non pacchettizzata in Chrome (vedi README).

## Fare una modifica

1. Crea un branch dal ramo principale: `git checkout -b feature/nome-breve` (oppure `fix/...`).
2. Fai la modifica, con commit piccoli e messaggi brevi che dicono cosa cambia.
3. Prima di aprire la pull request controlla che tutto passi:
   ```sh
   npm test
   npm run test:browser
   npm run lint
   ```
4. Apri la pull request descrivendo cosa cambia e come l'hai provato.

## Linee guida

- **Niente dipendenze a runtime e niente build step.** L'estensione è JavaScript puro caricato così com'è: è più facile da verificare, anche dai revisori degli store.
- **Niente richieste di rete nuove.** L'unica ammessa è il controllo data breach, facoltativo. Ogni nuova richiesta va discussa prima in una issue.
- **Nessuna password su disco.** Le password generate non vanno in `storage.local`, nei log o nella console.
- **Casualità solo da `src/lib/random.js`.** Non usare `Math.random`.
- **Testi tradotti.** Ogni testo dell'interfaccia va in `scripts/messages.js` con italiano e inglese, poi `npm run i18n`. Non modificare `_locales/` a mano.
- **Test.** La logica in `src/lib/` ha i test in `test/`. Le interazioni delle pagine si testano in `test/browser/`.
- **Permessi.** Se una modifica richiede un nuovo permesso nel manifest, aggiorna anche la tabella in `PRIVACY.md`.

## Rilasci

I passaggi per pubblicare una nuova versione sono in [docs/PUBBLICAZIONE.md](docs/PUBBLICAZIONE.md). Ricordati di aggiornare [CHANGELOG.md](CHANGELOG.md).
