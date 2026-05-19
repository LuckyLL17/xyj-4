describe('Utils', () => {
  describe('generateId', () => {
    test('should return a string', () => {
      const id = Utils.generateId();
      expect(typeof id).toBe('string');
    });

    test('should return unique ids', () => {
      const id1 = Utils.generateId();
      const id2 = Utils.generateId();
      expect(id1).not.toBe(id2);
    });

    test('should start with "id_"', () => {
      const id = Utils.generateId();
      expect(id.startsWith('id_')).toBe(true);
    });
  });

  describe('generatePickupCode', () => {
    test('should return a 6-character string', () => {
      const code = Utils.generatePickupCode();
      expect(code.length).toBe(6);
    });

    test('should return uppercase alphanumeric characters', () => {
      const code = Utils.generatePickupCode();
      expect(code).toMatch(/^[A-Z0-9]{6}$/);
    });

    test('should return unique codes', () => {
      const codes = new Set();
      for (let i = 0; i < 100; i++) {
        codes.add(Utils.generatePickupCode());
      }
      expect(codes.size).toBeGreaterThan(90);
    });
  });

  describe('formatPrice', () => {
    test('should format integer to 2 decimal places', () => {
      expect(Utils.formatPrice(10)).toBe('10.00');
    });

    test('should format float to 2 decimal places', () => {
      expect(Utils.formatPrice(10.5)).toBe('10.50');
    });

    test('should round to 2 decimal places', () => {
      expect(Utils.formatPrice(10.555)).toBe('10.56');
    });

    test('should format string number correctly', () => {
      expect(Utils.formatPrice('9.9')).toBe('9.90');
    });
  });

  describe('formatTime', () => {
    test('should format timestamp correctly', () => {
      const timestamp = new Date('2024-01-15T10:30:00').getTime();
      const result = Utils.formatTime(timestamp);
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
    });
  });

  describe('formatCountdown', () => {
    test('should return "已结束" when time is up', () => {
      const endTime = Date.now() - 1000;
      expect(Utils.formatCountdown(endTime)).toBe('已结束');
    });

    test('should return countdown with hours, minutes and seconds', () => {
      const endTime = Date.now() + 3661000;
      const result = Utils.formatCountdown(endTime);
      expect(result).toContain('小时');
      expect(result).toContain('分');
      expect(result).toContain('秒');
    });

    test('should return countdown with minutes and seconds when less than 1 hour', () => {
      const endTime = Date.now() + 61000;
      const result = Utils.formatCountdown(endTime);
      expect(result).not.toContain('小时');
      expect(result).toContain('分');
      expect(result).toContain('秒');
    });

    test('should return countdown with only seconds when less than 1 minute', () => {
      const endTime = Date.now() + 30000;
      const result = Utils.formatCountdown(endTime);
      expect(result).not.toContain('小时');
      expect(result).not.toContain('分');
      expect(result).toContain('秒');
    });
  });

  describe('delay', () => {
    test('should resolve after specified time', async () => {
      const start = Date.now();
      await Utils.delay(100);
      const end = Date.now();
      expect(end - start).toBeGreaterThanOrEqual(90);
    });
  });
});
