/** @type {import('jest').Config} */
const path = require('node:path');

const sharedRoot = path.resolve(__dirname, '../../packages/shared');

module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/*.test.ts'],
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  moduleNameMapper: {
    '^@project-tracker/shared$': path.join(sharedRoot, 'src/index.ts'),
    '^@project-tracker/shared/validators$': path.join(sharedRoot, 'src/validators/index.ts'),
    '^@project-tracker/shared/types$': path.join(sharedRoot, 'src/types/index.ts'),
    '^@project-tracker/shared/constants$': path.join(sharedRoot, 'src/constants/index.ts'),
  },
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        tsconfig: {
          module: 'commonjs',
          esModuleInterop: true,
          paths: {
            '@project-tracker/shared': [path.join(sharedRoot, 'src/index.ts')],
            '@project-tracker/shared/validators': [path.join(sharedRoot, 'src/validators/index.ts')],
            '@project-tracker/shared/types': [path.join(sharedRoot, 'src/types/index.ts')],
            '@project-tracker/shared/constants': [path.join(sharedRoot, 'src/constants/index.ts')],
          },
        },
        diagnostics: false,
      },
    ],
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.test.ts',
    '!src/test/**',
    '!src/index.ts',
    '!src/prisma/**',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'json-summary'],
  testTimeout: 30000,
};
