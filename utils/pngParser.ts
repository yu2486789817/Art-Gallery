
export interface ParsedMetadata {
    positive: string;
    negative: string;
    settings: string;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
const METADATA_KEYWORD = 'parameters';

const utf8 = new TextDecoder('utf-8');
const strictUtf8 = new TextDecoder('utf-8', { fatal: true });
const latin1 = new TextDecoder('latin1');

export const parseImageMetadata = async (file: File): Promise<ParsedMetadata> => {
    const arrayBuffer = await file.arrayBuffer();
    const data = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);

    if (data.length < PNG_SIGNATURE.length || PNG_SIGNATURE.some((byte, i) => data[i] !== byte)) {
        throw new Error("Not a valid PNG file");
    }

    let offset = PNG_SIGNATURE.length;

    // Each chunk: Length (4) + Type (4) + Data (length) + CRC (4)
    while (offset + 8 <= data.length) {
        const length = view.getUint32(offset);
        const type = String.fromCharCode(...data.subarray(offset + 4, offset + 8));
        const chunk = data.subarray(offset + 8, offset + 8 + length);

        if (type === 'tEXt' || type === 'zTXt' || type === 'iTXt') {
            const text = await readTextChunk(type, chunk, METADATA_KEYWORD);
            if (text !== null) {
                return processRawMetadata(text);
            }
        }
        if (type === 'IEND') break;

        offset += 12 + length;
    }

    throw new Error("No WebUI 'parameters' metadata found in this image.");
};

/**
 * Returns the text of a PNG text chunk if its keyword matches, otherwise null.
 *
 *   tEXt: keyword \0 text                                     (Latin-1)
 *   zTXt: keyword \0 method text                              (Latin-1, zlib-compressed)
 *   iTXt: keyword \0 flag method language \0 translated \0 text  (UTF-8, zlib if flag = 1)
 *
 * WebUI saves `parameters` through Pillow, which writes tEXt but silently switches to
 * iTXt as soon as the text has a character outside Latin-1 (Chinese, "—", emoji...).
 */
const readTextChunk = async (type: string, chunk: Uint8Array, keyword: string): Promise<string | null> => {
    const keywordEnd = chunk.indexOf(0);
    if (keywordEnd < 0 || latin1.decode(chunk.subarray(0, keywordEnd)) !== keyword) {
        return null;
    }
    const body = chunk.subarray(keywordEnd + 1);

    if (type === 'tEXt') {
        return decodeLatin1Text(body);
    }
    if (type === 'zTXt') {
        return decodeLatin1Text(await inflate(body.subarray(1)));
    }

    // iTXt
    const isCompressed = body[0] === 1;
    const languageEnd = body.indexOf(0, 2);
    const translatedKeywordEnd = languageEnd < 0 ? -1 : body.indexOf(0, languageEnd + 1);
    if (translatedKeywordEnd < 0) {
        return null;
    }
    const text = body.subarray(translatedKeywordEnd + 1);
    return utf8.decode(isCompressed ? await inflate(text) : text);
};

// tEXt is Latin-1 by spec (that is what WebUI writes), but some tools put UTF-8 there anyway.
// Latin-1 text with accented characters is almost never valid UTF-8, so try UTF-8 strictly first.
const decodeLatin1Text = (bytes: Uint8Array): string => {
    try {
        return strictUtf8.decode(bytes);
    } catch {
        return latin1.decode(bytes);
    }
};

// zTXt/iTXt use a zlib stream, which is what DecompressionStream calls "deflate".
const inflate = async (bytes: Uint8Array): Promise<Uint8Array> => {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
};

// One "Key: value" pair of WebUI's settings line (same pattern WebUI's own infotext parser uses).
const SETTING_PATTERN = /\s*(\w[\w \-\/]+):\s*("(?:\\.|[^\\"])+"|[^,]*)(?:,|$)/g;

/**
 * Splits WebUI infotext into prompt, negative prompt and settings:
 *
 *   <prompt, any number of lines>
 *   Negative prompt: <negative prompt, any number of lines>
 *   Steps: 28, Sampler: ..., CFG scale: 7, Seed: ...
 *
 * Like WebUI, the last line is taken as settings only if it holds at least three pairs.
 */
const processRawMetadata = (raw: string): ParsedMetadata => {
    const lines = raw.trim().split('\n');

    let settings = '';
    if ((lines[lines.length - 1].match(SETTING_PATTERN) ?? []).length >= 3) {
        settings = lines.pop()!;
    }

    const positive: string[] = [];
    const negative: string[] = [];
    let inNegative = false;
    for (let line of lines) {
        line = line.trim();
        if (line.startsWith('Negative prompt:')) {
            inNegative = true;
            line = line.slice('Negative prompt:'.length).trim();
        }
        (inNegative ? negative : positive).push(line);
    }

    return {
        positive: positive.join('\n').trim(),
        negative: negative.join('\n').trim(),
        settings: settings.trim()
    };
}
