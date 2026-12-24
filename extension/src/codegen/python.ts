const KEYWORDS = new Set(
  (
    'False None True and as assert async await break class continue def del ' +
    'elif else except finally for from global if import in is lambda nonlocal ' +
    'not or pass raise return try while with yield'
  ).split(' ')
);

/** Names whose reuse would break later cells: library aliases and common built-ins. */
const RESERVED = new Set(
  (
    'pd np plt sns smf sm stats model print list dict set str int float bool ' +
    'len sum min max range type open round sorted abs'
  ).split(' ')
);

export function isIdentifier(name: string): boolean {
  return /^[\p{L}_][\p{L}\p{N}_]*$/u.test(name) && !KEYWORDS.has(name);
}

export function isReserved(name: string): boolean {
  return KEYWORDS.has(name) || RESERVED.has(name);
}

/** Write text as a Python string literal. */
export function pyString(text: string, quote: '"' | "'" = '"'): string {
  const escaped = text
    .replace(/\\/g, '\\\\')
    .split(quote)
    .join('\\' + quote)
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');
  return quote + escaped + quote;
}

export function pyList(items: string[]): string {
  return `[${items.map(item => pyString(item)).join(', ')}]`;
}

/** Write a column name for a statsmodels formula. */
export function formulaName(name: string): string {
  return isIdentifier(name) ? name : `Q(${pyString(name, "'")})`;
}
