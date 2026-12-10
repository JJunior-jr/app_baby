import { describe, it, expect } from 'vitest';
import { parseDecimal, validateNumber } from './number';

describe('parseDecimal', () => {
  it.each([
    ['120', 120],
    [' 120 ml', 120],
    ['1,5', 1.5],
    ['1.5', 1.5],
    ['1.000,5', 1000.5],
    ['1,000.5', 1000.5],
    [42, 42],
  ])('lê %j como %d', (raw, expected) => {
    expect(parseDecimal(raw as string | number)).toBe(expected);
  });

  it.each([null, undefined, '', 'abc', '-', ',', NaN, Infinity])('devolve null para %j', (raw) => {
    expect(parseDecimal(raw as string)).toBeNull();
  });
});

describe('validateNumber', () => {
  const rule = { min: 10, max: 300, integer: true, label: 'o volume', unit: 'ml' };

  it('aceita valor no intervalo e arredonda inteiros', () => {
    expect(validateNumber('120,4', rule)).toEqual({ value: 120, error: null });
  });

  it('explica o intervalo quando o valor está fora', () => {
    expect(validateNumber('500', rule).error).toBe('Informe o volume entre 10 e 300 ml.');
  });

  it('pede só números quando o texto não tem número', () => {
    expect(validateNumber('muito', rule).error).toBe('Informe o volume usando apenas números.');
  });

  it('usa só o limite que existe', () => {
    expect(validateNumber('2', { min: 5 }).error).toBe('Informe o valor a partir de 5.');
    expect(validateNumber('9', { max: 5 }).error).toBe('Informe o valor até 5.');
  });
});
