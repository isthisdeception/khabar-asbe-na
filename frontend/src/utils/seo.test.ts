import { describe, it, expect } from 'vitest';
import {
  SITE_URL,
  DEFAULT_OG_IMAGE,
  toAbsoluteUrl,
  resolveRouteSeo,
  buildBreadcrumbJsonLd,
} from './seo';

describe('seo utilities', () => {
  it('converts relative paths and keeps absolute URLs intact', () => {
    expect(toAbsoluteUrl()).toBe(SITE_URL);
    expect(toAbsoluteUrl('/food/kacchi')).toBe(`${SITE_URL}/food/kacchi`);
    expect(toAbsoluteUrl('images/foods/a.jpg')).toBe(`${SITE_URL}/images/foods/a.jpg`);
    expect(toAbsoluteUrl('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg');
  });

  it('resolves indexable canonical routes cleanly', () => {
    const home = resolveRouteSeo('/');
    expect(home.canonicalPath).toBe('/');
    expect(home.noindex).toBe(false);
    expect(home.image).toBe(DEFAULT_OG_IMAGE);

    const menu = resolveRouteSeo('/food/');
    expect(menu.canonicalPath).toBe('/food');
    expect(menu.noindex).toBeUndefined();
  });

  it('marks ephemeral checkout, orders, tracking, and 404 routes as noindex', () => {
    expect(resolveRouteSeo('/checkout').noindex).toBe(true);
    expect(resolveRouteSeo('/orders').noindex).toBe(true);
    expect(resolveRouteSeo('/track/KB-1234').noindex).toBe(true);
    expect(resolveRouteSeo('/track/KB-1234').title).toContain('KB-1234');
    expect(resolveRouteSeo('/unknown-page-404').noindex).toBe(true);
  });

  it('builds valid BreadcrumbList schema entries', () => {
    const schema = buildBreadcrumbJsonLd([
      { name: 'হোম', path: '/' },
      { name: 'মেনু', path: '/food' },
    ]);
    expect(schema['@type']).toBe('BreadcrumbList');
    expect(schema.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'হোম', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'মেনু', item: `${SITE_URL}/food` },
    ]);
  });
});
