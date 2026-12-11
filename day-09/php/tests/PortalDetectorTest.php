<?php

declare(strict_types=1);

use Codadvent\PortalDetector;

it('detect sleeping portal', function () {
    expect(PortalDetector::sequenceMeaning([-12, -12, -12]))->toBe('DORMANT');
    expect(PortalDetector::sequenceMeaning([0, 0, 0]))->toBe('DORMANT');
    expect(PortalDetector::sequenceMeaning([-5, -5, -5]))->toBe('DORMANT');
    expect(PortalDetector::sequenceMeaning([-8, -8, -8]))->toBe('DORMANT');
});

it('detect wakening portal', function () {
    expect(PortalDetector::sequenceMeaning([-12, -8, -4]))->toBe('REVEIL');
    expect(PortalDetector::sequenceMeaning([-6, -3, 0]))->toBe('REVEIL');
    expect(PortalDetector::sequenceMeaning([-3, 0, 3]))->toBe('REVEIL');
    expect(PortalDetector::sequenceMeaning([1, 3, 5]))->toBe('REVEIL');
    expect(PortalDetector::sequenceMeaning([-4, -2, 1]))->toBe('REVEIL');
    expect(PortalDetector::sequenceMeaning([-4, 0, 6]))->toBe('REVEIL');
});

it('detect opening portal', function () {
    expect(PortalDetector::sequenceMeaning([-4, 0, 8]))->toBe('OUVERTURE');
    expect(PortalDetector::sequenceMeaning([-10, 0, 5]))->toBe('OUVERTURE');
    expect(PortalDetector::sequenceMeaning([5, 10, 20]))->toBe('OUVERTURE');
    expect(PortalDetector::sequenceMeaning([-8, -2, 5]))->toBe('OUVERTURE');
});

it('detect stable portal', function () {
    expect(PortalDetector::sequenceMeaning([6, 6, 6]))->toBe('STABLE');
    expect(PortalDetector::sequenceMeaning([10, 10, 10]))->toBe('STABLE');
    expect(PortalDetector::sequenceMeaning([3, 3, 3]))->toBe('STABLE');
    expect(PortalDetector::sequenceMeaning([15, 15, 15]))->toBe('STABLE');
    expect(PortalDetector::sequenceMeaning([8, 8, 8]))->toBe('STABLE');
});

it('detect danger portal', function () {
    expect(PortalDetector::sequenceMeaning([6, 0, -6]))->toBe('DANGER');
    expect(PortalDetector::sequenceMeaning([9, 5, -1]))->toBe('DANGER');
    expect(PortalDetector::sequenceMeaning([10, 5, 0]))->toBe('DANGER');
    expect(PortalDetector::sequenceMeaning([7, 2, -5]))->toBe('DANGER');
    expect(PortalDetector::sequenceMeaning([12, 6, -2]))->toBe('DANGER');
});
