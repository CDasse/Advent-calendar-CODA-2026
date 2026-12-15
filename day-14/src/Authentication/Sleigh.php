<?php

declare(strict_types=1);

namespace Authentication;

final class Sleigh
{
    public static function isValidCode(?string $input): bool
    {
        if ($input === null) return false;

        $pattern = '/^ELF-([A-Z]{2}\d{2}-){2}[A-Z]{2}\d{2}[XZ]$/';

        if (preg_match($pattern, $input) === 0) return false;

        $digitSum = (int) $input[6] + (int) $input[7] + (int) $input[11] + (int) $input[12] + (int) $input[16] + (int) $input[17];

        return $digitSum % 2 === 0
            ? $input[18] === 'X'
            : $input[18] === 'Z';
    }
}
