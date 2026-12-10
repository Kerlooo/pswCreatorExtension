# Changelog

Le modifiche rilevanti di ogni versione. Il formato segue [Keep a Changelog](https://keepachangelog.com/it/1.1.0/) e le versioni seguono [Semantic Versioning](https://semver.org/lang/it/).

## [1.0.0] - 2026-12-10

Prima versione pubblica.

### Generazione
- Password da 4 a 128 caratteri: set di caratteri selezionabili, simboli personalizzati, esclusione dei caratteri ambigui, almeno un carattere per tipo
- Passphrase da liste BIP39 italiana e inglese: separatore, maiuscole, numero aggiunto
- PIN da 4 a 12 cifre
- Indicatore di forza con entropia esatta

### Interfaccia
- Popup con preset di lunghezza, anteprima colorata e profili salvati
- Pagina impostazioni
- Interfaccia in italiano e inglese

### Integrazione nel browser
- Menu contestuale "Genera password qui", che riempie anche il campo di conferma ma mai la password attuale
- Scorciatoie da tastiera per aprire il popup e copiare una nuova password
- Svuotamento automatico degli appunti

### Sicurezza
- Verifica della forza di una password esistente
- Controllo facoltativo nei data breach con Have I Been Pwned (k-anonymity)
- Cronologia facoltativa, solo in memoria

[1.0.0]: https://github.com/Kerlooo/pswCreatorExtension/releases/tag/v1.0.0
