import { getApiBasePath, versionedPath } from './apiRouter';

describe('apiRouter', () => {
  it('builds the versioned API base path', () => {
    expect(getApiBasePath()).toBe('/api/v1');
  });

  it('builds versioned route segments', () => {
    expect(versionedPath('/auth')).toBe('/api/v1/auth');
    expect(versionedPath('projects')).toBe('/api/v1/projects');
  });
});
