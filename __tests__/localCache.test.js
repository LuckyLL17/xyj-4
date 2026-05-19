describe('LocalCache', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('KEYS', () => {
    test('should have all required keys', () => {
      expect(LocalCache.KEYS.PRODUCTS).toBeDefined();
      expect(LocalCache.KEYS.GROUPS).toBeDefined();
      expect(LocalCache.KEYS.ORDERS).toBeDefined();
      expect(LocalCache.KEYS.PICKUP_CODES).toBeDefined();
      expect(LocalCache.KEYS.USERS).toBeDefined();
      expect(LocalCache.KEYS.CURRENT_ROLE).toBeDefined();
      expect(LocalCache.KEYS.CURRENT_USER).toBeDefined();
    });
  });

  describe('get', () => {
    test('should return null when key does not exist', () => {
      const result = LocalCache.get('non-existent-key');
      expect(result).toBeNull();
    });

    test('should return parsed JSON data', () => {
      const data = { name: 'test', value: 123 };
      localStorage.setItem('test-key', JSON.stringify(data));
      const result = LocalCache.get('test-key');
      expect(result).toEqual(data);
    });

    test('should return null when JSON is invalid', () => {
      localStorage.setItem('invalid-json', '{invalid json}');
      const result = LocalCache.get('invalid-json');
      expect(result).toBeNull();
    });
  });

  describe('set', () => {
    test('should store data as JSON string', () => {
      const data = { name: 'test', value: 123 };
      const result = LocalCache.set('test-key', data);
      expect(result).toBe(true);
      expect(localStorage.getItem('test-key')).toBe(JSON.stringify(data));
    });

    test('should return false on error', () => {
      const circular = {};
      circular.self = circular;
      const result = LocalCache.set('circular', circular);
      expect(result).toBe(false);
    });
  });

  describe('remove', () => {
    test('should remove existing key', () => {
      localStorage.setItem('test-key', JSON.stringify({}));
      const result = LocalCache.remove('test-key');
      expect(result).toBe(true);
      expect(localStorage.getItem('test-key')).toBeNull();
    });

    test('should return true even if key does not exist', () => {
      const result = LocalCache.remove('non-existent-key');
      expect(result).toBe(true);
    });
  });

  describe('clear', () => {
    test('should clear all LocalCache keys', () => {
      Object.values(LocalCache.KEYS).forEach((key) => {
        localStorage.setItem(key, JSON.stringify({}));
      });
      LocalCache.clear();
      Object.values(LocalCache.KEYS).forEach((key) => {
        expect(localStorage.getItem(key)).toBeNull();
      });
    });
  });
});
