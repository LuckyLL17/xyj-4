module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: ['eslint:recommended', 'plugin:prettier/recommended'],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'script',
  },
  globals: {
    Utils: 'readonly',
    LocalCache: 'readonly',
    MockAPI: 'readonly',
    GroupBuyService: 'readonly',
    UI: 'readonly',
  },
  rules: {
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    'no-console': ['warn', { allow: ['error', 'warn', 'log'] }],
    'prefer-const': 'error',
    eqeqeq: ['error', 'always'],
    curly: ['error', 'all'],
    'no-var': 'error',
    'no-empty': 'warn',
    'no-unreachable': 'error',
    'no-undef': 'error',
    'use-isnan': 'error',
    'valid-typeof': 'error',
  },
  overrides: [
    {
      files: ['**/__tests__/**/*.js', '**/*.test.js', '**/tests/**/*.js'],
      env: {
        jest: true,
      },
      globals: {
        Utils: 'readonly',
        LocalCache: 'readonly',
        MockAPI: 'readonly',
        GroupBuyService: 'readonly',
      },
    },
  ],
};
