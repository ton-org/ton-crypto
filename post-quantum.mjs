import { ml_dsa44 } from '@noble/post-quantum/ml-dsa.js';
import { slh_dsa_sha2_192s } from '@noble/post-quantum/slh-dsa.js';

function reserveSignatures(scheme) {
    function keyPairFromSeed(seed) {
        // Without a seed noble generates a random key pair, which would not be recoverable.
        if (seed?.length !== scheme.lengths.seed) {
            throw new RangeError(`Expected a ${scheme.lengths.seed}-byte reserve seed`);
        }
        return scheme.keygen(seed);
    }

    return Object.freeze({
        publicKeyFromSeed(seed) {
            const { publicKey, secretKey } = keyPairFromSeed(seed);
            secretKey.fill(0);
            return publicKey;
        },
        sign(message, seed, context) {
            const { secretKey } = keyPairFromSeed(seed);
            try {
                return scheme.sign(message, secretKey, { context });
            } finally {
                secretKey.fill(0);
            }
        },
        verify(message, signature, publicKey, context) {
            if (signature.length !== scheme.lengths.signature || publicKey.length !== scheme.lengths.publicKey) {
                return false;
            }
            return scheme.verify(signature, message, publicKey, { context });
        },
    });
}

export const mlDsa44 = reserveSignatures(ml_dsa44);
export const slhDsaSha2_192s = reserveSignatures(slh_dsa_sha2_192s);
