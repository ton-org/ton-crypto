/**
 * Copyright (c) Whales Corp. 
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import jsSHA from 'jssha';
import { hmac_sha512 as internal } from '@ton/crypto-primitives';

export async function hmac_sha512_fallback(key: string | Buffer, data: string | Buffer): Promise<Buffer> {
    let keyBuffer: Buffer = typeof key === 'string' ? Buffer.from(key, 'utf-8') : key;
    let dataBuffer: Buffer = typeof data === 'string' ? Buffer.from(data, 'utf-8') : data;
    const shaObj = new jsSHA("SHA-512", "UINT8ARRAY", {
        hmacKey: { value: keyBuffer, format: "UINT8ARRAY" },
    });
    shaObj.update(dataBuffer);
    const hmac = shaObj.getHash("UINT8ARRAY");
    return Buffer.from(hmac.buffer, hmac.byteOffset, hmac.byteLength);
}

export function hmac_sha512(key: string | Buffer, data: string | Buffer): Promise<Buffer> {
    return internal(key, data);
}