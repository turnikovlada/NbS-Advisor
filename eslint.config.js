import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

// Architecture rules (see README "Architecture rules"), enforced by the linter.
const deepFeatureImport = {
  group: ['@/features/*/*'],
  message: 'Import other features only through their public API: @/features/<name>',
};

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended, prettier],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-explicit-any': 'error',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-redux',
              importNames: ['useDispatch', 'useSelector'],
              message: 'Use typed useAppDispatch / useAppSelector from @/app/hooks',
            },
          ],
          patterns: [deepFeatureImport],
        },
      ],
    },
  },
  {
    // the only place allowed to wrap the untyped react-redux hooks
    files: ['src/app/hooks.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    // shared/ is business-agnostic: no features, pages or app imports
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [{ name: 'react-redux', message: 'shared/ has no business state' }],
          patterns: [
            {
              group: ['@/features', '@/features/*', '@/pages', '@/pages/*', '@/app', '@/app/*'],
              message: 'shared/ must not depend on app, features or pages',
            },
          ],
        },
      ],
    },
  },
  {
    // Presenters get data via props only
    files: ['src/features/*/ui/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react-redux', message: 'ui/ components must not access the store' },
            { name: '@/app/hooks', message: 'ui/ components must not access the store' },
          ],
          patterns: [deepFeatureImport],
        },
      ],
    },
  },
);
