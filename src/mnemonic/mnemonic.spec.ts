/**
 * Copyright (c) Whales Corp. 
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import * as tonCrypto from "..";
import { getSecureRandomBytes } from "../primitives/getSecureRandom";
import { mnemonicFromRandomSeed, mnemonicToPrivateKey, mnemonicToWalletKey, mnemonicValidate } from "./mnemonic";

const { mnemonicNew, tep911 } = tonCrypto;
const { deriveMlDsa44Seed, deriveSlhDsaSha2_192sSeed, mnemonicToMlDsa44Seed, mnemonicToSlhDsaSha2_192sSeed } = tep911;

const testVectors = [
    {
        mnemonics: ['hospital', 'stove', 'relief', 'fringe', 'tongue', 'always', 'charge', 'angry', 'urge',
            'sentence', 'again', 'match', 'nerve', 'inquiry', 'senior', 'coconut', 'label', 'tumble',
            'carry', 'category', 'beauty', 'bean', 'road', 'solution'],
        key: '9d659a6c2234db7f6e4f977e6e8653b9f5946d557163f31034011375d8f3f97df6c450a16bb1c514e22f1977e390a3025599aa1e7b00068a6aacf2119484c1bd'
    },
    {
        mnemonics: [
            'dose', 'ice', 'enrich',
            'trigger', 'test', 'dove',
            'century', 'still', 'betray',
            'gas', 'diet', 'dune',
            'use', 'other', 'base',
            'gym', 'mad', 'law',
            'immense', 'village', 'world',
            'example', 'praise', 'game'
        ],
        key: '119dcf2840a3d56521d260b2f125eedc0d4f3795b9e627269a4b5a6dca8257bdc04ad1885c127fe863abb00752fa844e6439bb04f264d70de7cea580b32637ab'
    },
    {
        mnemonics: [
            'hobby', 'coil', 'wisdom',
            'mechanic', 'fossil', 'pretty',
            'enough', 'attract', 'since',
            'choice', 'exhaust', 'hazard',
            'kit', 'oven', 'damp',
            'flip', 'hawk', 'tribe',
            'spice', 'glare', 'step',
            'hammer', 'apple', 'number'
        ],
        key: '764c63ecdc92b331caf3c5a81c483da8444d4ac87d87af9e3cd36ae207d94e5199ac861b19db16bc0f01adfc6897f4760dfc44f9415284c78689d4fcc28b94f7'
    },
    {
        mnemonics: [
            'now', 'wide', 'tag',
            'purity', 'diamond', 'coin',
            'unit', 'rack', 'device',
            'replace', 'cheap', 'deposit',
            'mention', 'fence', 'elite',
            'elder', 'city', 'measure',
            'reward', 'lion', 'chef',
            'promote', 'depart', 'connect'
        ],
        key: '2a8a63e0467f1f4148e0be0cc13e922d726f0b1c29272d6743eb83cf5549128f313abf58635fd310310d1debd54f4fe1fd63631ced044ba0af96b67b85eed31b'
    },
    {
        mnemonics: [
            'clinic', 'toward', 'wedding',
            'category', 'tip', 'spin',
            'purity', 'absent', 'army',
            'gun', 'brain', 'happy',
            'move', 'company', 'that',
            'cheap', 'tank', 'way',
            'shoe', 'awkward', 'pole',
            'protect', 'wear', 'crystal'
        ],
        key: 'e5e78a8e1e509da180bc5aeb8af1a37d4311c5110402842925760a4035119362b1f8a0b9b4c2353ddfad8937ed396fb7670e88e8b72128b15006839a2a86be47'
    }
]

describe('mnemonic', () => {
    it('should generate mnemonics', async () => {
        expect((await mnemonicNew()).length).toBe(24);
    });
    it('should validate mnemonics', async () => {
        expect(await mnemonicValidate(['a'])).toBe(false);
        expect(await mnemonicValidate([
            'hospital', 'stove', 'relief', 'fringe', 'tongue', 'always', 'charge', 'angry', 'urge',
            'sentence', 'again', 'match', 'nerve', 'inquiry', 'senior', 'coconut', 'label', 'tumble',
            'carry', 'category', 'beauty', 'bean', 'road', 'solution'])
        ).toBe(true);
    });

    for (let i = 0; i < testVectors.length; i++) {
        it('should match vector #' + i, async () => {
            let key = await mnemonicToPrivateKey(testVectors[i].mnemonics);
            let wk = await mnemonicToWalletKey(testVectors[i].mnemonics);
            expect(key.secretKey.toString('hex')).toEqual(testVectors[i].key);
            expect(wk.secretKey.toString('hex')).toEqual(testVectors[i].key);
        });
    }
    it('should generate same keys for mnemonicToPrivateKey and mnemonicToWalletKey', async () => {
        for (let i = 0; i < 10; i++) {
            let k = await mnemonicNew();
            let key = await mnemonicToPrivateKey(k);
            let wk = await mnemonicToWalletKey(k);
            expect(key.secretKey.toString('hex')).toEqual(wk.secretKey.toString('hex'));
            expect(key.publicKey.toString('hex')).toEqual(wk.publicKey.toString('hex'));
        }
    });
    it('should generate mnemonics from random seed', async () => {
        await mnemonicFromRandomSeed(await getSecureRandomBytes(32));
    });

    it('keeps the original reserve seed exports as aliases of the TEP-911 functions', () => {
        expect(tonCrypto.deriveMlDsa44Seed).toBe(tep911.deriveMlDsa44Seed);
        expect(tonCrypto.deriveSlhDsaSha2_192sSeed).toBe(tep911.deriveSlhDsaSha2_192sSeed);
        expect(tonCrypto.mnemonicToMlDsa44Seed).toBe(tep911.mnemonicToMlDsa44Seed);
        expect(tonCrypto.mnemonicToSlhDsaSha2_192sSeed).toBe(tep911.mnemonicToSlhDsaSha2_192sSeed);
    });

    it('should derive both post-quantum seeds from the public TON mnemonic vector', async () => {
        const words = ('century property cereal retire proud umbrella combine pretty shop obscure tired once ' +
            'proof brave little siren ritual mass float ahead border shadow piano snap').split(' ');
        expect((await mnemonicToMlDsa44Seed(words)).toString('hex')).toBe(
            'fc1fdfd73ab09b643e631b6f12f417a272d2d35f2ed90e84f5ca79807b2f923d');
        expect((await mnemonicToSlhDsaSha2_192sSeed(words)).toString('hex')).toBe(
            '7971c95c783e7905d18fe51f0106ca50f6bdf59cd87248d471fb898b65328772' +
            'f8913021d406ed7d74a9cc9d004901d7bd637cf1dc5e501f89e993016298672413f6030142ee5486');
    });

    it('should normalize mnemonic words and preserve the mnemonic password', async () => {
        const words = ('champion keen grief silent paddle apart use panda turkey glimpse avoid poverty ' +
            'aerobic attack social rebuild truth alley mansion enact soccer wash inject champion').split(' ');
        const input = words.map(word => ' ' + word.toUpperCase() + ' ');
        const password = 'Test Password';
        expect((await mnemonicToMlDsa44Seed(input, password)).toString('hex')).toBe(
            '9af426193b140449b09ac7286feb1546e9648e52acc376949d273fa410e31961');
        expect((await mnemonicToSlhDsaSha2_192sSeed(input, password)).toString('hex')).toBe(
            '56f2c115d2fdaf0c285d9e3af0190fe02096b6f70de4dfe03ec7438ec3880b0b' +
            '655e92c0cda8b05f46381059d19f3eac1235c6ff0838c41e49c5d926fa3db94724a62868d51f8cca');
    });

    it('derives the reserve seeds from the BIP-39 root before the account path', async () => {
        // "abandon" 23 times followed by "art", with an empty BIP-39 passphrase.
        const rootHex = '408b285c123836004f4b8842c89324c1f01382450c0d439af345ba7fc49acf70' +
            '5489c6fc77dbd4e3dc1dd8cc6bc9f043db8ada1e243c4a0eafb290d399480840';
        const root = Buffer.from(rootHex, 'hex');
        expect((await deriveMlDsa44Seed(root)).toString('hex')).toBe(
            '265dab8492efdf68a2c3c9fcfdb683fecf399ef67ae28e1b3faa08f15b536632');
        expect((await deriveSlhDsaSha2_192sSeed(root)).toString('hex')).toBe(
            '29a2f0ae0b9523374be848a71d72d99f687c4d97ffc7a710e0aa369ee987db61' +
            '12b24e6126f95d45663738a8298dc9c52dee3d5616e96400f139c30eb472593739d173252fa136bf');
        expect(root.toString('hex')).toBe(rootHex);
        for (const derive of [deriveMlDsa44Seed, deriveSlhDsaSha2_192sSeed]) {
            const rejected = await derive(Buffer.alloc(32)).then(() => false, () => true);
            expect(rejected).toBe(true);
        }
    });

    it('derives separate reserve seeds for BIP-39 accounts, including index zero', async () => {
        const root = Buffer.from('5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc1' +
            '9a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4', 'hex');
        const ml = await deriveMlDsa44Seed(root, 0);
        const slh = await deriveSlhDsaSha2_192sSeed(root, 0);
        expect(ml.toString('hex')).toBe('eda6003fa32c434983f22087f31b86e91380e54e18b29614fa3f180f6a7e95d1');
        expect(slh.toString('hex')).toBe(
            'b338f43b00d2e618a4b98af1a362339043c1167656032e366232be894049c5d6' +
            'f8e49c63f19d12a6105ecaa9b3f07a278710d327a413b100ccc8c4c8e9c67b0d2a4ff839834b55d6');
        expect(await deriveMlDsa44Seed(root, 1)).not.toEqual(ml);
        expect(await deriveSlhDsaSha2_192sSeed(root, 1)).not.toEqual(slh);
    });

    it('rejects invalid TON account indices', async () => {
        for (const derive of [deriveMlDsa44Seed, deriveSlhDsaSha2_192sSeed]) {
            for (const index of [-1, 0.5, 0x80000000]) {
                const rejected = await derive(Buffer.alloc(64), index).then(() => false, err => err instanceof RangeError);
                expect(rejected).toBe(true);
            }
        }
    });
});
