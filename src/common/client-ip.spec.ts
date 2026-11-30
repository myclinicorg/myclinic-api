import { clientIp } from './client-ip.js';

describe('clientIp', () => {
  const secret = 'proxy-secret';

  it('uses the forwarded address sent by the trusted front end', () => {
    const req = {
      ip: '10.0.0.1',
      headers: {
        'x-proxy-secret': secret,
        'x-forwarded-for': '203.0.113.7, 10.0.0.1',
      },
    };
    expect(clientIp(req, secret)).toBe('203.0.113.7');
  });

  it('ignores the forwarded address without the right secret', () => {
    const req = {
      ip: '10.0.0.1',
      headers: {
        'x-proxy-secret': 'wrong',
        'x-forwarded-for': '203.0.113.7',
      },
    };
    expect(clientIp(req, secret)).toBe('10.0.0.1');
  });

  it('ignores the forwarded address when no secret is configured', () => {
    const req = {
      ip: '10.0.0.1',
      headers: { 'x-proxy-secret': '', 'x-forwarded-for': '203.0.113.7' },
    };
    expect(clientIp(req, undefined)).toBe('10.0.0.1');
  });
});
