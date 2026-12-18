import { BuildSlots } from '../../components/BuildConfigurator';
import { Component } from '../../constants/mockComponents';
import {
  calculateBuildTotalPrice,
  checkBuildCompatibility,
  checkCoolerTdpCompatibility,
  checkCpuMotherboardCompatibility,
  checkPsuWattageCompatibility,
  checkRamMotherboardCompatibility,
  countFilledSlots,
} from '../../services/compatibilityService';
import {
  compareComponents,
  extractNumericValue,
  getSpecWinner,
} from '../../services/comparisonService';

const makeComponent = (overrides: Partial<Component>): Component => ({
  id: 'test-id',
  type: 'CPU',
  brand: 'TestBrand',
  name: 'Test Component',
  price: 1000,
  score: 50,
  description: 'Test description',
  specs: {},
  ...overrides,
});

describe('Compatibility Service — unit tests', () => {
  test('matches CPU and motherboard when socket is identical', () => {
    // Arrange
    const cpu = makeComponent({ name: 'Ryzen 5 7600', specs: { Socket: 'AM5' } });
    const mobo = makeComponent({
      type: 'Motherboard',
      name: 'B650 Eagle',
      specs: { Socket: 'AM5' },
    });

    // Act
    const result = checkCpuMotherboardCompatibility(cpu, mobo);

    // Assert
    expect(result.ok).toBe(true);
    expect(result.detail).toContain('AM5');
  });

  test('detects mismatch between CPU socket and motherboard socket', () => {
    // Arrange
    const cpu = makeComponent({ name: 'Core i5-14600K', specs: { Socket: 'LGA1700' } });
    const mobo = makeComponent({
      type: 'Motherboard',
      name: 'B650 Gaming',
      specs: { Socket: 'AM5' },
    });

    // Act
    const result = checkCpuMotherboardCompatibility(cpu, mobo);

    // Assert
    expect(result.ok).toBe(false);
    expect(result.detail).toContain('LGA1700');
    expect(result.detail).toContain('AM5');
  });

  test('validates RAM DDR generation against motherboard memory support', () => {
    // Arrange
    const ddr5Ram = makeComponent({
      type: 'RAM',
      name: '32GB DDR5',
      specs: { Typ: 'DDR5' },
    });
    const ddr4OnlyMobo = makeComponent({
      type: 'Motherboard',
      name: 'B550M',
      specs: { 'Maks. RAM': '128 GB DDR4' },
    });

    // Act
    const result = checkRamMotherboardCompatibility(ddr5Ram, ddr4OnlyMobo);

    // Assert
    expect(result.ok).toBe(false);
    expect(result.detail).toContain('DDR4');
  });

  test('flags cooler when max TDP is lower than CPU TDP', () => {
    // Arrange
    const cpu = makeComponent({ name: 'i7-14700K', specs: { TDP: '125 W' } });
    const weakCooler = makeComponent({
      type: 'Cooler',
      name: 'Basic Air',
      specs: { 'Maks. TDP': '95 W' },
    });

    // Act
    const result = checkCoolerTdpCompatibility(cpu, weakCooler);

    // Assert
    expect(result.ok).toBe(false);
  });

  test('calculates estimated power draw including base wattage and flags undersized PSU', () => {
    // Arrange
    const psu500W = makeComponent({ type: 'PSU', name: 'PSU 500W', specs: { Moc: '500 W' } });
    const cpu = makeComponent({ specs: { TDP: '125 W' } });
    const gpu = makeComponent({ type: 'GPU', specs: { TDP: '320 W' } });

    // Act
    // Estimated draw = 125 + 320 + 100 (base) = 545W > 500W
    const result = checkPsuWattageCompatibility(psu500W, cpu, gpu);

    // Assert
    expect(result.ok).toBe(false);
    expect(result.detail).toContain('545W');
  });

  test('sums total build price and counts only filled slots', () => {
    // Arrange
    const slots: BuildSlots = {
      cpu: makeComponent({ price: 1200 }),
      gpu: makeComponent({ type: 'GPU', price: 2300 }),
      ram: undefined,
    };

    // Act
    const totalPrice = calculateBuildTotalPrice(slots);
    const filledCount = countFilledSlots(slots);
    const checks = checkBuildCompatibility(slots);

    // Assert
    expect(totalPrice).toBe(3500);
    expect(filledCount).toBe(2);
    expect(checks).toHaveLength(0);
  });
});

describe('Comparison Service — unit tests', () => {
  test('extracts numbers from formatted spec strings and handles non-numeric values', () => {
    // Arrange
    const clockSpec = '4.8 GHz';
    const numericSpec = 16;
    const textOnlySpec = 'PCIe 4.0 x16';

    // Act
    const clockVal = extractNumericValue(clockSpec);
    const numVal = extractNumericValue(numericSpec);
    const nonNumericVal = extractNumericValue('Brak');

    // Assert
    expect(clockVal).toBe(4.8);
    expect(numVal).toBe(16);
    expect(nonNumericVal).toBeNull();
    expect(textOnlySpec).toBeDefined();
  });

  test('picks lower value as winner for lower-is-better specs and counts wins accurately', () => {
    // Arrange
    const left = makeComponent({
      name: 'Low TDP CPU',
      specs: { TDP: '65 W', Rdzenie: 12 },
    });
    const right = makeComponent({
      name: 'High TDP CPU',
      specs: { TDP: '125 W', Rdzenie: 8 },
    });

    // Act
    const tdpWinner = getSpecWinner('TDP', '65 W', '125 W');
    const summary = compareComponents(left, right);

    // Assert
    expect(tdpWinner).toBe('left');
    expect(summary.leftWins).toBe(2);
    expect(summary.rightWins).toBe(0);
  });
});