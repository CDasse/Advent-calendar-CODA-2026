<?php

declare(strict_types=1);

namespace Benchmarks;

use Authentication\Sleigh;
use PhpBench\Attributes as Bench;

#[Bench\BeforeMethods('init')]
#[Bench\Iterations(5)]
#[Bench\Revs(1)]
class SleighBench
{
    /** @var list<string> */
    private array $codes = [];

    public function init(): void
    {
        $lines = file(__DIR__ . '/../codes', FILE_IGNORE_NEW_LINES);

        if ($lines === false) {
            throw new \RuntimeException('Impossible de lire le fichier codes.');
        }

        $this->codes = $lines;
    }

    public function benchIsValidCode(): void
    {
        foreach ($this->codes as $code) {
            Sleigh::isValidCode($code);
        }
    }
}
