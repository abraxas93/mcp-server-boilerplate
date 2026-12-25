import { describe, expect, test, vi } from 'vitest';
import type { IErrorService, IMathService } from '../src/services/index.js';
import {
  addTwoNumbers,
  addTwoNumbersInputSchema,
} from '../src/tools/add-two-numbers.js';

function deps(add: IMathService['add']): {
  mathService: IMathService;
  errorService: IErrorService;
} {
  return {
    mathService: { add: vi.fn(add) },
    errorService: {
      toToolResult: vi.fn((error: unknown) => ({
        content: [{ type: 'text' as const, text: String(error) }],
        isError: true,
      })),
    },
  };
}

describe('addTwoNumbersInputSchema', () => {
  test.each([
    { a: 1, b: 2 },
    { a: 0, b: 0 },
    { a: -5, b: 10 },
    { a: 3.14, b: 2.86 },
  ])('accepts %o', (input) => {
    expect(addTwoNumbersInputSchema.safeParse(input).success).toBe(true);
  });

  test.each([
    { a: '1', b: 2 },
    { a: 1 },
    { a: null, b: 2 },
    { a: NaN, b: 2 },
    { a: Infinity, b: 2 },
    undefined,
  ])('rejects %o', (input) => {
    expect(addTwoNumbersInputSchema.safeParse(input).success).toBe(false);
  });
});

describe('addTwoNumbers', () => {
  test('returns text and structured content', () => {
    const d = deps((a, b) => a + b);

    const result = addTwoNumbers(d, { a: 1, b: 2 });

    expect(d.mathService.add).toHaveBeenCalledWith(1, 2);
    expect(result).toEqual({
      content: [{ type: 'text', text: '1 + 2 = 3' }],
      structuredContent: { sum: 3 },
    });
    expect(d.errorService.toToolResult).not.toHaveBeenCalled();
  });

  test('turns a service failure into an isError result', () => {
    const failure = new Error('boom');
    const d = deps(() => {
      throw failure;
    });

    const result = addTwoNumbers(d, { a: 1, b: 2 });

    expect(result.isError).toBe(true);
    expect(d.errorService.toToolResult).toHaveBeenCalledWith(failure, {
      operation: 'add',
      params: { a: 1, b: 2 },
    });
  });

  test('reports an overflow instead of returning Infinity', () => {
    const d = deps((a, b) => a + b);

    const result = addTwoNumbers(d, {
      a: Number.MAX_VALUE,
      b: Number.MAX_VALUE,
    });

    expect(result.isError).toBe(true);
    expect(d.errorService.toToolResult).toHaveBeenCalledWith(
      expect.any(RangeError),
      expect.objectContaining({ operation: 'add' }),
    );
  });
});
