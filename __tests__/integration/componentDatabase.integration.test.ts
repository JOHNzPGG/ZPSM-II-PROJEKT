// __tests__/integration/componentDatabase.integration.test.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MOCK_COMPONENTS, Component } from '../../constants/mockComponents';
import {
  checkAndUpdateDatabase,
  clearDatabaseCache,
  getComponents,
} from '../../services/componentDatabase';

describe('Component Database + fetch + AsyncStorage integration', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('returns up_to_date with cached components when version matches current version', async () => {
    // Arrange
    const cachedList: Component[] = [MOCK_COMPONENTS[0]];
    await AsyncStorage.multiSet([
      ['pcua_db_version', '1.0.0'],
      ['pcua_components_cache', JSON.stringify(cachedList)],
      ['pcua_db_last_check', String(Date.now() - 10 * 60 * 60 * 1000)],
    ]);

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ version: '1.0.0' }),
    } as Response);

    // Act
    const result = await checkAndUpdateDatabase();

    // Assert
    expect(result.status).toBe('up_to_date');
    expect(result.version).toBe('1.0.0');
    expect(result.components).toEqual(cachedList);
  });

  test('downloads, caches and returns new components when remote version is newer', async () => {
    // Arrange
    const remoteList: Component[] = [
      {
        id: 'remote-cpu-1',
        type: 'CPU',
        brand: 'AMD',
        name: 'Ryzen 9 9950X',
        price: 2699,
        score: 96,
        description: '',
        specs: { Socket: 'AM5' },
      },
    ];

    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ version: '1.1.0' }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ components: remoteList }),
      } as Response);

    const onProgress = jest.fn();

    // Act
    const result = await checkAndUpdateDatabase(onProgress);
    const fromCache = await getComponents();

    // Assert
    expect(result.status).toBe('updated');
    expect(result.version).toBe('1.1.0');
    expect(result.components).toEqual(remoteList);
    expect(fromCache).toEqual(remoteList);
    expect(onProgress).toHaveBeenCalledWith('Sprawdzanie aktualizacji bazy...');
    expect(onProgress).toHaveBeenCalledWith('Pobieranie aktualizacji bazy komponentów...');
  });

  test('falls back to offline_fallback and MOCK_COMPONENTS when offline without cache', async () => {
    // Arrange
    global.fetch = jest.fn().mockRejectedValue(new Error('Network error'));

    // Act
    const result = await checkAndUpdateDatabase();

    // Assert
    expect(result.status).toBe('offline_fallback');
    expect(result.components).toEqual(MOCK_COMPONENTS);
  });

  test('returns error status and keeps cache when components download fails', async () => {
    // Arrange
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ version: '2.0.0' }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
      } as Response);

    // Act
    const result = await checkAndUpdateDatabase();
    await clearDatabaseCache();

    // Assert
    expect(result.status).toBe('error');
    expect(await AsyncStorage.getItem('pcua_db_version')).toBeNull();
  });
});