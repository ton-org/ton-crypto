/**
 * Copyright (c) Whales Corp. 
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */


import { sha512, sha512_fallback, sha512_sync } from "./sha512";

// Test Vectors
// https://www.di-mgt.com.au/sha_testvectors.html
const VECTORS = [
    { value: 'abc', output: 'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f' },
    { value: '', output: 'cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e' },
    { value: 'abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq', output: '204a8fc6dda82f0a0ced7beb8e08a41657c16ef468b228a8279be331a703c33596fd15c13b1b07f9aa1d3bea57789ca031ad85c7a71dd70354ec631238ca3445' },
    { value: 'abcdefghbcdefghicdefghijdefghijkefghijklfghijklmghijklmnhijklmnoijklmnopjklmnopqklmnopqrlmnopqrsmnopqrstnopqrstu', output: '8e959b75dae313da8cf4f72814fc143f8f7779c6eb9f7fa17299aeadb6889018501d289e4900f7e4331b99dec4b5433ac7d329eeb6dd26545e96e55b874be909' }
];

describe('sha512', () => {
    it('should process test vectors', async () => {
        for (let vec of VECTORS) {
            let expected = Buffer.from(vec.output, 'hex');
            let res = await sha512(vec.value);
            expect(res).toEqual(expected);
            res = await sha512(Buffer.from(vec.value, 'utf-8'));
            expect(res).toEqual(expected);
        }
    });

    it('should process test vectors for fallback', async () => {
        for (let vec of VECTORS) {
            let expected = Buffer.from(vec.output, 'hex');
            let res = await sha512_fallback(vec.value);
            expect(res).toEqual(expected);
            res = await sha512_fallback(Buffer.from(vec.value, 'utf-8'));
            expect(res).toEqual(expected);
        }
    });

    it('should process test vectors synchronously', () => {
        for (const vec of VECTORS) {
            const expected = Buffer.from(vec.output, 'hex');
            expect(sha512_sync(vec.value)).toEqual(expected);
            expect(sha512_sync(Buffer.from(vec.value, 'utf-8'))).toEqual(expected);
        }
    });

    it('should hash only the selected bytes of a buffer', async () => {
        const data = Buffer.from([1, 0, 128, 255, 2]);
        expect(sha512_sync(data.subarray(1, 4))).toEqual(await sha512(Buffer.from([0, 128, 255])));
    });
});
