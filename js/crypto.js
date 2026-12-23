/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* ==========================================================================
   SHRI VITTAM — Local Vault Encryption (Web Crypto AES-256-GCM + PBKDF2)
   100% browser-native, zero external libraries, zero network calls.
   ========================================================================== */

window.SVCrypto = (() => {
  const ITERATIONS = 150000;
  const VERIFIER_TEXT = 'SHRI_VITTAM_VAULT_OK_V1';

  function hasWebCrypto() {
    return !!(window.crypto && window.crypto.subtle);
  }

  function bytesToBase64(bytes) {
    let bin = '';
    const arr = new Uint8Array(bytes);
    for (let i = 0; i < arr.length; i++) {
      bin += String.fromCharCode(arr[i]);
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  async function deriveKey(passphrase, salt, iterations = ITERATIONS) {
    const enc = new TextEncoder();
    const baseKey = await window.crypto.subtle.importKey(
      'raw',
      enc.encode(passphrase),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    return window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations,
        hash: 'SHA-256'
      },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptString(plaintext, passphrase) {
    if (!hasWebCrypto()) {
      throw new Error('Web Crypto API is unavailable in this browser context.');
    }
    const enc = new TextEncoder();
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passphrase, salt, ITERATIONS);
    const cipherBuf = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      enc.encode(plaintext)
    );
    return {
      format: 'shri-vittam-encrypted',
      version: 1,
      kdf: 'PBKDF2-SHA256',
      cipher: 'AES-256-GCM',
      iterations: ITERATIONS,
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(cipherBuf),
      createdAt: new Date().toISOString()
    };
  }

  async function decryptString(envelope, passphrase) {
    if (!hasWebCrypto()) {
      throw new Error('Web Crypto API is unavailable in this browser context.');
    }
    if (!envelope || envelope.format !== 'shri-vittam-encrypted' || !envelope.salt || !envelope.iv || !envelope.ciphertext) {
      throw new Error('Invalid encrypted backup envelope.');
    }
    const salt = base64ToBytes(envelope.salt);
    const iv = base64ToBytes(envelope.iv);
    const ciphertext = base64ToBytes(envelope.ciphertext);
    const iterations = Number(envelope.iterations) || ITERATIONS;
    const key = await deriveKey(passphrase, salt, iterations);
    const plainBuf = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    );
    return new TextDecoder().decode(plainBuf);
  }

  async function createVaultVerifier(passphrase) {
    return encryptString(VERIFIER_TEXT, passphrase);
  }

  async function verifyVaultPassphrase(verifier, passphrase) {
    try {
      const decrypted = await decryptString(verifier, passphrase);
      return decrypted === VERIFIER_TEXT;
    } catch {
      return false;
    }
  }

  return {
    hasWebCrypto,
    encryptString,
    decryptString,
    createVaultVerifier,
    verifyVaultPassphrase
  };
})();
