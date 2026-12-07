import { readFile } from "node:fs/promises";

const SYMBOLS: Record<string, number> = {
    '☃': -2,
    '❄': -1,
    '0': 0,
    '*': 1,
    '✦': 2,
};

async function main() {
    const content = await returnFileContent('../gqs.txt');
    averageScore(content);
}

async function returnFileContent(name: string): Promise<string> {
    return readFile(name, "utf-8");
}

function averageScore(fileContent: string): void {
    const lines = fileContent.trim()
        .split(/\r?\n/);

    let sum = 0;
    let i = 1;
    let invalidLines = [];

    lines.map(line => {
        const result = toDecimal(line);

        if (result == null) {
            invalidLines.push(`Ligne ${i} : ${line}`);
            i++;
            return;
        }

        sum += result;
        i++;
    });

    console.log("✅ Moyenne des GQS valides : %d \n\n %d lignes à corriger : \n%s",
        sum/(i - 1 - invalidLines.length),
        invalidLines.length,
        invalidLines.join('\n')
    );
}

export function toDecimal(input: string): number|null {
    const isValid = input.length > 0 && [...input].every((char) => SYMBOLS[char] !== undefined);

    return isValid
        ? [...input].reverse()
            .map((char, index) => SYMBOLS[char] * Math.pow(5, index))
            .reduce((sum, value) => sum + value, 0)
        : null;
}

main();