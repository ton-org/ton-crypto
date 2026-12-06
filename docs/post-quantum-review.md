# Reserve signature backend review

Scope: `@noble/post-quantum@0.7.1`, specifically ML-DSA-44 and SLH-DSA-SHA2-192s,
as used by `post-quantum.mjs`. Two automated source reviews examined the algorithms
separately. This is not an independent security audit or FIPS module validation.

## Interoperability

The review exercised the installed JavaScript against [NIST ACVP sample vectors at
`c719d09`](https://github.com/usnistgov/ACVP-Server/tree/c719d09ba78c58c8a2083f0967c23fafb2e088bc/gen-val/json-files).
The counts below cover the one-off review, not the number of tests shipped in CI.

| Parameter set | Key generation | Pure signature generation | Pure verification |
| --- | ---: | ---: | ---: |
| ML-DSA-44 | 25 | 90 | 15 |
| SLH-DSA-SHA2-192s | 10 | 14 | 14 |

All selected cases matched. The signing inputs included deterministic and supplied-randomness
vectors. The library API exposes the **pure** signature interface with hedged signing
and no option to select the backend's internal or prehash modes.

The regression suite checks an exact NIST raw public key per scheme in both Node and Chrome.
Node also signs and verifies in both directions with its OpenSSL implementation using a
non-empty context, checks invalid signatures and replays the wallet's public TON and BIP-39
SHA-512 commitments. These checks detect serialization and derivation changes; they do not
measure side-channel resistance.

## Findings for maintainers

* **Invalid input:** noble can generate a random key when called without a seed, and can
  throw on a wrong-length public key. The wrapper requires a seed and rejects signatures
  and public keys of incorrect length with `false`. Contexts longer than 255 bytes are
  programming errors. See [ML-DSA](https://github.com/paulmillr/noble-post-quantum/blob/0.7.1/src/ml-dsa.ts)
  and [SLH-DSA](https://github.com/paulmillr/noble-post-quantum/blob/0.7.1/src/slh-dsa.ts).
* **Secret lifetime:** the wrapper clears the expanded secret key, including when signing
  throws. The supplied seed belongs to the caller. Neither implementation clears every
  secret-derived allocation on all paths. JavaScript cannot guarantee complete erasure or
  constant-time execution. Upstream describes a self-audit of 0.6.1 and no independent
  audit of the package in its [security notes](https://github.com/paulmillr/noble-post-quantum/blob/0.7.1/README.md#security).
* **Conformance:** ML-DSA polynomial operations use JavaScript `Number` multiplication and
  division. Vector agreement does not establish compliance with the floating-point and
  intermediate-destruction requirements of [FIPS 204 §3.6](https://doi.org/10.6028/NIST.FIPS.204).
* **Browser compatibility:** the pinned SLH implementation uses `Object.hasOwn`. Apps
  supporting engines without it (including Chrome 87–92) need a compatible worker
  environment before enabling this entry point. Headless Chrome tests on a modern
  engine do not cover those versions.
* **Responsiveness:** SLH keygen took about 0.35–0.49 s and signing about 3.7–3.8 s in
  review measurements on an M1 Pro with Node 26. These are not mobile benchmarks. A wallet
  worker running either operation cannot answer health checks until it finishes. Check
  this on supported mobile devices; in particular, MyTonWallet's iOS foreground ping has a
  150 ms timeout. Interruption on iOS was inferred from the code, not reproduced.
* **Consumer cleanup:** when creating both seeds concurrently, make sure the first seed
  is still cleared if the second derivation fails. The library cannot clear buffers that
  a consumer has already received.
