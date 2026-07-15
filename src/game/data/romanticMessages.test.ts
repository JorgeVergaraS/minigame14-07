import { describe, expect, it } from 'vitest';
import { romanticMessages } from './romanticMessages';

describe('mensajes románticos', () => {
  it('incluye exactamente cinco recuerdos no vacíos', () => {
    expect(romanticMessages).toHaveLength(5);
    expect(romanticMessages.every((message) => message.trim().length > 0)).toBe(true);
  });
});
