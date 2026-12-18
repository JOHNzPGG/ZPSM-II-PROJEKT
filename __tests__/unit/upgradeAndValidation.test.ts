import { Component } from '../../constants/mockComponents';
import {
  calculateProfitability,
  getCpuUpgrades,
  getProfitabilityLabel,
} from '../../services/upgradeService';
import { canAddBuild, MAX_BUILDS, validateNickname } from '../../services/storageService';

const makeCpu = (
  id: string,
  name: string,
  socket: string,
  price: number,
  score: number,
): Component => ({
  id,
  type: 'CPU',
  brand: 'AMD',
  name,
  price,
  score,
  description: '',
  specs: { Socket: socket },
});

describe('Upgrade Service — unit tests', () => {
  test('returns zero profitability when score delta is not positive', () => {
    // Arrange
    const scoreDelta = 0;
    const priceDelta = 500;
    const currentPrice = 1000;

    // Act
    const profitability = calculateProfitability(scoreDelta, priceDelta, currentPrice);

    // Assert
    expect(profitability).toBe(0);
    expect(getProfitabilityLabel(profitability)).toBe('Nieopłacalne');
  });

  test('marks same-socket upgrade as not requiring platform change and cross-socket as requiring it', () => {
    // Arrange
    const current = makeCpu('cpu-1', 'Ryzen 5 7500F', 'AM5', 700, 50);
    const sameSocketBetter = makeCpu('cpu-2', 'Ryzen 7 7800X3D', 'AM5', 1600, 82);
    const otherSocketBetter = makeCpu('cpu-3', 'Core i7-14700K', 'LGA1700', 1700, 85);
    const pool = [current, sameSocketBetter, otherSocketBetter];

    // Act
    const options = getCpuUpgrades(current, pool);
    const am5Option = options.find((o) => o.component.id === 'cpu-2');
    const lgaOption = options.find((o) => o.component.id === 'cpu-3');

    // Assert
    expect(am5Option?.requiresPlatformChange).toBe(false);
    expect(lgaOption?.requiresPlatformChange).toBe(true);
  });

  test('returns empty upgrade list when current CPU already has the highest score in pool', () => {
    // Arrange
    const topCpu = makeCpu('cpu-top', 'Top CPU', 'AM5', 2500, 95);
    const weakerCpu = makeCpu('cpu-weak', 'Weak CPU', 'AM5', 800, 45);

    // Act
    const options = getCpuUpgrades(topCpu, [topCpu, weakerCpu]);

    // Assert
    expect(options).toEqual([]);
  });
});

describe('Validation & limits — unit tests', () => {
  test('trims whitespace and accepts valid nickname', () => {
    // Arrange
    const rawNickname = '  Marek_PC  ';

    // Act
    const result = validateNickname(rawNickname);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.trimmed).toBe('Marek_PC');
    expect(result.error).toBeUndefined();
  });

  test('rejects nickname shorter than 3 characters after trimming', () => {
    // Arrange
    const shortNickname = '  ab  ';

    // Act
    const result = validateNickname(shortNickname);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  test('enforces maximum build count limit', () => {
    // Arrange
    const fullBuilds = Array.from({ length: MAX_BUILDS }, (_, idx) => ({
      id: String(idx),
      name: `Build ${idx + 1}`,
      slots: {},
      createdAt: '2026-01-01T00:00:00.000Z',
    }));

    // Act
    const allowed = canAddBuild(fullBuilds);

    // Assert
    expect(allowed).toBe(false);
  });
});