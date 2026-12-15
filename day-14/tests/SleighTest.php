<?php

declare(strict_types=1);

use Authentication\Sleigh;

it('valid code should return true', function () {
    expect(Sleigh::isValidCode('ELF-AB12-CD34-EF56Z'))->toBe(true);
    expect(Sleigh::isValidCode('ELF-ZZ99-AA00-BB11X'))->toBe(true);
    expect(Sleigh::isValidCode('ELF-AB09-AA10-BB87Z'))->toBe(true);
});

it('invalid code should return false', function () {
    expect(Sleigh::isValidCode('ELF-AB1-CD34-EF56X'))->toBe(false);
    expect(Sleigh::isValidCode('ELF-ab12-CD34-EF56X'))->toBe(false);
    expect(Sleigh::isValidCode('ELF-AB12-CD34-EF56Y'))->toBe(false);
    expect(Sleigh::isValidCode('ELF-AB12-CD34'))->toBe(false);
    expect(Sleigh::isValidCode('ELF-AB12-CD34-EF56X'))->toBe(false);
});

it('empty or null code should return false', function () {
    expect(Sleigh::isValidCode(''))->toBe(false);
    expect(Sleigh::isValidCode(' '))->toBe(false);
    expect(Sleigh::isValidCode(null))->toBe(false);
});
