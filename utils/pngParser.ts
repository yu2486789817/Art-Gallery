
export interface ParsedMetadata {
    positive: string;
    negative: string;
    settings: string;
}

export const parseImageMetadata = async (file: File): Promise<ParsedMetadata> => {
    const arrayBuffer = await file.arrayBuffer();
    const data = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);
    
    // Check for PNG signature: 89 50 4E 47 0D 0A 1A 0A
    if (data[0] !== 0x89 || data[1] !== 0x50 || data[2] !== 0x4E || data[3] !== 0x47) {
        throw new Error("Not a valid PNG file");
    }

    let offset = 8; // Skip header
    const textDecoder = new TextDecoder('utf-8');
    
    while (offset < data.length) {
        // Ensure we have enough bytes for Length (4) and Type (4)
        if (offset + 8 > data.length) break;

        const length = view.getUint32(offset);
        const typeStartIndex = offset + 4;
        const type = String.fromCharCode(...Array.from(data.slice(typeStartIndex, typeStartIndex + 4)));
        
        // tEXt chunk structure: Keyword + Null (1 byte) + Text
        if (type === 'tEXt') {
            const dataStartIndex = offset + 8;
            const chunkData = data.slice(dataStartIndex, dataStartIndex + length);
            
            // Find null separator
            let nullIndex = -1;
            for(let i=0; i<chunkData.length; i++) {
                if(chunkData[i] === 0) {
                    nullIndex = i;
                    break;
                }
            }
            
            if (nullIndex > -1) {
                const keyword = textDecoder.decode(chunkData.slice(0, nullIndex));
                if (keyword === 'parameters') {
                    const text = textDecoder.decode(chunkData.slice(nullIndex + 1));
                    return processRawMetadata(text);
                }
            }
        }
        
        // Move to next chunk: Length (4) + Type (4) + Data (length) + CRC (4)
        offset += 12 + length;
    }

    throw new Error("No WebUI 'parameters' metadata found in this image.");
};

const processRawMetadata = (raw: string): ParsedMetadata => {
    // Logic based on the provided Python script
    const parts = raw.split('\n');
    let res = { positive: "", negative: "", settings: "" };
    
    for (const part of parts) {
        if (part.startsWith("Negative prompt:")) {
            res.negative = part.replace("Negative prompt: ", "");
        } else if (part.includes("Steps:")) {
            res.settings = part;
        } else if (!res.negative && !res.settings) {
            res.positive += part + "\n";
        }
    }

    return {
        positive: res.positive.trim(),
        negative: res.negative.trim(),
        settings: res.settings.trim()
    };
}
