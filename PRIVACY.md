# Privacy policy - Psw Creator

Ultimo aggiornamento: 10 dicembre 2026

*English version below.*

## Italiano

Psw Creator genera password sul tuo dispositivo. Non raccoglie, non vende e non trasmette dati personali allo sviluppatore o a terzi.

**Dati salvati sul dispositivo**

- Le impostazioni (lunghezza, tipi di carattere, modalità, profili, preferenze) sono salvate nello storage locale del browser.
- Le password generate **non** vengono salvate su disco.
- Per svuotare gli appunti in automatico viene conservato in memoria, per pochi minuti, solo l'hash SHA-256 dell'ultima password copiata.
- La cronologia delle ultime password è **disattivata di default**. Se la attivi, resta solo in memoria (`storage.session`) e viene cancellata alla chiusura del browser o quando la disattivi.

**Richieste di rete**

L'estensione non effettua richieste di rete, con un'unica eccezione facoltativa: il controllo nei data breach tramite [Have I Been Pwned](https://haveibeenpwned.com/Passwords).

- È disattivato di default e va attivato esplicitamente nelle impostazioni (il browser chiede il permesso).
- Parte solo quando premi "Controlla nei data breach".
- Viene inviato solo l'inizio (5 caratteri esadecimali) dell'hash SHA-1 della password (modello *k-anonymity*). La password e l'hash completo non lasciano mai il dispositivo. Il servizio restituisce un elenco di hash che iniziano con quel prefisso e il confronto avviene in locale.
- Si applica la [privacy policy di Have I Been Pwned](https://haveibeenpwned.com/Privacy).

**Permessi**

| Permesso | Motivo |
|---|---|
| `storage` | Salvare le impostazioni |
| `clipboardWrite`, `clipboardRead` | Copiare la password e svuotare gli appunti solo se contengono ancora quella password |
| `alarms` | Programmare lo svuotamento degli appunti |
| `offscreen` (Chrome) | Accedere agli appunti dal background |
| `contextMenus`, `scripting`, `activeTab` | Voce "Genera password qui" nel menu del tasto destro, che inserisce la password nel campo selezionato |
| `https://api.pwnedpasswords.com/*` (facoltativo) | Controllo nei data breach, solo se attivato |

**Contatti**

Per domande apri una issue su <https://github.com/Kerlooo/pswCreatorExtension/issues>.

## English

Psw Creator generates passwords on your device. It does not collect, sell or transmit personal data to the developer or to third parties.

**Data stored on your device**

- Settings (length, character sets, mode, profiles, preferences) are stored in the browser's local storage.
- Generated passwords are **not** written to disk.
- To clear the clipboard automatically, only the SHA-256 hash of the last copied password is kept in memory for a few minutes.
- The history of recent passwords is **off by default**. If you enable it, it is kept in memory only (`storage.session`) and is erased when the browser closes or when you turn it off.

**Network requests**

The extension makes no network requests, with one optional exception: the data breach check using [Have I Been Pwned](https://haveibeenpwned.com/Passwords).

- It is off by default and must be enabled explicitly in the settings (the browser asks for permission).
- It runs only when you press "Check in data breaches".
- Only the first 5 hexadecimal characters of the password's SHA-1 hash are sent (*k-anonymity*). Neither the password nor the full hash ever leave your device. The service returns a list of hashes starting with that prefix and the comparison happens locally.
- [Have I Been Pwned's privacy policy](https://haveibeenpwned.com/Privacy) applies.

**Permissions**

| Permission | Reason |
|---|---|
| `storage` | Save settings |
| `clipboardWrite`, `clipboardRead` | Copy the password and clear the clipboard only if it still contains that password |
| `alarms` | Schedule clipboard clearing |
| `offscreen` (Chrome) | Access the clipboard from the background |
| `contextMenus`, `scripting`, `activeTab` | "Generate password here" right-click item, which fills the selected field |
| `https://api.pwnedpasswords.com/*` (optional) | Data breach check, only if enabled |

**Contact**

For questions, open an issue at <https://github.com/Kerlooo/pswCreatorExtension/issues>.
