<?php

declare(strict_types=1);

namespace Codadvent;

use Exception;

final class SoundOfBells
{
    /**
     * @return array<string>
     * @throws Exception
     */
    public static function soundOfBells(int $numberOfBells): array
    {
        if ($numberOfBells <= 0) {
            throw new Exception('Number of bells should be greater than 0');
        }

        $dingSound = 'DING';
        $dongSound = '-DONG';
        $clangSound = '-CLANG';

        $result = [$dingSound];

        for ($i = 2; $i < $numberOfBells + 1; $i++) {
            $sound = $dingSound;

            if ($i % 2 === 0) {
                $sound = $sound . $dongSound;
            }

            if ($i % 4 === 0) {
                $sound = $sound . $clangSound;
            }

            $result[] = $sound;
        }

        return $result;
    }
}
