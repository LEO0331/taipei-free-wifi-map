import tseslint from 'typescript-eslint';
export default tseslint.config(
  {ignores:['dist/**','.release-public/**','node_modules/**','docs/**','data/**','public/data/**','reports/**','.venv-*/**','.stryker-tmp/**']},
  {files:['src/**/*.ts','src/**/*.tsx','scripts/**/*.ts','tests/**/*.ts','e2e/**/*.ts','*.ts'],
    languageOptions:{parser:tseslint.parser,parserOptions:{ecmaVersion:'latest',sourceType:'module',ecmaFeatures:{jsx:true}}},
    plugins:{'@typescript-eslint':tseslint.plugin},
    rules:{'no-debugger':'error','no-unreachable':'error','no-duplicate-imports':'error','no-unsafe-finally':'error','no-constant-condition':['error',{checkLoops:false}],'@typescript-eslint/no-unused-vars':['error',{argsIgnorePattern:'^_',varsIgnorePattern:'^_',caughtErrorsIgnorePattern:'^_'}],'@typescript-eslint/no-require-imports':'error'}},
  {files:['src/**/*.{ts,tsx}'],rules:{'no-restricted-imports':['error',{patterns:[{group:['node:*','**/scripts/**','**/data/raw/**'],message:'Browser modules cannot read raw sources or Node APIs.'}]}]}},
  {files:['src/lib/**/*.ts','src/types/**/*.ts','src/types.ts'],rules:{'no-restricted-imports':['error',{patterns:[{group:['react','react-dom','leaflet','node:*','**/components/**','**/hooks/**','**/data/load*','**/scripts/**'],message:'Domain layer must stay pure and independent of application/UI.'}]}]}}
);
