const expo = require('eslint-config-expo/flat');
module.exports = [
  ...expo,
  { ignores: ['dist/**', 'playwright-report/**', 'test-results/**'] },
  {
    files: ['src/game/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['react*', 'expo*', 'node:*'] },
      ],
      'no-restricted-globals': [
        'error',
        'Date',
        'performance',
        'setInterval',
        'setTimeout',
      ],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random' },
      ],
    },
  },
  {
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        'JSXAttribute[name.name=style] > JSXExpressionContainer > ObjectExpression',
      ],
    },
  },
];
