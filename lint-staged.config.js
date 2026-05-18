export default {
  '*.{js,ts}': ['eslint --fix', 'prettier --write'],
  '*.{css,html,json,md}': ['prettier --write'],
};
