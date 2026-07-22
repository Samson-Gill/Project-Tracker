import { Router } from 'express';
import { API_VERSION } from '@project-tracker/shared/constants';

export function getApiBasePath(): string {
  return `/api/${API_VERSION}`;
}

export function createVersionedRouter(): Router {
  return Router();
}

export function versionedPath(segment: string): string {
  const normalizedSegment = segment.startsWith('/') ? segment : `/${segment}`;
  return `${getApiBasePath()}${normalizedSegment}`;
}
