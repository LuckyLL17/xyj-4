const fs = require('fs');
const path = require('path');

const scriptContent = fs.readFileSync(path.resolve(__dirname, '../script.js'), 'utf8');

const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => {
      store[key] = String(value);
    },
    removeItem: (key) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

global.localStorage = localStorageMock;

eval(scriptContent);

global.Utils = Utils;
global.LocalCache = LocalCache;
global.MockAPI = MockAPI;
global.GroupBuyService = GroupBuyService;

beforeEach(() => {
  localStorage.clear();
});
