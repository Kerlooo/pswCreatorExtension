// Sorgente unica delle traduzioni: `npm run i18n` genera _locales/*/messages.json.
// Formato: chiave -> [italiano, inglese]. I segnaposto $1, $2... diventano
// placeholder di chrome.i18n.
export const MESSAGES = {
  langCode: ["it", "en"],
  extName: ["Psw Creator", "Psw Creator"],
  extDescription: ["Genera password sicure con un click.", "Generate strong passwords in one click."],
  actionTitle: ["Genera password", "Generate password"],

  cmdOpen: ["Apri il generatore", "Open the generator"],
  cmdCopy: ["Copia subito una nuova password", "Copy a new password right away"],
  menuFill: ["Genera password qui", "Generate password here"],

  modePassword: ["Password", "Password"],
  modePassphrase: ["Passphrase", "Passphrase"],
  modePin: ["PIN", "PIN"],
  words: ["Parole", "Words"],
  separator: ["Separatore", "Separator"],
  sepDash: ["Trattino (-)", "Dash (-)"],
  sepSpace: ["Spazio", "Space"],
  sepDot: ["Punto (.)", "Dot (.)"],
  sepUnderscore: ["Underscore (_)", "Underscore (_)"],
  sepNone: ["Nessuno", "None"],
  language: ["Lingua delle parole", "Word language"],
  langAuto: ["Come il browser", "Same as browser"],
  capitalize: ["Iniziali maiuscole", "Capitalize words"],
  addNumber: ["Aggiungi un numero", "Add a number"],
  digitsCount: ["Cifre", "Digits"],
  errWords: ["Il numero di parole deve essere tra $1 e $2", "Number of words must be between $1 and $2"],
  errPinLength: ["Il PIN deve avere tra $1 e $2 cifre", "PIN must have between $1 and $2 digits"],

  passwordLabel: ["Password generata", "Generated password"],
  regenerate: ["Rigenera", "Regenerate"],
  copy: ["Copia", "Copy"],
  copied: ["Copiata", "Copied"],
  copyFailed: ["Copia non riuscita, usa Ctrl+C", "Copy failed, use Ctrl+C"],

  length: ["Lunghezza", "Length"],
  upper: ["Maiuscole (A-Z)", "Uppercase (A-Z)"],
  lower: ["Minuscole (a-z)", "Lowercase (a-z)"],
  digits: ["Numeri (0-9)", "Numbers (0-9)"],
  symbols: ["Simboli (!@#...)", "Symbols (!@#...)"],
  customSymbolsPlaceholder: ["Solo questi simboli (vuoto = tutti)", "Only these symbols (empty = all)"],
  customSymbolsHint: ["Usa solo questi simboli, utile per siti con restrizioni", "Use only these symbols, useful for sites with restrictions"],
  excludeAmbiguous: ["Escludi caratteri ambigui (Il1O0)", "Exclude ambiguous characters (Il1O0)"],

  strength0: ["Debole", "Weak"],
  strength1: ["Discreta", "Fair"],
  strength2: ["Buona", "Good"],
  strength3: ["Forte", "Strong"],
  strength4: ["Fortissima", "Very strong"],
  strengthBits: ["$1 ($2 bit)", "$1 ($2 bits)"],

  errLength: ["La lunghezza deve essere tra $1 e $2", "Length must be between $1 and $2"],
  errNoCharset: ["Seleziona almeno un set di caratteri", "Select at least one character set"],
};
