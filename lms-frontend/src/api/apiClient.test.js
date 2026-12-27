import { describe, expect, it } from 'vitest';
import { getApiError } from './apiClient.js';

describe('getApiError', () => {
  it('shows the message the server sent', () => {
    expect(getApiError({ response: { data: { message: 'Grupi nuk u gjet.' } }, message: 'Request failed with status code 404' })).toBe('Grupi nuk u gjet.');
  });

  it('explains in Albanian that the server cannot be reached', () => {
    expect(getApiError({ isAxiosError: true, message: 'Network Error' })).toBe('Nuk ka lidhje me serverin. Kontrolloni internetin dhe provoni përsëri.');
  });

  it('uses the page’s own message when the server sent none', () => {
    expect(getApiError({ isAxiosError: true, response: { status: 500, data: '' }, message: 'Request failed with status code 500' }, 'Nuk u ruajt.')).toBe('Nuk u ruajt.');
    expect(getApiError(new TypeError('x is not a function'))).toBe('Diçka shkoi keq.');
  });
});
