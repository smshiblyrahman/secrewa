import {
  generateKeyPair,
  importPrivateKey,
  importPublicKey,
  deriveSharedSecret,
  encrypt,
  decrypt,
} from './EncryptionService';

const STORAGE_PUBLIC = 'securewa_public_key';
const STORAGE_PRIVATE = 'securewa_private_key';
const CACHE_PREFIX = 'securewa_shared_';

const sharedSecretCache = new Map<string, ArrayBuffer>();

export async function initKeys(): Promise<{ publicKey: string }> {
  const existing = localStorage.getItem(STORAGE_PUBLIC);
  if (existing) return { publicKey: existing };
  const { publicKey, privateKey } = await generateKeyPair();
  localStorage.setItem(STORAGE_PUBLIC, publicKey);
  localStorage.setItem(STORAGE_PRIVATE, privateKey);
  return { publicKey };
}

export function getPublicKey(): string | null {
  return localStorage.getItem(STORAGE_PUBLIC);
}

async function getPrivateKey(): Promise<CryptoKey> {
  const raw = localStorage.getItem(STORAGE_PRIVATE);
  if (!raw) throw new Error('No private key');
  return importPrivateKey(raw);
}

export async function getSharedSecret(theirUserId: string, theirPublicKeyB64: string): Promise<ArrayBuffer> {
  const cacheKey = theirUserId;
  if (sharedSecretCache.has(cacheKey)) return sharedSecretCache.get(cacheKey)!;
  const myPrivate = await getPrivateKey();
  const theirPublic = await importPublicKey(theirPublicKeyB64);
  const secret = await deriveSharedSecret(myPrivate, theirPublic);
  sharedSecretCache.set(cacheKey, secret);
  return secret;
}

export async function encryptForUser(
  plaintext: string,
  theirUserId: string,
  theirPublicKeyB64: string,
): Promise<{ encrypted: string; iv: string; salt: string }> {
  const secret = await getSharedSecret(theirUserId, theirPublicKeyB64);
  return encrypt(plaintext, secret);
}

export async function decryptFromUser(
  encryptedB64: string,
  ivB64: string,
  saltB64: string,
  theirUserId: string,
  theirPublicKeyB64: string,
): Promise<string> {
  const secret = await getSharedSecret(theirUserId, theirPublicKeyB64);
  return decrypt(encryptedB64, ivB64, saltB64 || '', secret);
}

/** Fallback when no E2E: pass-through (plaintext). */
export function encryptFallback(plaintext: string): { encrypted: string; iv: string; salt: string } {
  return {
    encrypted: btoa(unescape(encodeURIComponent(plaintext))),
    iv: '',
    salt: '',
  };
}

export function decryptFallback(encryptedB64: string): string {
  return decodeURIComponent(escape(atob(encryptedB64)));
}
