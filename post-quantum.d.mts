export interface ReserveSignatureScheme {
    /** Raw FIPS public key, not a hash or a SubjectPublicKeyInfo structure. */
    publicKeyFromSeed(seed: Uint8Array): Uint8Array;
    /** Sign the original message, with fresh randomness and an optional context of up to 255 bytes. */
    sign(message: Uint8Array, seed: Uint8Array, context?: Uint8Array): Uint8Array;
    verify(message: Uint8Array, signature: Uint8Array, publicKey: Uint8Array, context?: Uint8Array): boolean;
}

/** ML-DSA-44: 32-byte seed, 1,312-byte public key. */
export const mlDsa44: ReserveSignatureScheme;
/** SLH-DSA-SHA2-192s: 72-byte seed (SK.seed || SK.prf || PK.seed), 48-byte public key. */
export const slhDsaSha2_192s: ReserveSignatureScheme;
