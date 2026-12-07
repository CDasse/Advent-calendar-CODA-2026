import {toDecimal} from "../src/gqs.parser";

describe('toDecimal', () => {
    test.each([
        ['☃', -2],
        ['❄', -1],
        ['0', 0],
        ['*', 1],
        ['✦', 2],
        ['✦*0❄', 274],
        ['✦**', 56],
        ['✦00*0❄✦', 31372],
    ])('returns %d for "%s"', (gqs: string, expected: number) => {
        expect(toDecimal(gqs)).toBe(expected);
    });
});
