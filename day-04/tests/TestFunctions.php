<?php

namespace Codadvent\Tests;
use Exception;

class TestFunctions
{
    /**
     * @return array<string>
     * @throws Exception
     */
    public static function readTestFile(string $fileName): array
    {
        $content = file($fileName, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);

        if ($content === false) {
            throw new Exception('Error reading file');
        }

        return $content;
    }
}
