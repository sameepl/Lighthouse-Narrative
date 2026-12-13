import { expect, it } from 'vitest';
import { BUILD_INFO } from '../src/build-info';

it('exposes the build revision and UTC timestamp to the app', () => {
  expect(BUILD_INFO.revision).toMatch(/^(?:[0-9a-f]{12,64}|unknown)$/);
  expect(new Date(BUILD_INFO.date).toISOString()).toBe(BUILD_INFO.date);
});
