<?php

declare(strict_types=1);

use Codadvent\SoundOfBells;
use Codadvent\Tests\TestFunctions;

it('a 0 or negative number of bells should throw exception ', function () {
    expect(fn() => SoundOfBells::soundOfBells(-1))->toThrow(new Exception('Number of bells should be greater than 0'));
});

it('sound Of 1 bell', function () {
    expect(SoundOfBells::soundOfBells(1))->toBe(['DING']);
});

it('sound Of 2 bells', function () {
    expect(SoundOfBells::soundOfBells(2))->toBe(['DING', 'DING-DONG']);
});

it('sound Of 4 bells', function () {
    expect(SoundOfBells::soundOfBells(4))->toBe(['DING', 'DING-DONG', 'DING', 'DING-DONG-CLANG']);
});

it('sound Of 10 000 bells', function () {
    expect(SoundOfBells::soundOfBells(10000))->toBe(TestFunctions::readTestFile(__DIR__ .'/../clochettes'));
});

it('wrong test file should throw exception', function () {
    expect(fn() => TestFunctions::readTestFile('wrong_name'))->toThrow(new Exception('Error reading file'));
});
