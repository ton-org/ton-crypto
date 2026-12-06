import assert from 'node:assert/strict';
import { createHash, createPublicKey, generateKeyPairSync, sign, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { mlDsa44, slhDsaSha2_192s } from '../post-quantum.mjs';

// NIST ACVP-Server, revision c719d09, gen-val/json-files/{ML,SLH}-DSA-keyGen-FIPS{204,205}.
const vectors = JSON.parse(readFileSync(new URL('./pq-keygen.json', import.meta.url), 'utf8'));
const schemes = { 'ML-DSA-44': mlDsa44, 'SLH-DSA-SHA2-192s': slhDsaSha2_192s };

for (const vector of vectors) {
    const scheme = schemes[vector.algorithm];
    const seed = Buffer.from(vector.seed, 'hex');
    const expected = Buffer.from(vector.publicKey, 'base64');

    test(`${vector.algorithm}: ACVP keyGen tcId ${vector.tcId}`, () => {
        assert.deepEqual(Buffer.from(scheme.publicKeyFromSeed(seed)), expected);
        assert.throws(() => scheme.publicKeyFromSeed());
        assert.throws(() => scheme.publicKeyFromSeed(seed.subarray(1)));
        assert.equal(seed.toString('hex'), vector.seed);
    });

    test(`${vector.algorithm}: pure signatures interoperate with OpenSSL in both directions`, () => {
        const message = Buffer.from('TON reserve key interoperability test');
        const context = Buffer.from('reserve-test');
        const { privateKey, publicKey } = generateKeyPairSync(vector.algorithm.toLowerCase());
        // SPKI for these parameter sets ends in the raw public key. Retain OpenSSL's
        // algorithm identifier and BIT STRING header to import the ACVP public key.
        const spki = publicKey.export({ type: 'spki', format: 'der' });
        const rawNativeKey = spki.subarray(-expected.length);
        const acvpKey = createPublicKey({
            format: 'der', type: 'spki', key: Buffer.concat([spki.subarray(0, -expected.length), expected]),
        });

        const sig = scheme.sign(message, seed, context);
        assert.ok(verify(null, message, { key: acvpKey, context }, sig));
        assert.equal(seed.toString('hex'), vector.seed);
        const nativeSig = sign(null, message, { key: privateKey, context });
        assert.ok(scheme.verify(message, nativeSig, rawNativeKey, context));
        assert.equal(scheme.verify(message, nativeSig, rawNativeKey), false);
        assert.equal(scheme.verify(Buffer.from('different'), nativeSig, rawNativeKey, context), false);
        assert.equal(scheme.verify(message, nativeSig, expected, context), false);
        assert.equal(scheme.verify(message, nativeSig.subarray(1), rawNativeKey, context), false);
        assert.equal(scheme.verify(message, nativeSig, rawNativeKey.subarray(1), context), false);
        nativeSig[0] ^= 1;
        assert.equal(scheme.verify(message, nativeSig, rawNativeKey, context), false);
        assert.throws(() => scheme.sign(message, seed, Buffer.alloc(256)));
    });
}

// Commitments pinned by the wallet's public fixtures. Hash the raw FIPS key, not its SPKI.
test('TON and BIP-39 reserve seeds keep the wallet commitments', () => {
    const commitments = [
        [mlDsa44, 'fc1fdfd73ab09b643e631b6f12f417a272d2d35f2ed90e84f5ca79807b2f923d',
            '00342a64d9a6ca60c905b85054d21fbb9aefc1739d5d30e30de438480b4aea914631789af8f8ce3406aed9b9f50a0cc13d09806e267e00517058b95a99d264bc'],
        [slhDsaSha2_192s, '7971c95c783e7905d18fe51f0106ca50f6bdf59cd87248d471fb898b65328772f8913021d406ed7d74a9cc9d004901d7bd637cf1dc5e501f89e993016298672413f6030142ee5486',
            '8e060ed8829e43ff0d7c3abd893fce1c5bac36f36ea473a4ef4932955203339f891d8d6e23791bc660cbb7b11f7cfde0f345654c451d7d6e4e1cc6063150b4f2'],
        [mlDsa44, '265dab8492efdf68a2c3c9fcfdb683fecf399ef67ae28e1b3faa08f15b536632',
            '8652504cb26a8abbbe5ca89416bf5ef74e4d27a9545abb99788ac187ccabb76e07107dec6a8dc148a9b16d6b9dc910d3453a37b81c459d5c7e6f349f2aa874a6'],
        [slhDsaSha2_192s, '29a2f0ae0b9523374be848a71d72d99f687c4d97ffc7a710e0aa369ee987db6112b24e6126f95d45663738a8298dc9c52dee3d5616e96400f139c30eb472593739d173252fa136bf',
            '632939f1841e3403426bbef12a40558c62d1faf5501cced0b6705e72d0a46e1134a778f3a57c8b744e22cc8b121be4399cd34fa9a05f978036f1a82ca3061b7a'],
    ];
    for (const [scheme, seed, digest] of commitments) {
        const key = scheme.publicKeyFromSeed(Buffer.from(seed, 'hex'));
        assert.equal(createHash('sha512').update(key).digest('hex'), digest);
    }
});
