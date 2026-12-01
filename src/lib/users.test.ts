import { describe, expect, it } from 'vitest';
import { formatDate } from './users';

describe('utilidades de usuarios', () => {
  it('escribe la fecha de registro en español', () => {
    expect(formatDate('2026-10-01T12:00:00.000Z')).toBe('1 de octubre de 2026');
  });
});
