import { mlDsa44, slhDsaSha2_192s } from '../post-quantum.mjs';
import vectors from './pq-keygen.json';

const schemes = { 'ML-DSA-44': mlDsa44, 'SLH-DSA-SHA2-192s': slhDsaSha2_192s };

for (const vector of vectors) {
    it(`${vector.algorithm}: derives the ACVP public key and signs in Chrome`, () => {
        const scheme = schemes[vector.algorithm];
        const seed = Buffer.from(vector.seed, 'hex');
        const publicKey = scheme.publicKeyFromSeed(seed);
        expect(Buffer.from(publicKey).toString('base64')).toBe(vector.publicKey);
        const message = new Uint8Array([1, 2, 3]);
        const signature = scheme.sign(message, seed);
        expect(scheme.verify(message, signature, publicKey)).toBe(true);
        expect(scheme.verify(message, signature, publicKey, new Uint8Array([1]))).toBe(false);
    });
}
