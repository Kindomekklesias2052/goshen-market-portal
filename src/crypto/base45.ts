// RFC 9285 Base45 encoding for compact alphanumeric QR codes
const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';

export function encodeBase45(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 2) {
    if (i + 1 < bytes.length) {
      const x = (bytes[i] << 8) + bytes[i + 1];
      const e = Math.floor(x / (45 * 45));
      const rem = x % (45 * 45);
      const d = Math.floor(rem / 45);
      const c = rem % 45;
      out += ALPHABET[c] + ALPHABET[d] + ALPHABET[e];
    } else {
      const x = bytes[i];
      const d = Math.floor(x / 45);
      const c = x % 45;
      out += ALPHABET[c] + ALPHABET[d];
    }
  }
  return out;
}

export function decodeBase45(input: string): Uint8Array {
  const bytes: number[] = [];
  for (let i = 0; i < input.length; i += 3) {
    const remaining = input.length - i;
    if (remaining === 1) {
      throw new Error('Invalid Base45 length');
    }
    const c = ALPHABET.indexOf(input[i]);
    const d = ALPHABET.indexOf(input[i + 1]);
    if (c < 0 || d < 0) {
      throw new Error('Invalid Base45 character');
    }
    if (remaining >= 3) {
      const e = ALPHABET.indexOf(input[i + 2]);
      if (e < 0) throw new Error('Invalid Base45 character');
      const x = c + d * 45 + e * 45 * 45;
      if (x > 65535) throw new Error('Base45 value overflow');
      bytes.push(x >> 8, x & 0xff);
    } else {
      const x = c + d * 45;
      if (x > 255) throw new Error('Base45 value overflow');
      bytes.push(x);
    }
  }
  return new Uint8Array(bytes);
}
