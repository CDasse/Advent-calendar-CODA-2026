<?php

declare(strict_types=1);

namespace Codadvent;

final class PortalDetector
{
    public const string SLEEPING = 'DORMANT';
    public const string AWAIKENING = "REVEIL";
    public const string OPENING = "OUVERTURE";
    public const string STABLE = "STABLE";
    public const string DANGER = "DANGER";

    public static function getFileResume(): string
    {
        $sleeping = 0;
        $awakening = 0;
        $opening = 0;
        $stable = 0;
        $danger = 0;

        $sequences = self::readSequenceFile(__DIR__ . '/../../measures');

        foreach ($sequences as $sequence) {
            $result = self::sequenceMeaning($sequence);

            switch($result) {
                case self::SLEEPING:
                    $sleeping++ ;
                    break;
                case self::AWAIKENING:
                    $awakening++ ;
                    break;
                case self::OPENING:
                    $opening++ ;
                    break;
                case self::STABLE:
                    $stable++ ;
                    break;
                case self::DANGER:
                    $danger++ ;
                    break;
                default:
                    break;
            }
        }

        return sprintf(
            "DORMANT = %d\n
                    REVEIL = %d\n
                    OUVERTURE = %d\n
                    STABLE = %d\n
                    DANGER = %d",
                    $sleeping,
                    $awakening,
                    $opening,
                    $stable,
                    $danger
        );
    }

    /**
    @param array<int> $sequence
     */
    public static function sequenceMeaning(array $sequence): string
    {
        if (self::isSleeping($sequence)) return self::SLEEPING;
        if (self::isAwakening($sequence)) return self::AWAIKENING ;
        if (self::isOpening($sequence)) return self::OPENING ;
        if (self::isStable($sequence)) return self::STABLE;
        if (self::isDanger($sequence)) return self::DANGER;

        return 'Not supported';
    }

    /**
    @return array<array<int>>
     */
    private static function readSequenceFile(string $fileName): array
    {
        $contentFile = file_get_contents($fileName);

        $lines = preg_split('/\R/', trim($contentFile));

        return array_map(
            fn(string $line): array => array_map('intval', explode(' ', trim($line))),
            $lines
        );
    }

    private static function hasSameValues(array $sequence): bool
    {
        return count(array_unique($sequence)) === 1;
    }

    private static function hasLowValues(array $sequence): bool
    {
        return max($sequence) <= 0 ;
    }

    private static function hasHighValues(array $sequence): bool
    {
        return min($sequence) > 0 ;
    }

    private static function hasHighDelta(array $sequence): bool
    {
        return max($sequence) - min($sequence) > 10 ;
    }

    private static function hasIncreasingValues(array $sequence): bool
    {
        return $sequence[0] < $sequence[1] && $sequence[1] < $sequence[2];
    }

    private static function isSleeping(array $sequence): bool
    {
        return self::hasSameValues($sequence) && self::hasLowValues($sequence);
    }

    private static function isAwakening(array $sequence): bool
    {
        return self::hasIncreasingValues($sequence) && !self::hasHighDelta($sequence);
    }

    private static function isOpening(array $sequence): bool
    {
        return self::hasIncreasingValues($sequence) && self::hasHighDelta($sequence);
    }

    private static function isStable(array $sequence): bool
    {
        return self::hasSameValues($sequence) && self::hasHighValues($sequence);
    }

    private static function isDanger(array $sequence): bool
    {
        return $sequence[0] > 0 && $sequence[2] <= $sequence[0] - 6;
    }
}
