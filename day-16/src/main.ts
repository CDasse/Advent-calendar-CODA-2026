import { readFile } from "node:fs/promises";

const SYMBOLS: Record<string, string> = {
  '*~': 'A',
  '~***': 'B',
  '~*~*': 'C',
  '~**': 'D',
  '*': 'E',
  '**~*': 'F',
  '~~*': 'G',
  '****': 'H',
  '**': 'I',
  '*~~~': 'J',
  '~*~': 'K',
  '*~**': 'L',
  '~~': 'M',
  '~*': 'N',
  '~~~': 'O',
  '*~~*': 'P',
  '~~*~': 'Q',
  '*~*': 'R',
  '***': 'S',
  '~': 'T',
  '**~': 'U',
  '***~': 'V',
  '*~~': 'W',
  '~**~': 'X',
  '~*~~': 'Y',
  '~~**': 'Z',
};

async function main() {
  const content = await returnFileContent('message.txt');
  parser(content);
}

async function returnFileContent(name: string): Promise<string> {
  return readFile(name, "utf-8");
}

function parser(fileContent: string): void {
  const words = fileContent.trim()
      .replaceAll(/\s+/g, "")
      .split("//");

  const result = words.map(word => {
    return toAlphabet(word);
  });

  console.log(result.join(" "));
}

export function toAlphabet(input: string): string {
  const inputWithoutSeparator = input.split("/");

  return inputWithoutSeparator.map((char) => SYMBOLS[char] ?? "?").join("");
}

main();