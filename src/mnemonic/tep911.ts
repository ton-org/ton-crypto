import * as mnemonic from './mnemonic';

/** TEP-911 reserve key derivation for native TON and BIP-39 mnemonics. */
export const tep911 = Object.freeze({
    deriveMlDsa44Seed: mnemonic.deriveMlDsa44Seed,
    deriveSlhDsaSha2_192sSeed: mnemonic.deriveSlhDsaSha2_192sSeed,
    mnemonicToMlDsa44Seed: mnemonic.mnemonicToMlDsa44Seed,
    mnemonicToSlhDsaSha2_192sSeed: mnemonic.mnemonicToSlhDsaSha2_192sSeed,
});

/**
 * @deprecated No common standard for primary post-quantum key derivation yet.
 * For reserve keys, use tep911.deriveMlDsa44Seed instead.
 */
export const deriveMlDsa44Seed = tep911.deriveMlDsa44Seed;

/**
 * @deprecated No common standard for primary post-quantum key derivation yet.
 * For reserve keys, use tep911.deriveSlhDsaSha2_192sSeed instead.
 */
export const deriveSlhDsaSha2_192sSeed = tep911.deriveSlhDsaSha2_192sSeed;

/**
 * @deprecated No common standard for primary post-quantum key derivation yet.
 * For reserve keys, use tep911.mnemonicToMlDsa44Seed instead.
 */
export const mnemonicToMlDsa44Seed = tep911.mnemonicToMlDsa44Seed;

/**
 * @deprecated No common standard for primary post-quantum key derivation yet.
 * For reserve keys, use tep911.mnemonicToSlhDsaSha2_192sSeed instead.
 */
export const mnemonicToSlhDsaSha2_192sSeed = tep911.mnemonicToSlhDsaSha2_192sSeed;
