/**
 * E2E encryption: ECDH P-256 key exchange + AES-GCM for message content.
 * Private keys never leave the client.
 */

const ALGORITHM_ECDH = { name: 'ECDH', namedCurve: 'P-256' };
const ALGORITHM_AES = { name: 'AES-GCM', length: 256 };
const IV_LENGTH = 12;
const SALT_LENGTH = 16;

function b64encode(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

function b64decode(str: string): ArrayBuffer {
  const binary = atob(str);
  const buf = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) buf[i] = binary.charCodeAt(i);
  return buf.buffer;
}

export async function generateKeyPair(): Promise<{ publicKey: string; privateKey: string }> {
  const pair = await crypto.subtle.generateKey(ALGORITHM_ECDH, true, ['deriveBits']);
  const [pub, priv] = await Promise.all([
    crypto.subtle.exportKey('spki', pair.publicKey),
    crypto.subtle.exportKey('pkcs8', pair.privateKey),
  ]);
  return {
    publicKey: b64encode(pub),
    privateKey: b64encode(priv),
  };
}

export async function importPublicKey(publicKeyB64: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'spki',
    b64decode(publicKeyB64),
    ALGORITHM_ECDH,
    true,
    [],
  );
}

export async function importPrivateKey(privateKeyB64: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'pkcs8',
    b64decode(privateKeyB64),
    ALGORITHM_ECDH,
    true,
    ['deriveBits'],
  );
}

export async function deriveSharedSecret(
  myPrivateKey: CryptoKey,
  theirPublicKey: CryptoKey,
): Promise<ArrayBuffer> {
  return crypto.subtle.deriveBits(
    { name: 'ECDH', public: theirPublicKey },
    myPrivateKey,
    256,
  );
}

export async function encrypt(
  plaintext: string,
  sharedSecret: ArrayBuffer,
  _salt?: Uint8Array,
): Promise<{ encrypted: string; iv: string; salt: string }> {
  const salt = _salt || crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const hash = await crypto.subtle.digest('SHA-256', sharedSecret);
  const key = await crypto.subtle.importKey('raw', hash, ALGORITHM_AES, false, ['encrypt']);
  const encoded = new TextEncoder().encode(plaintext);
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return {
    encrypted: b64encode(cipher),
    iv: b64encode(iv),
    salt: b64encode(salt),
  };
}

export async function decrypt(
  encryptedB64: string,
  ivB64: string,
  _saltB64: string,
  sharedSecret: ArrayBuffer,
): Promise<string> {
  const iv = new Uint8Array(b64decode(ivB64));
  const hash = await crypto.subtle.digest('SHA-256', sharedSecret);
  const key = await crypto.subtle.importKey('raw', hash, ALGORITHM_AES, false, ['decrypt']);
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    b64decode(encryptedB64),
  );
  return new TextDecoder().decode(decrypted);
}
