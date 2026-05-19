describe('MockAPI - Users', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('users.register', () => {
    test('should register new user successfully', async () => {
      const result = await MockAPI.users.register('testuser', 'password123', 'user');
      expect(result.success).toBe(true);
      expect(result.data.username).toBe('testuser');
      expect(result.data.role).toBe('user');
      expect(result.data.password).toBeUndefined();
    });

    test('should fail if username already exists', async () => {
      await MockAPI.users.register('testuser', 'password123', 'user');
      const result = await MockAPI.users.register('testuser', 'password456', 'user');
      expect(result.success).toBe(false);
      expect(result.message).toContain('用户名已存在');
    });

    test('should fail if username is too short', async () => {
      const result = await MockAPI.users.register('a', 'password123', 'user');
      expect(result.success).toBe(false);
      expect(result.message).toContain('用户名长度');
    });

    test('should fail if username is too long', async () => {
      const result = await MockAPI.users.register('a'.repeat(21), 'password123', 'user');
      expect(result.success).toBe(false);
      expect(result.message).toContain('用户名长度');
    });

    test('should fail if password is too short', async () => {
      const result = await MockAPI.users.register('testuser', '12345', 'user');
      expect(result.success).toBe(false);
      expect(result.message).toContain('密码长度');
    });
  });

  describe('users.login', () => {
    test('should login with correct credentials', async () => {
      await MockAPI.users.register('testuser', 'password123', 'user');
      const result = await MockAPI.users.login('testuser', 'password123');
      expect(result.success).toBe(true);
      expect(result.data.username).toBe('testuser');
    });

    test('should fail with wrong password', async () => {
      await MockAPI.users.register('testuser', 'password123', 'user');
      const result = await MockAPI.users.login('testuser', 'wrongpassword');
      expect(result.success).toBe(false);
    });

    test('should fail with non-existent user', async () => {
      const result = await MockAPI.users.login('nonexistent', 'password123');
      expect(result.success).toBe(false);
    });
  });

  describe('users.initDefaultUsers', () => {
    test('should initialize default users when no users exist', async () => {
      const result = await MockAPI.users.initDefaultUsers();
      expect(result.success).toBe(true);
      expect(result.data).toBe(3);
    });

    test('should not initialize if users already exist', async () => {
      localStorage.setItem(
        LocalCache.KEYS.USERS,
        JSON.stringify([{ username: 'existing', password: '123' }])
      );
      const result = await MockAPI.users.initDefaultUsers();
      expect(result.success).toBe(true);
      expect(result.data).toBe(0);
    });
  });
});

describe('MockAPI - Products', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('products.create', () => {
    test('should create product successfully', async () => {
      const productData = {
        name: '测试商品',
        category: 'fruit',
        originalPrice: '9.9',
        groupPrice: '6.9',
        stock: '100',
        minPeople: '2',
        maxPeople: '10',
        duration: '24',
        description: '测试描述',
      };
      const result = await MockAPI.products.create(productData);
      expect(result.success).toBe(true);
      expect(result.data.name).toBe('测试商品');
      expect(result.data.stock).toBe(100);
      expect(result.data.isActive).toBe(true);
      expect(result.data.id).toBeDefined();
    });
  });

  describe('products.getAll', () => {
    test('should return empty array when no products', async () => {
      const result = await MockAPI.products.getAll();
      expect(result.success).toBe(true);
      expect(result.data).toEqual([]);
    });

    test('should return all products', async () => {
      await MockAPI.products.create({ name: '商品1', stock: 10 });
      await MockAPI.products.create({ name: '商品2', stock: 20 });
      const result = await MockAPI.products.getAll();
      expect(result.success).toBe(true);
      expect(result.data.length).toBe(2);
    });
  });

  describe('products.getById', () => {
    test('should return product by id', async () => {
      const createResult = await MockAPI.products.create({ name: '测试商品', stock: 10 });
      const result = await MockAPI.products.getById(createResult.data.id);
      expect(result.success).toBe(true);
      expect(result.data.name).toBe('测试商品');
    });

    test('should fail if product not found', async () => {
      const result = await MockAPI.products.getById('non-existent-id');
      expect(result.success).toBe(false);
    });
  });

  describe('products.updateStock', () => {
    test('should update stock successfully', async () => {
      const createResult = await MockAPI.products.create({ name: '测试商品', stock: 10 });
      const result = await MockAPI.products.updateStock(createResult.data.id, -3);
      expect(result.success).toBe(true);
      expect(result.data.stock).toBe(7);
    });

    test('should fail if stock would be negative', async () => {
      const createResult = await MockAPI.products.create({ name: '测试商品', stock: 5 });
      const result = await MockAPI.products.updateStock(createResult.data.id, -10);
      expect(result.success).toBe(false);
      expect(result.message).toContain('库存不足');
    });
  });
});

describe('MockAPI - Inventory', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('should lock inventory successfully', async () => {
    const product = await MockAPI.products.create({ name: '测试商品', stock: 10 });
    const result = await MockAPI.inventory.lock(product.data.id, 3);
    expect(result.success).toBe(true);
    expect(result.data.stock).toBe(7);
  });

  test('should fail to lock when insufficient stock', async () => {
    const product = await MockAPI.products.create({ name: '测试商品', stock: 5 });
    const result = await MockAPI.inventory.lock(product.data.id, 10);
    expect(result.success).toBe(false);
  });

  test('should release inventory successfully', async () => {
    const product = await MockAPI.products.create({ name: '测试商品', stock: 10 });
    await MockAPI.inventory.lock(product.data.id, 3);
    const result = await MockAPI.inventory.release(product.data.id, 2);
    expect(result.success).toBe(true);
    expect(result.data.stock).toBe(9);
  });
});
