import { Component } from '../../constants/mockComponents';
import {
  clearActiveUser,
  createBuild,
  deleteBuild,
  getActiveUser,
  getUserAvatar,
  getUserBuilds,
  MAX_BUILDS,
  saveUserAvatar,
  setActiveUser,
  updateBuildSlot,
} from '../../services/storageService';

const sampleGpu: Component = {
  id: 'gpu-test-1',
  type: 'GPU',
  brand: 'NVIDIA',
  name: 'RTX 4070 Super',
  price: 2799,
  score: 78,
  description: 'Test GPU',
  specs: { VRAM: '12 GB' },
};

describe('Storage Service + AsyncStorage integration', () => {
  test('creates user profile and empty builds list on first activation', async () => {
    // Arrange
    const nickname = 'BuilderOne';

    // Act
    const profile = await setActiveUser(nickname);
    const active = await getActiveUser();
    const builds = await getUserBuilds(nickname);

    // Assert
    expect(profile.nickname).toBe(nickname);
    expect(active).toBe(nickname);
    expect(builds).toEqual([]);
  });

  test('clears active session while preserving user builds in storage', async () => {
    // Arrange
    await setActiveUser('PersistentUser');
    await createBuild('PersistentUser', 'Gaming Rig');

    // Act
    await clearActiveUser();
    const activeAfterLogout = await getActiveUser();
    const buildsStillSaved = await getUserBuilds('PersistentUser');

    // Assert
    expect(activeAfterLogout).toBeNull();
    expect(buildsStillSaved).toHaveLength(1);
    expect(buildsStillSaved[0].name).toBe('Gaming Rig');
  });

  test('throws error when attempting to create more than MAX_BUILDS', async () => {
    // Arrange
    await setActiveUser('LimitTester');
    for (let i = 0; i < MAX_BUILDS; i++) {
      await createBuild('LimitTester', `Zestaw ${i + 1}`);
    }

    // Act & Assert
    await expect(createBuild('LimitTester', 'Za dużo')).rejects.toThrow(
      `Możesz mieć maksymalnie ${MAX_BUILDS} zestawy komputerowe.`,
    );
  });

  test('updates and removes a component slot inside a persisted build', async () => {
    // Arrange
    await setActiveUser('SlotTester');
    const created = await createBuild('SlotTester', 'Workstation');

    // Act
    const afterAdd = await updateBuildSlot('SlotTester', created.id, 'gpu', sampleGpu);
    const afterRemove = await updateBuildSlot('SlotTester', created.id, 'gpu', null);

    // Assert
    expect(afterAdd?.slots.gpu?.name).toBe('RTX 4070 Super');
    expect(afterRemove?.slots.gpu).toBeUndefined();
  });

  test('deletes a build and updates persisted list', async () => {
    // Arrange
    await setActiveUser('DeleteTester');
    const nowSpy = jest.spyOn(Date, 'now')
      .mockReturnValueOnce(1700000000001)
      .mockReturnValueOnce(1700000000002);

    const first = await createBuild('DeleteTester', 'First');
    const second = await createBuild('DeleteTester', 'Second');

    // Act
    const remaining = await deleteBuild('DeleteTester', first.id);

    // Assert
    expect(remaining).toHaveLength(1);
    expect(remaining[0].id).toBe(second.id);
  });

  test('saves and retrieves user avatar URI independently per user', async () => {
    // Arrange
    await setActiveUser('UserA');
    await setActiveUser('UserB');
    const avatarUri = 'file:///mock/avatar-a.png';

    // Act
    await saveUserAvatar('UserA', avatarUri);
    const avatarA = await getUserAvatar('UserA');
    const avatarB = await getUserAvatar('UserB');

    // Assert
    expect(avatarA).toBe(avatarUri);
    expect(avatarB).toBeNull();
  });

  test('isolates builds between two different users', async () => {
    // Arrange
    await setActiveUser('Alice');
    await createBuild('Alice', 'Alice PC');
    await setActiveUser('Bob');
    await createBuild('Bob', 'Bob PC');

    // Act
    const aliceBuilds = await getUserBuilds('Alice');
    const bobBuilds = await getUserBuilds('Bob');

    // Assert
    expect(aliceBuilds.map((b) => b.name)).toEqual(['Alice PC']);
    expect(bobBuilds.map((b) => b.name)).toEqual(['Bob PC']);
  });

  test('rejects invalid nickname before writing session to storage', async () => {
    // Arrange
    const invalidName = 'x';

    // Act & Assert
    await expect(setActiveUser(invalidName)).rejects.toThrow();
    expect(await getActiveUser()).toBeNull();
  });
});