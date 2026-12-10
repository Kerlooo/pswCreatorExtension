# Pubblicazione

Guida passo passo. Questi passaggi richiedono i tuoi account e non sono automatizzati.

## 0. Prima di ogni rilascio

1. Aggiorna `version` in `manifest.json` e `package.json` (es. `1.0.1`).
2. Controlla che tutto passi:
   ```sh
   npm test
   npm run test:browser
   npm run lint
   ```
3. Crea i pacchetti:
   ```sh
   npm run build
   ```
   In `dist/` trovi `psw-creator-<versione>-chrome.zip` e `psw-creator-<versione>-firefox.xpi`.
4. Se l'interfaccia è cambiata: `npm run screenshots`.
5. Prova i pacchetti a mano in entrambi i browser (vedi README, "Installazione in sviluppo"):
   - generazione nelle tre modalità, copia
   - tasto destro su un campo password di un sito qualsiasi: "Genera password qui"
   - `Alt+Shift+O` copia una password (sull'icona compare "OK")
   - dopo 1 minuto gli appunti si svuotano (se non hai copiato altro)
   - impostazioni: profili, cronologia, attivazione del controllo data breach

## 0b. Release su GitHub

Dopo il push del tag della versione, il workflow `.github/workflows/release.yml` crea da solo la release con zip e xpi allegati:

```sh
git tag -a v1.0.1 -m "Psw Creator 1.0.1"
git push origin v1.0.1
```

Il tag deve corrispondere alla versione in `manifest.json`, altrimenti il workflow si ferma. Aggiorna anche `CHANGELOG.md`.

## 1. Privacy policy pubblica

Gli store chiedono un URL. La strada più semplice: pubblica il repository su GitHub e usa il link a `PRIVACY.md`, oppure attiva GitHub Pages.

## 2. Chrome Web Store

1. Registrati come sviluppatore su <https://chrome.google.com/webstore/devconsole> (tassa una tantum di 5 dollari).
2. "Nuovo elemento" e carica `dist/psw-creator-<versione>-chrome.zip`.
3. **Scheda dello Store**: testi da `store/listing.md`, icona `icons/icon-128.png`, screenshot da `store/screenshots/`.
4. **Privacy**:
   - Scopo unico: "Generare password, passphrase e PIN sicuri e valutarne la forza."
   - Giustificazione dei permessi: copia la tabella in `PRIVACY.md`.
   - Uso dei dati: nessun dato raccolto. Spunta le certificazioni richieste.
   - URL della privacy policy (passo 1).
5. Invia per la revisione (di solito qualche giorno).

## 3. addons.mozilla.org (Firefox)

1. Crea un account su <https://addons.mozilla.org/developers/>.
2. "Invia un nuovo componente aggiuntivo", scegli "Su questo sito" e carica `dist/psw-creator-<versione>-firefox.xpi`.
3. Mozilla può chiedere il **codice sorgente**: l'estensione non è minificata né compilata, quindi di solito non serve. Se richiesto, carica uno zip del repository (senza `node_modules`).
4. Testi da `store/listing.md`, screenshot da `store/screenshots/`, URL della privacy policy.
5. Il consenso alla raccolta dati è già dichiarato nel manifest (`data_collection_permissions`: nessuno obbligatorio, `authenticationInfo` facoltativo per il controllo data breach).

## 4. Aggiornamenti

Ripeti il passo 0 con una versione più alta e carica il nuovo pacchetto nella stessa scheda di ciascuno store.
