// 社区团购拼团系统 - JavaScript核心逻辑

// ==================== 工具函数 ====================
const Utils = {
    generateId: () => {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },
    
    generatePickupCode: () => {
        return Math.random().toString(36).substr(2, 6).toUpperCase();
    },
    
    formatPrice: (price) => {
        return parseFloat(price).toFixed(2);
    },
    
    formatTime: (timestamp) => {
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}`;
    },
    
    formatCountdown: (endTime) => {
        const now = Date.now();
        const remaining = endTime - now;
        
        if (remaining <= 0) {
            return '已结束';
        }
        
        const hours = Math.floor(remaining / (1000 * 60 * 60));
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
        
        let result = '';
        if (hours > 0) {
            result += `${hours}小时`;
        }
        if (minutes > 0 || hours > 0) {
            result += `${minutes}分`;
        }
        result += `${seconds}秒`;
        
        return result;
    },
    
    delay: (ms) => {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
};

// ==================== 本地缓存管理 ====================
const LocalCache = {
    KEYS: {
        PRODUCTS: 'group_buy_products',
        GROUPS: 'group_buy_groups',
        ORDERS: 'group_buy_orders',
        PICKUP_CODES: 'group_buy_pickup_codes',
        USERS: 'group_buy_users',
        CURRENT_ROLE: 'group_buy_current_role',
        CURRENT_USER: 'group_buy_current_user'
    },
    
    get: (key) => {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('LocalCache get error:', e);
            return null;
        }
    },
    
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('LocalCache set error:', e);
            return false;
        }
    },
    
    remove: (key) => {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('LocalCache remove error:', e);
            return false;
        }
    },
    
    clear: () => {
        Object.values(this.KEYS).forEach(key => {
            this.remove(key);
        });
    }
};

// ==================== Mock API ====================
const MockAPI = {
    delayTime: 300,
    
    // 模拟API调用
    call: async (func) => {
        await Utils.delay(this.delayTime);
        return func();
    },
    
    // 商品相关
    products: {
        getAll: async () => {
            return MockAPI.call(() => {
                const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
                return { success: true, data: products };
            });
        },
        
        getById: async (id) => {
            return MockAPI.call(() => {
                const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
                const product = products.find(p => p.id === id);
                if (product) {
                    return { success: true, data: product };
                }
                return { success: false, message: '商品不存在' };
            });
        },
        
        getByCategory: async (category) => {
            return MockAPI.call(() => {
                const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
                let filtered = products;
                if (category !== 'all') {
                    filtered = products.filter(p => p.category === category);
                }
                return { success: true, data: filtered };
            });
        },
        
        search: async (keyword) => {
            return MockAPI.call(() => {
                const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
                const filtered = products.filter(p => 
                    p.name.toLowerCase().includes(keyword.toLowerCase()) ||
                    p.description.toLowerCase().includes(keyword.toLowerCase())
                );
                return { success: true, data: filtered };
            });
        },
        
        create: async (productData) => {
            return MockAPI.call(() => {
                const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
                const newProduct = {
                    id: Utils.generateId(),
                    ...productData,
                    stock: parseInt(productData.stock),
                    originalPrice: parseFloat(productData.originalPrice),
                    groupPrice: parseFloat(productData.groupPrice),
                    minPeople: parseInt(productData.minPeople),
                    maxPeople: parseInt(productData.maxPeople),
                    duration: parseInt(productData.duration),
                    createdAt: Date.now(),
                    isActive: true
                };
                products.unshift(newProduct);
                LocalCache.set(LocalCache.KEYS.PRODUCTS, products);
                return { success: true, data: newProduct };
            });
        },
        
        updateStock: async (productId, quantity) => {
            return MockAPI.call(() => {
                const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
                const productIndex = products.findIndex(p => p.id === productId);
                
                if (productIndex === -1) {
                    return { success: false, message: '商品不存在' };
                }
                
                const product = products[productIndex];
                
                if (product.stock + quantity < 0) {
                    return { success: false, message: '库存不足' };
                }
                
                products[productIndex] = {
                    ...product,
                    stock: product.stock + quantity
                };
                
                LocalCache.set(LocalCache.KEYS.PRODUCTS, products);
                return { success: true, data: products[productIndex] };
            });
        }
    },
    
    // 拼团相关
    groups: {
        create: async (groupId, productId, leaderId, groupData) => {
            return MockAPI.call(() => {
                const groups = LocalCache.get(LocalCache.KEYS.GROUPS) || [];
                const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
                const product = products.find(p => p.id === productId);
                
                if (!product) {
                    return { success: false, message: '商品不存在' };
                }
                
                const newGroup = {
                    id: groupId,
                    productId: productId,
                    leaderId: leaderId,
                    leaderName: groupData.leaderName,
                    minPeople: product.minPeople,
                    maxPeople: product.maxPeople,
                    currentPeople: 1,
                    status: 'pending',
                    createdAt: Date.now(),
                    endedAt: null,
                    endTime: Date.now() + (product.duration * 60 * 60 * 1000),
                    members: [
                        {
                            id: leaderId,
                            name: groupData.leaderName,
                            joinedAt: Date.now(),
                            isLeader: true
                        }
                    ]
                };
                
                groups.unshift(newGroup);
                LocalCache.set(LocalCache.KEYS.GROUPS, groups);
                return { success: true, data: newGroup };
            });
        },
        
        getById: async (groupId) => {
            return MockAPI.call(() => {
                const groups = LocalCache.get(LocalCache.KEYS.GROUPS) || [];
                const group = groups.find(g => g.id === groupId);
                
                if (group) {
                    return { success: true, data: group };
                }
                return { success: false, message: '拼团不存在' };
            });
        },
        
        getByUser: async (userId) => {
            return MockAPI.call(() => {
                const groups = LocalCache.get(LocalCache.KEYS.GROUPS) || [];
                const userGroups = groups.filter(g => 
                    g.members.some(m => m.id === userId)
                );
                return { success: true, data: userGroups };
            });
        },
        
        getByLeader: async (leaderId) => {
            return MockAPI.call(() => {
                const groups = LocalCache.get(LocalCache.KEYS.GROUPS) || [];
                const leaderGroups = groups.filter(g => g.leaderId === leaderId);
                return { success: true, data: leaderGroups };
            });
        },
        
        getByProduct: async (productId) => {
            return MockAPI.call(() => {
                const groups = LocalCache.get(LocalCache.KEYS.GROUPS) || [];
                const productGroups = groups.filter(g => 
                    g.productId === productId && g.status === 'pending'
                );
                return { success: true, data: productGroups };
            });
        },
        
        join: async (groupId, userId, userName) => {
            return MockAPI.call(() => {
                const groups = LocalCache.get(LocalCache.KEYS.GROUPS) || [];
                const groupIndex = groups.findIndex(g => g.id === groupId);
                
                if (groupIndex === -1) {
                    return { success: false, message: '拼团不存在' };
                }
                
                const group = groups[groupIndex];
                
                if (group.status !== 'pending') {
                    return { success: false, message: '拼团已结束' };
                }
                
                if (Date.now() >= group.endTime) {
                    return { success: false, message: '拼团已超时' };
                }
                
                if (group.members.some(m => m.id === userId)) {
                    return { success: false, message: '您已参加该拼团' };
                }
                
                if (group.currentPeople >= group.maxPeople) {
                    return { success: false, message: '拼团人数已满' };
                }
                
                groups[groupIndex] = {
                    ...group,
                    currentPeople: group.currentPeople + 1,
                    members: [
                        ...group.members,
                        {
                            id: userId,
                            name: userName,
                            joinedAt: Date.now(),
                            isLeader: false
                        }
                    ]
                };
                
                LocalCache.set(LocalCache.KEYS.GROUPS, groups);
                return { success: true, data: groups[groupIndex] };
            });
        },
        
        updateStatus: async (groupId, status) => {
            return MockAPI.call(() => {
                const groups = LocalCache.get(LocalCache.KEYS.GROUPS) || [];
                const groupIndex = groups.findIndex(g => g.id === groupId);
                
                if (groupIndex === -1) {
                    return { success: false, message: '拼团不存在' };
                }
                
                groups[groupIndex] = {
                    ...groups[groupIndex],
                    status: status,
                    endedAt: Date.now()
                };
                
                LocalCache.set(LocalCache.KEYS.GROUPS, groups);
                return { success: true, data: groups[groupIndex] };
            });
        },
        
        checkAndUpdateExpired: async () => {
            return MockAPI.call(() => {
                const groups = LocalCache.get(LocalCache.KEYS.GROUPS) || [];
                const now = Date.now();
                const updatedGroups = [];
                
                groups.forEach((group, index) => {
                    if (group.status === 'pending' && now >= group.endTime) {
                        if (group.currentPeople >= group.minPeople) {
                            groups[index] = {
                                ...group,
                                status: 'success',
                                endedAt: now
                            };
                        } else {
                            groups[index] = {
                                ...group,
                                status: 'failed',
                                endedAt: now
                            };
                        }
                        updatedGroups.push(groups[index]);
                    }
                });
                
                if (updatedGroups.length > 0) {
                    LocalCache.set(LocalCache.KEYS.GROUPS, groups);
                }
                
                return { success: true, data: updatedGroups };
            });
        }
    },
    
    // 订单相关
    orders: {
        create: async (orderData) => {
            return MockAPI.call(() => {
                const orders = LocalCache.get(LocalCache.KEYS.ORDERS) || [];
                const newOrder = {
                    id: Utils.generateId(),
                    orderNo: 'ORD' + Date.now(),
                    ...orderData,
                    productId: orderData.productId,
                    groupId: orderData.groupId,
                    userId: orderData.userId,
                    quantity: parseInt(orderData.quantity),
                    unitPrice: parseFloat(orderData.unitPrice),
                    totalPrice: parseFloat(orderData.totalPrice),
                    status: 'pending',
                    pickupCode: null,
                    isPickedUp: false,
                    pickedUpAt: null,
                    createdAt: Date.now()
                };
                
                orders.unshift(newOrder);
                LocalCache.set(LocalCache.KEYS.ORDERS, orders);
                return { success: true, data: newOrder };
            });
        },
        
        getById: async (orderId) => {
            return MockAPI.call(() => {
                const orders = LocalCache.get(LocalCache.KEYS.ORDERS) || [];
                const order = orders.find(o => o.id === orderId);
                
                if (order) {
                    return { success: true, data: order };
                }
                return { success: false, message: '订单不存在' };
            });
        },
        
        getByUser: async (userId, status = 'all') => {
            return MockAPI.call(() => {
                const orders = LocalCache.get(LocalCache.KEYS.ORDERS) || [];
                let userOrders = orders.filter(o => o.userId === userId);
                
                if (status !== 'all') {
                    userOrders = userOrders.filter(o => o.status === status);
                }
                
                return { success: true, data: userOrders };
            });
        },
        
        getByGroup: async (groupId) => {
            return MockAPI.call(() => {
                const orders = LocalCache.get(LocalCache.KEYS.ORDERS) || [];
                const groupOrders = orders.filter(o => o.groupId === groupId);
                return { success: true, data: groupOrders };
            });
        },
        
        updateStatus: async (orderId, status) => {
            return MockAPI.call(() => {
                const orders = LocalCache.get(LocalCache.KEYS.ORDERS) || [];
                const orderIndex = orders.findIndex(o => o.id === orderId);
                
                if (orderIndex === -1) {
                    return { success: false, message: '订单不存在' };
                }
                
                orders[orderIndex] = {
                    ...orders[orderIndex],
                    status: status
                };
                
                LocalCache.set(LocalCache.KEYS.ORDERS, orders);
                return { success: true, data: orders[orderIndex] };
            });
        },
        
        generatePickupCode: async (orderId) => {
            return MockAPI.call(() => {
                const orders = LocalCache.get(LocalCache.KEYS.ORDERS) || [];
                const orderIndex = orders.findIndex(o => o.id === orderId);
                
                if (orderIndex === -1) {
                    return { success: false, message: '订单不存在' };
                }
                
                const pickupCode = Utils.generatePickupCode();
                orders[orderIndex] = {
                    ...orders[orderIndex],
                    pickupCode: pickupCode,
                    status: 'success'
                };
                
                LocalCache.set(LocalCache.KEYS.ORDERS, orders);
                
                const pickupCodes = LocalCache.get(LocalCache.KEYS.PICKUP_CODES) || {};
                pickupCodes[pickupCode] = {
                    orderId: orderId,
                    userId: orders[orderIndex].userId,
                    isUsed: false,
                    createdAt: Date.now()
                };
                LocalCache.set(LocalCache.KEYS.PICKUP_CODES, pickupCodes);
                
                return { success: true, data: { pickupCode } };
            });
        },
        
        verifyPickupCode: async (pickupCode) => {
            return MockAPI.call(() => {
                const pickupCodes = LocalCache.get(LocalCache.KEYS.PICKUP_CODES) || {};
                const codeInfo = pickupCodes[pickupCode];
                
                if (!codeInfo) {
                    return { success: false, message: '提货码无效' };
                }
                
                if (codeInfo.isUsed) {
                    return { success: false, message: '提货码已使用' };
                }
                
                const orders = LocalCache.get(LocalCache.KEYS.ORDERS) || [];
                const orderIndex = orders.findIndex(o => o.id === codeInfo.orderId);
                
                if (orderIndex === -1) {
                    return { success: false, message: '订单不存在' };
                }
                
                const order = orders[orderIndex];
                const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
                const product = products.find(p => p.id === order.productId);
                
                orders[orderIndex] = {
                    ...order,
                    isPickedUp: true,
                    pickedUpAt: Date.now()
                };
                
                LocalCache.set(LocalCache.KEYS.ORDERS, orders);
                
                pickupCodes[pickupCode] = {
                    ...codeInfo,
                    isUsed: true,
                    usedAt: Date.now()
                };
                LocalCache.set(LocalCache.KEYS.PICKUP_CODES, pickupCodes);
                
                return { 
                    success: true, 
                    data: {
                        order: orders[orderIndex],
                        product: product
                    }
                };
            });
        },
        
        rollbackOrder: async (orderId) => {
            return MockAPI.call(() => {
                const orders = LocalCache.get(LocalCache.KEYS.ORDERS) || [];
                const orderIndex = orders.findIndex(o => o.id === orderId);
                
                if (orderIndex === -1) {
                    return { success: false, message: '订单不存在' };
                }
                
                const order = orders[orderIndex];
                const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
                const productIndex = products.findIndex(p => p.id === order.productId);
                
                if (productIndex !== -1) {
                    products[productIndex] = {
                        ...products[productIndex],
                        stock: products[productIndex].stock + order.quantity
                    };
                    LocalCache.set(LocalCache.KEYS.PRODUCTS, products);
                }
                
                orders[orderIndex] = {
                    ...order,
                    status: 'failed'
                };
                
                LocalCache.set(LocalCache.KEYS.ORDERS, orders);
                return { success: true, data: orders[orderIndex] };
            });
        }
    },
    
    // 库存管理
    inventory: {
        lock: async (productId, quantity) => {
            return MockAPI.call(() => {
                const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
                const productIndex = products.findIndex(p => p.id === productId);
                
                if (productIndex === -1) {
                    return { success: false, message: '商品不存在' };
                }
                
                const product = products[productIndex];
                
                if (product.stock < quantity) {
                    return { success: false, message: '库存不足' };
                }
                
                products[productIndex] = {
                    ...product,
                    stock: product.stock - quantity
                };
                
                LocalCache.set(LocalCache.KEYS.PRODUCTS, products);
                return { success: true, data: products[productIndex] };
            });
        },
        
        release: async (productId, quantity) => {
            return MockAPI.call(() => {
                const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
                const productIndex = products.findIndex(p => p.id === productId);
                
                if (productIndex === -1) {
                    return { success: false, message: '商品不存在' };
                }
                
                products[productIndex] = {
                    ...products[productIndex],
                    stock: products[productIndex].stock + quantity
                };
                
                LocalCache.set(LocalCache.KEYS.PRODUCTS, products);
                return { success: true, data: products[productIndex] };
            });
        }
    },
    
    // 用户管理
    users: {
        register: async (username, password, role) => {
            return MockAPI.call(() => {
                const users = LocalCache.get(LocalCache.KEYS.USERS) || [];
                
                if (users.find(u => u.username === username)) {
                    return { success: false, message: '用户名已存在' };
                }
                
                if (username.length < 2 || username.length > 20) {
                    return { success: false, message: '用户名长度应为2-20个字符' };
                }
                
                if (password.length < 6) {
                    return { success: false, message: '密码长度至少6位' };
                }
                
                const newUser = {
                    id: Utils.generateId(),
                    username: username,
                    password: password,
                    name: username,
                    role: role,
                    createdAt: Date.now()
                };
                
                users.push(newUser);
                LocalCache.set(LocalCache.KEYS.USERS, users);
                
                const userToReturn = { ...newUser };
                delete userToReturn.password;
                
                return { success: true, data: userToReturn };
            });
        },
        
        login: async (username, password) => {
            return MockAPI.call(() => {
                const users = LocalCache.get(LocalCache.KEYS.USERS) || [];
                
                const user = users.find(u => u.username === username && u.password === password);
                
                if (!user) {
                    return { success: false, message: '用户名或密码错误' };
                }
                
                const userToReturn = { ...user };
                delete userToReturn.password;
                
                return { success: true, data: userToReturn };
            });
        },
        
        getById: async (userId) => {
            return MockAPI.call(() => {
                const users = LocalCache.get(LocalCache.KEYS.USERS) || [];
                const user = users.find(u => u.id === userId);
                
                if (!user) {
                    return { success: false, message: '用户不存在' };
                }
                
                const userToReturn = { ...user };
                delete userToReturn.password;
                
                return { success: true, data: userToReturn };
            });
        },
        
        getAll: async () => {
            return MockAPI.call(() => {
                const users = LocalCache.get(LocalCache.KEYS.USERS) || [];
                const usersToReturn = users.map(u => {
                    const user = { ...u };
                    delete user.password;
                    return user;
                });
                return { success: true, data: usersToReturn };
            });
        },
        
        initDefaultUsers: async () => {
            return MockAPI.call(() => {
                const users = LocalCache.get(LocalCache.KEYS.USERS) || [];
                
                if (users.length === 0) {
                    const defaultUsers = [
                        {
                            id: 'user_001',
                            username: 'zhangsan',
                            password: '123456',
                            name: '张三',
                            role: 'user',
                            createdAt: Date.now()
                        },
                        {
                            id: 'user_002',
                            username: 'lisi',
                            password: '123456',
                            name: '李四',
                            role: 'leader',
                            createdAt: Date.now()
                        },
                        {
                            id: 'user_003',
                            username: 'wangwu',
                            password: '123456',
                            name: '王五',
                            role: 'user',
                            createdAt: Date.now()
                        }
                    ];
                    
                    LocalCache.set(LocalCache.KEYS.USERS, defaultUsers);
                    return { success: true, data: defaultUsers.length };
                }
                
                return { success: true, data: 0 };
            });
        }
    }
};

// ==================== 拼团业务逻辑 ====================
const GroupBuyService = {
    currentUser: null,
    countdownIntervals: [],
    isLoggedIn: false,
    
    init: async () => {
        await MockAPI.users.initDefaultUsers();
        
        const savedUser = LocalCache.get(LocalCache.KEYS.CURRENT_USER);
        
        if (savedUser) {
            GroupBuyService.currentUser = savedUser;
            GroupBuyService.isLoggedIn = true;
        } else {
            GroupBuyService.currentUser = null;
            GroupBuyService.isLoggedIn = false;
        }
        
        GroupBuyService.initMockData();
        GroupBuyService.startExpiredChecker();
    },
    
    initMockData: () => {
        const products = LocalCache.get(LocalCache.KEYS.PRODUCTS);
        
        if (!products || products.length === 0) {
            const mockProducts = [
                {
                    id: 'prod_001',
                    name: '新鲜红富士苹果',
                    category: 'fruit',
                    originalPrice: 9.9,
                    groupPrice: 6.9,
                    stock: 100,
                    minPeople: 3,
                    maxPeople: 10,
                    duration: 24,
                    image: '',
                    description: '精选优质红富士苹果，脆甜多汁，果肉细腻，营养丰富。每斤约3-4个，适合全家食用。',
                    createdAt: Date.now(),
                    isActive: true
                },
                {
                    id: 'prod_002',
                    name: '有机西兰花',
                    category: 'vegetable',
                    originalPrice: 12.8,
                    groupPrice: 8.8,
                    stock: 50,
                    minPeople: 2,
                    maxPeople: 8,
                    duration: 12,
                    image: '',
                    description: '有机种植西兰花，营养丰富，口感鲜嫩。富含维生素C和膳食纤维，健康美食首选。',
                    createdAt: Date.now(),
                    isActive: true
                },
                {
                    id: 'prod_003',
                    name: '精选五花肉',
                    category: 'meat',
                    originalPrice: 35.0,
                    groupPrice: 28.0,
                    stock: 30,
                    minPeople: 2,
                    maxPeople: 5,
                    duration: 6,
                    image: '',
                    description: '新鲜五花肉，肥瘦相间，肉质鲜嫩。适合红烧肉、回锅肉等多种做法。',
                    createdAt: Date.now(),
                    isActive: true
                },
                {
                    id: 'prod_004',
                    name: '鲜活大闸蟹',
                    category: 'seafood',
                    originalPrice: 198.0,
                    groupPrice: 158.0,
                    stock: 20,
                    minPeople: 3,
                    maxPeople: 6,
                    duration: 12,
                    image: '',
                    description: '阳澄湖大闸蟹，蟹黄饱满，肉质鲜嫩。每只约3两，6只装，送礼自用两相宜。',
                    createdAt: Date.now(),
                    isActive: true
                },
                {
                    id: 'prod_005',
                    name: '维达抽纸3提装',
                    category: 'daily',
                    originalPrice: 45.0,
                    groupPrice: 35.0,
                    stock: 200,
                    minPeople: 2,
                    maxPeople: 20,
                    duration: 48,
                    image: '',
                    description: '维达软抽，3层120抽，每提8包，共3提。柔软亲肤，吸水性强，家庭必备。',
                    createdAt: Date.now(),
                    isActive: true
                },
                {
                    id: 'prod_006',
                    name: '进口车厘子',
                    category: 'fruit',
                    originalPrice: 88.0,
                    groupPrice: 68.0,
                    stock: 40,
                    minPeople: 2,
                    maxPeople: 10,
                    duration: 24,
                    image: '',
                    description: '智利进口车厘子，果大饱满，果肉鲜红，甜度高。每斤约30-40颗，新鲜直达。',
                    createdAt: Date.now(),
                    isActive: true
                }
            ];
            
            LocalCache.set(LocalCache.KEYS.PRODUCTS, mockProducts);
        }
    },
    
    login: async (username, password) => {
        const result = await MockAPI.users.login(username, password);
        
        if (result.success) {
            GroupBuyService.currentUser = result.data;
            GroupBuyService.isLoggedIn = true;
            LocalCache.set(LocalCache.KEYS.CURRENT_USER, result.data);
            LocalCache.set(LocalCache.KEYS.CURRENT_ROLE, result.data.role);
        }
        
        return result;
    },
    
    register: async (username, password, role) => {
        const result = await MockAPI.users.register(username, password, role);
        
        if (result.success) {
            GroupBuyService.currentUser = result.data;
            GroupBuyService.isLoggedIn = true;
            LocalCache.set(LocalCache.KEYS.CURRENT_USER, result.data);
            LocalCache.set(LocalCache.KEYS.CURRENT_ROLE, result.data.role);
        }
        
        return result;
    },
    
    logout: () => {
        GroupBuyService.currentUser = null;
        GroupBuyService.isLoggedIn = false;
        LocalCache.remove(LocalCache.KEYS.CURRENT_USER);
        LocalCache.remove(LocalCache.KEYS.CURRENT_ROLE);
    },
    
    requireLogin: () => {
        return GroupBuyService.isLoggedIn;
    },
    
    requireRole: (role) => {
        if (!GroupBuyService.isLoggedIn) {
            return false;
        }
        return GroupBuyService.currentUser.role === role;
    },
    
    getCurrentUser: () => {
        return GroupBuyService.currentUser;
    },
    
    getCurrentRole: () => {
        return GroupBuyService.currentUser ? GroupBuyService.currentUser.role : null;
    },
    
    isLeader: () => {
        return GroupBuyService.currentUser && GroupBuyService.currentUser.role === 'leader';
    },
    
    startExpiredChecker: () => {
        setInterval(async () => {
            const result = await MockAPI.groups.checkAndUpdateExpired();
            
            if (result.data && result.data.length > 0) {
                for (const group of result.data) {
                    const ordersResult = await MockAPI.orders.getByGroup(group.id);
                    const orders = ordersResult.data || [];
                    
                    if (group.status === 'success') {
                        for (const order of orders) {
                            await MockAPI.orders.generatePickupCode(order.id);
                        }
                    } else if (group.status === 'failed') {
                        for (const order of orders) {
                            await MockAPI.orders.rollbackOrder(order.id);
                        }
                    }
                }
            }
        }, 60000);
    },
    
    openGroup: async (productId) => {
        const productResult = await MockAPI.products.getById(productId);
        
        if (!productResult.success) {
            return { success: false, message: productResult.message };
        }
        
        const product = productResult.data;
        
        if (product.stock < 1) {
            return { success: false, message: '库存不足' };
        }
        
        const lockResult = await MockAPI.inventory.lock(productId, 1);
        
        if (!lockResult.success) {
            return { success: false, message: lockResult.message };
        }
        
        try {
            const groupId = Utils.generateId();
            
            const groupResult = await MockAPI.groups.create(
                groupId,
                productId,
                GroupBuyService.currentUser.id,
                {
                    leaderName: GroupBuyService.currentUser.name
                }
            );
            
            if (!groupResult.success) {
                await MockAPI.inventory.release(productId, 1);
                return { success: false, message: groupResult.message };
            }
            
            const orderResult = await MockAPI.orders.create({
                productId: productId,
                groupId: groupId,
                userId: GroupBuyService.currentUser.id,
                userName: GroupBuyService.currentUser.name,
                quantity: 1,
                unitPrice: product.groupPrice,
                totalPrice: product.groupPrice * 1,
                productName: product.name
            });
            
            if (!orderResult.success) {
                await MockAPI.inventory.release(productId, 1);
                return { success: false, message: orderResult.message };
            }
            
            return { 
                success: true, 
                data: {
                    group: groupResult.data,
                    order: orderResult.data
                }
            };
            
        } catch (error) {
            await MockAPI.inventory.release(productId, 1);
            return { success: false, message: '开团失败，请稍后重试' };
        }
    },
    
    joinGroup: async (groupId, productId) => {
        const groupResult = await MockAPI.groups.getById(groupId);
        
        if (!groupResult.success) {
            return { success: false, message: groupResult.message };
        }
        
        const group = groupResult.data;
        
        if (group.members.some(m => m.id === GroupBuyService.currentUser.id)) {
            return { success: false, message: '您已参加该拼团' };
        }
        
        const productResult = await MockAPI.products.getById(productId);
        
        if (!productResult.success) {
            return { success: false, message: productResult.message };
        }
        
        const product = productResult.data;
        
        const lockResult = await MockAPI.inventory.lock(productId, 1);
        
        if (!lockResult.success) {
            return { success: false, message: lockResult.message };
        }
        
        try {
            const joinResult = await MockAPI.groups.join(
                groupId,
                GroupBuyService.currentUser.id,
                GroupBuyService.currentUser.name
            );
            
            if (!joinResult.success) {
                await MockAPI.inventory.release(productId, 1);
                return { success: false, message: joinResult.message };
            }
            
            const orderResult = await MockAPI.orders.create({
                productId: productId,
                groupId: groupId,
                userId: GroupBuyService.currentUser.id,
                userName: GroupBuyService.currentUser.name,
                quantity: 1,
                unitPrice: product.groupPrice,
                totalPrice: product.groupPrice * 1,
                productName: product.name
            });
            
            if (!orderResult.success) {
                await MockAPI.inventory.release(productId, 1);
                return { success: false, message: orderResult.message };
            }
            
            const updatedGroup = joinResult.data;
            if (updatedGroup.currentPeople >= updatedGroup.minPeople && 
                updatedGroup.currentPeople < updatedGroup.maxPeople) {
            }
            
            if (updatedGroup.currentPeople >= updatedGroup.maxPeople) {
                await MockAPI.groups.updateStatus(groupId, 'success');
                
                const ordersResult = await MockAPI.orders.getByGroup(groupId);
                for (const order of ordersResult.data) {
                    await MockAPI.orders.generatePickupCode(order.id);
                }
            }
            
            return { 
                success: true, 
                data: {
                    group: joinResult.data,
                    order: orderResult.data
                }
            };
            
        } catch (error) {
            await MockAPI.inventory.release(productId, 1);
            return { success: false, message: '参团失败，请稍后重试' };
        }
    },
    
    switchRole: () => {
        const currentRole = LocalCache.get(LocalCache.KEYS.CURRENT_ROLE) || 'user';
        const newRole = currentRole === 'user' ? 'leader' : 'user';
        
        LocalCache.set(LocalCache.KEYS.CURRENT_ROLE, newRole);
        GroupBuyService.currentUser = {
            ...GroupBuyService.currentUser,
            role: newRole
        };
        
        return newRole;
    },
    
    getCurrentRole: () => {
        return LocalCache.get(LocalCache.KEYS.CURRENT_ROLE) || 'user';
    }
};

// ==================== UI交互逻辑 ====================
const UI = {
    currentCategory: 'all',
    currentOrderStatus: 'all',
    selectedProduct: null,
    selectedGroup: null,
    
    init: async () => {
        await GroupBuyService.init();
        UI.bindEvents();
        UI.updateAuthUI();
        UI.renderProducts();
    },
    
    bindEvents: () => {
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                UI.switchNavTab(tab.dataset.tab);
            });
        });
        
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                UI.filterByCategory(btn.dataset.category);
            });
        });
        
        document.querySelectorAll('.order-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                UI.filterOrders(tab.dataset.status);
            });
        });
        
        document.querySelectorAll('.leader-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                UI.switchLeaderTab(tab.dataset.leaderTab);
            });
        });
        
        document.getElementById('search-btn').addEventListener('click', () => {
            UI.searchProducts();
        });
        
        document.getElementById('search-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                UI.searchProducts();
            }
        });
        
        document.getElementById('switch-role-btn').addEventListener('click', () => {
            UI.switchRole();
        });
        
        document.getElementById('logout-btn').addEventListener('click', () => {
            UI.handleLogout();
        });
        
        document.getElementById('login-btn').addEventListener('click', () => {
            UI.showLoginModal();
        });
        
        document.getElementById('register-btn').addEventListener('click', () => {
            UI.showRegisterModal();
        });
        
        document.getElementById('create-group-form').addEventListener('submit', (e) => {
            e.preventDefault();
            UI.createNewGroup();
        });
        
        document.getElementById('verify-btn').addEventListener('click', () => {
            UI.verifyPickupCode();
        });
        
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => {
                UI.closeAllModals();
            });
        });
        
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    UI.closeAllModals();
                }
            });
        });
        
        document.getElementById('create-group-btn').addEventListener('click', () => {
            UI.handleOpenGroup();
        });
        
        document.getElementById('join-group-btn').addEventListener('click', () => {
            UI.showJoinGroupOptions();
        });
        
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            UI.handleLogin();
        });
        
        document.getElementById('register-form').addEventListener('submit', (e) => {
            e.preventDefault();
            UI.handleRegister();
        });
        
        document.getElementById('go-to-register').addEventListener('click', (e) => {
            e.preventDefault();
            UI.closeAllModals();
            UI.showRegisterModal();
        });
        
        document.getElementById('go-to-login').addEventListener('click', (e) => {
            e.preventDefault();
            UI.closeAllModals();
            UI.showLoginModal();
        });
    },
    
    updateAuthUI: () => {
        const loggedOutView = document.getElementById('logged-out-view');
        const loggedInView = document.getElementById('logged-in-view');
        
        if (GroupBuyService.isLoggedIn) {
            loggedOutView.style.display = 'none';
            loggedInView.style.display = 'flex';
            
            const user = GroupBuyService.getCurrentUser();
            document.getElementById('current-user-name').textContent = `欢迎，${user.name}`;
            document.getElementById('current-role').textContent = `（${user.role === 'leader' ? '团长' : '用户'}）`;
        } else {
            loggedOutView.style.display = 'flex';
            loggedInView.style.display = 'none';
        }
    },
    
    showLoginModal: () => {
        document.getElementById('login-form').reset();
        document.getElementById('login-modal').classList.add('show');
    },
    
    showRegisterModal: () => {
        document.getElementById('register-form').reset();
        document.getElementById('register-modal').classList.add('show');
    },
    
    handleLogin: async () => {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;
        
        if (!username || !password) {
            UI.showToast('请输入用户名和密码', 'error');
            return;
        }
        
        UI.showToast('正在登录...', '');
        
        const result = await GroupBuyService.login(username, password);
        
        if (result.success) {
            UI.showToast('登录成功！', 'success');
            UI.closeAllModals();
            UI.updateAuthUI();
            UI.renderProducts();
        } else {
            UI.showToast(result.message, 'error');
        }
    },
    
    handleRegister: async () => {
        const username = document.getElementById('register-username').value.trim();
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;
        const role = document.getElementById('register-role').value;
        
        if (!username || !password || !confirmPassword) {
            UI.showToast('请填写所有必填项', 'error');
            return;
        }
        
        if (username.length < 2 || username.length > 20) {
            UI.showToast('用户名长度应为2-20个字符', 'error');
            return;
        }
        
        if (password.length < 6) {
            UI.showToast('密码长度至少6位', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            UI.showToast('两次密码输入不一致', 'error');
            return;
        }
        
        UI.showToast('正在注册...', '');
        
        const result = await GroupBuyService.register(username, password, role);
        
        if (result.success) {
            UI.showToast('注册成功！已自动登录', 'success');
            UI.closeAllModals();
            UI.updateAuthUI();
            UI.renderProducts();
        } else {
            UI.showToast(result.message, 'error');
        }
    },
    
    handleLogout: () => {
        GroupBuyService.logout();
        UI.showToast('已退出登录', 'success');
        UI.updateAuthUI();
        UI.switchNavTab('home');
    },
    
    checkLogin: () => {
        if (!GroupBuyService.requireLogin()) {
            UI.showToast('请先登录', 'warning');
            UI.showLoginModal();
            return false;
        }
        return true;
    },
    
    checkLeader: () => {
        if (!UI.checkLogin()) {
            return false;
        }
        
        if (!GroupBuyService.isLeader()) {
            UI.showToast('只有团长可以执行此操作', 'warning');
            return false;
        }
        return true;
    },
    
    switchNavTab: (tabName) => {
        if (tabName === 'my-orders') {
            if (!UI.checkLogin()) {
                return;
            }
        }
        
        if (tabName === 'leader') {
            if (!UI.checkLeader()) {
                return;
            }
        }
        
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.tab === tabName) {
                tab.classList.add('active');
            }
        });
        
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        
        const sectionMap = {
            'home': 'home-section',
            'my-orders': 'my-orders-section',
            'leader': 'leader-section'
        };
        
        document.getElementById(sectionMap[tabName]).classList.add('active');
        
        if (tabName === 'my-orders') {
            UI.renderOrders();
        }
        
        if (tabName === 'leader') {
            UI.renderLeaderOrders();
        }
    },
    
    filterByCategory: (category) => {
        UI.currentCategory = category;
        
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.category === category) {
                btn.classList.add('active');
            }
        });
        
        UI.renderProducts();
    },
    
    searchProducts: async () => {
        const keyword = document.getElementById('search-input').value.trim();
        
        if (!keyword) {
            UI.renderProducts();
            return;
        }
        
        const result = await MockAPI.products.search(keyword);
        
        if (result.success) {
            UI.renderProductList(result.data);
        }
    },
    
    renderProducts: async () => {
        let result;
        
        if (UI.currentCategory === 'all') {
            result = await MockAPI.products.getAll();
        } else {
            result = await MockAPI.products.getByCategory(UI.currentCategory);
        }
        
        if (result.success) {
            UI.renderProductList(result.data);
        }
    },
    
    renderProductList: (products) => {
        const grid = document.getElementById('products-grid');
        
        if (products.length === 0) {
            grid.innerHTML = '<div class="empty-state"><p>暂无商品</p></div>';
            return;
        }
        
        const categoryNames = {
            'fruit': '水果',
            'vegetable': '蔬菜',
            'meat': '肉类',
            'seafood': '海鲜',
            'daily': '日用品'
        };
        
        grid.innerHTML = products.map(product => {
            const hasActiveGroups = MockAPI.groups.getByProduct(product.id);
            
            return `
                <div class="product-card" data-product-id="${product.id}">
                    <div class="product-image">
                        ${product.image ? `<img src="${product.image}" alt="${product.name}">` : '暂无图片'}
                    </div>
                    <div class="product-info">
                        <h3 class="product-name">${product.name}</h3>
                        <span class="product-category-tag">${categoryNames[product.category] || product.category}</span>
                        <div class="product-price">
                            <span class="current-price">¥${Utils.formatPrice(product.groupPrice)}</span>
                            <span class="original-price">¥${Utils.formatPrice(product.originalPrice)}</span>
                        </div>
                        <div class="product-stats">
                            <span>库存: ${product.stock}</span>
                            <span>${product.minPeople}人成团</span>
                        </div>
                        <div class="group-status pending">
                            拼团价 ¥${Utils.formatPrice(product.groupPrice)}，立省 ¥${Utils.formatPrice(product.originalPrice - product.groupPrice)}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        grid.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', () => {
                const productId = card.dataset.productId;
                UI.showProductDetail(productId);
            });
        });
    },
    
    showProductDetail: async (productId) => {
        const result = await MockAPI.products.getById(productId);
        
        if (!result.success) {
            UI.showToast(result.message, 'error');
            return;
        }
        
        UI.selectedProduct = result.data;
        const product = result.data;
        
        const groupsResult = await MockAPI.groups.getByProduct(productId);
        const activeGroups = groupsResult.data || [];
        
        const categoryNames = {
            'fruit': '水果',
            'vegetable': '蔬菜',
            'meat': '肉类',
            'seafood': '海鲜',
            'daily': '日用品'
        };
        
        const detailHTML = `
            <div class="product-detail-header">
                <div class="product-detail-image">
                    ${product.image ? `<img src="${product.image}" alt="${product.name}">` : '暂无图片'}
                </div>
                <div class="product-detail-info">
                    <h2 class="product-detail-name">${product.name}</h2>
                    <span class="product-category-tag">${categoryNames[product.category] || product.category}</span>
                    <div class="product-detail-price">
                        <span class="current-price">¥${Utils.formatPrice(product.groupPrice)}</span>
                        <span class="original-price">¥${Utils.formatPrice(product.originalPrice)}</span>
                    </div>
                    <div class="product-detail-stats">
                        <p>库存: ${product.stock} 件</p>
                        <p>成团人数: ${product.minPeople}人</p>
                        <p>最大人数: ${product.maxPeople}人</p>
                        <p>拼团时长: ${product.duration}小时</p>
                    </div>
                </div>
            </div>
            <div class="product-detail-desc">
                <h4>商品描述</h4>
                <p>${product.description || '暂无描述'}</p>
            </div>
            ${activeGroups.length > 0 ? `
            <div class="active-groups-section" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #f0f0f0;">
                <h4>正在进行的拼团 (${activeGroups.length})</h4>
                <div class="active-groups-list" style="margin-top: 10px; display: flex; flex-direction: column; gap: 10px;">
                    ${activeGroups.slice(0, 3).map(group => `
                        <div class="active-group-item" style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: #f8f8f8; border-radius: 4px; cursor: pointer;" data-group-id="${group.id}">
                            <div>
                                <span style="font-weight: 500;">${group.leaderName}的拼团</span>
                                <span style="color: #666; font-size: 0.85rem; margin-left: 10px;">${group.currentPeople}/${group.maxPeople}人</span>
                            </div>
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <span class="countdown-text" style="color: #f57c00; font-size: 0.85rem;">
                                    剩余 ${Utils.formatCountdown(group.endTime)}
                                </span>
                                <button class="btn btn-primary" style="padding: 5px 12px; font-size: 0.8rem;">
                                    去参团
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            ` : ''}
        `;
        
        document.getElementById('product-detail').innerHTML = detailHTML;
        
        const activeGroupItems = document.querySelectorAll('.active-group-item');
        activeGroupItems.forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.classList.contains('btn')) {
                    const groupId = item.dataset.groupId;
                    UI.showGroupDetail(groupId);
                }
            });
            
            const joinBtn = item.querySelector('.btn');
            if (joinBtn) {
                joinBtn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const groupId = item.dataset.groupId;
                    await UI.handleJoinGroup(groupId);
                });
            }
        });
        
        document.getElementById('product-modal').classList.add('show');
    },
    
    showGroupDetail: async (groupId) => {
        const groupResult = await MockAPI.groups.getById(groupId);
        
        if (!groupResult.success) {
            UI.showToast(groupResult.message, 'error');
            return;
        }
        
        const group = groupResult.data;
        const productResult = await MockAPI.products.getById(group.productId);
        const product = productResult.data;
        
        const statusText = {
            'pending': '进行中',
            'success': '已成团',
            'failed': '拼团失败'
        };
        
        const statusClass = {
            'pending': 'pending',
            'success': 'success',
            'failed': 'failed'
        };
        
        const detailHTML = `
            <div class="group-detail-header">
                <div class="group-detail-image">
                    ${product && product.image ? `<img src="${product.image}" alt="${product.name}">` : '暂无图片'}
                </div>
                <div class="group-detail-info">
                    <h3>${product ? product.name : '商品已下架'}</h3>
                    <span class="order-status ${statusClass[group.status]}">${statusText[group.status]}</span>
                    <p style="margin-top: 10px; color: #666;">团主: ${group.leaderName}</p>
                </div>
            </div>
            <div class="group-detail-stats">
                <div class="stat-item">
                    <div class="stat-label">已参团</div>
                    <div class="stat-value">${group.currentPeople}人</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">成团人数</div>
                    <div class="stat-value">${group.minPeople}人</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">拼团价</div>
                    <div class="stat-value">¥${product ? Utils.formatPrice(product.groupPrice) : '0.00'}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">剩余名额</div>
                    <div class="stat-value">${group.maxPeople - group.currentPeople}人</div>
                </div>
            </div>
            ${group.status === 'pending' ? `
            <div class="group-countdown">
                <h4>拼团倒计时</h4>
                <div class="countdown-text" id="group-detail-countdown" data-end-time="${group.endTime}">
                    ${Utils.formatCountdown(group.endTime)}
                </div>
            </div>
            ` : ''}
            <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #f0f0f0;">
                <h4 style="margin-bottom: 15px;">团员列表 (${group.members.length})</h4>
                <div class="members-list">
                    ${group.members.map(member => `
                        <div class="member-item">
                            <div class="member-avatar">${member.name.charAt(0)}</div>
                            <div class="member-info">
                                <div>
                                    <span class="member-name">${member.name}</span>
                                    ${member.isLeader ? '<span class="member-role">团长</span>' : ''}
                                </div>
                                <div class="member-time">${Utils.formatTime(member.joinedAt)}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        document.getElementById('group-detail').innerHTML = detailHTML;
        UI.closeAllModals();
        document.getElementById('group-modal').classList.add('show');
    },
    
    showJoinGroupOptions: async () => {
        if (!UI.selectedProduct) {
            return;
        }
        
        const groupsResult = await MockAPI.groups.getByProduct(UI.selectedProduct.id);
        const activeGroups = groupsResult.data || [];
        
        if (activeGroups.length === 0) {
            UI.showToast('暂无正在进行的拼团，您可以自己开团', 'warning');
            return;
        }
        
        let optionsHTML = '<p style="margin-bottom: 15px; color: #666;">请选择要加入的拼团：</p>';
        
        activeGroups.forEach((group, index) => {
            optionsHTML += `
                <div class="active-group-item" style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #f8f8f8; border-radius: 4px; margin-bottom: 10px; cursor: pointer;" data-group-id="${group.id}">
                    <div>
                        <span style="font-weight: 500;">${index + 1}. ${group.leaderName}的拼团</span>
                        <div style="color: #666; font-size: 0.85rem; margin-top: 5px;">
                            已有 ${group.currentPeople}/${group.maxPeople} 人参团
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <span class="countdown-text" style="color: #f57c00; font-size: 0.85rem;">
                            剩余 ${Utils.formatCountdown(group.endTime)}
                        </span>
                        <button class="btn btn-primary join-selected-group-btn" style="padding: 6px 14px; font-size: 0.85rem;">
                            参团
                        </button>
                    </div>
                </div>
            `;
        });
        
        const productDetail = document.getElementById('product-detail');
        const optionsDiv = document.createElement('div');
        optionsDiv.id = 'join-group-options';
        optionsDiv.style.marginTop = '20px';
        optionsDiv.style.paddingTop = '20px';
        optionsDiv.style.borderTop = '1px solid #f0f0f0';
        optionsDiv.innerHTML = optionsHTML;
        
        const existingOptions = document.getElementById('join-group-options');
        if (existingOptions) {
            existingOptions.remove();
        }
        
        productDetail.appendChild(optionsDiv);
        
        document.querySelectorAll('.join-selected-group-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const groupItem = btn.closest('.active-group-item');
                const groupId = groupItem.dataset.groupId;
                await UI.handleJoinGroup(groupId);
            });
        });
    },
    
    handleOpenGroup: async () => {
        if (!UI.checkLogin()) {
            return;
        }
        
        if (!UI.selectedProduct) {
            return;
        }
        
        UI.showToast('正在开团...', '');
        
        const result = await GroupBuyService.openGroup(UI.selectedProduct.id);
        
        if (result.success) {
            UI.showToast('开团成功！', 'success');
            UI.closeAllModals();
            UI.renderProducts();
        } else {
            UI.showToast(result.message, 'error');
        }
    },
    
    handleJoinGroup: async (groupId) => {
        if (!UI.checkLogin()) {
            return;
        }
        
        if (!UI.selectedProduct) {
            return;
        }
        
        UI.showToast('正在参团...', '');
        
        const result = await GroupBuyService.joinGroup(groupId, UI.selectedProduct.id);
        
        if (result.success) {
            UI.showToast('参团成功！', 'success');
            UI.closeAllModals();
            UI.renderProducts();
        } else {
            UI.showToast(result.message, 'error');
        }
    },
    
    filterOrders: (status) => {
        UI.currentOrderStatus = status;
        
        document.querySelectorAll('.order-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.status === status) {
                tab.classList.add('active');
            }
        });
        
        UI.renderOrders();
    },
    
    renderOrders: async () => {
        const result = await MockAPI.orders.getByUser(
            GroupBuyService.currentUser.id,
            UI.currentOrderStatus
        );
        
        const ordersList = document.getElementById('orders-list');
        
        if (!result.success || result.data.length === 0) {
            ordersList.innerHTML = '<div class="empty-state"><p>暂无订单</p></div>';
            return;
        }
        
        const statusText = {
            'pending': '进行中',
            'success': '已成团',
            'failed': '拼团失败'
        };
        
        const statusClass = {
            'pending': 'pending',
            'success': 'success',
            'failed': 'failed'
        };
        
        ordersList.innerHTML = result.data.map(order => {
            const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
            const product = products.find(p => p.id === order.productId);
            const groups = LocalCache.get(LocalCache.KEYS.GROUPS) || [];
            const group = groups.find(g => g.id === order.groupId);
            
            let actionsHTML = '';
            
            if (order.status === 'pending') {
                actionsHTML = `
                    <button class="btn btn-secondary view-group-btn" data-group-id="${order.groupId}">查看拼团</button>
                `;
            } else if (order.status === 'success' && !order.isPickedUp) {
                actionsHTML = `
                    <button class="btn btn-primary view-group-btn" data-group-id="${order.groupId}">查看拼团</button>
                `;
            } else if (order.status === 'success' && order.isPickedUp) {
                actionsHTML = `
                    <button class="btn btn-secondary view-group-btn" data-group-id="${order.groupId}">查看拼团</button>
                `;
            }
            
            return `
                <div class="order-card" data-order-id="${order.id}">
                    <div class="order-header">
                        <span class="order-no">订单号: ${order.orderNo}</span>
                        <span class="order-status ${statusClass[order.status]}">${statusText[order.status]}</span>
                    </div>
                    <div class="order-content">
                        <div class="order-product-image">
                            ${product && product.image ? `<img src="${product.image}" alt="${product.name}">` : '暂无图片'}
                        </div>
                        <div class="order-info">
                            <h4 class="order-product-name">${order.productName || '商品已下架'}</h4>
                            <div class="order-detail-row">单价: ¥${Utils.formatPrice(order.unitPrice)}</div>
                            <div class="order-detail-row">数量: ${order.quantity}</div>
                            <div class="order-detail-row">实付: ¥${Utils.formatPrice(order.totalPrice)}</div>
                            <div class="order-detail-row">下单时间: ${Utils.formatTime(order.createdAt)}</div>
                            
                            ${order.status === 'pending' && group ? `
                            <div class="order-countdown">
                                <span class="countdown-text" data-end-time="${group.endTime}">
                                    拼团倒计时: ${Utils.formatCountdown(group.endTime)}
                                </span>
                            </div>
                            ` : ''}
                            
                            ${order.status === 'success' && order.pickupCode ? `
                            <div class="pickup-code-section">
                                <h4>提货码</h4>
                                <div class="pickup-code">${order.pickupCode}</div>
                                <div class="pickup-status">
                                    ${order.isPickedUp ? '已提货 (' + Utils.formatTime(order.pickedUpAt) + ')' : '待提货'}
                                </div>
                            </div>
                            ` : ''}
                            
                            ${order.status === 'failed' ? `
                            <div style="margin-top: 10px; padding: 8px; background: #ffebee; border-radius: 4px; color: #d32f2f; font-size: 0.85rem;">
                                拼团失败，库存已自动回滚
                            </div>
                            ` : ''}
                        </div>
                    </div>
                    ${actionsHTML ? `<div class="order-actions">${actionsHTML}</div>` : ''}
                </div>
            `;
        }).join('');
        
        document.querySelectorAll('.view-group-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const groupId = btn.dataset.groupId;
                UI.showGroupDetail(groupId);
            });
        });
        
        UI.startOrderCountdowns();
    },
    
    startOrderCountdowns: () => {
        GroupBuyService.countdownIntervals.forEach(clearInterval);
        GroupBuyService.countdownIntervals = [];
        
        const countdownElements = document.querySelectorAll('[data-end-time]');
        
        countdownElements.forEach(el => {
            const endTime = parseInt(el.dataset.endTime);
            
            if (endTime && endTime > Date.now()) {
                const updateCountdown = () => {
                    const remaining = Utils.formatCountdown(endTime);
                    if (el.classList.contains('countdown-text')) {
                        el.textContent = el.textContent.includes('倒计时') 
                            ? `拼团倒计时: ${remaining}`
                            : `剩余 ${remaining}`;
                    } else {
                        el.textContent = remaining;
                    }
                    
                    if (remaining === '已结束') {
                        clearInterval(interval);
                    }
                };
                
                updateCountdown();
                const interval = setInterval(updateCountdown, 1000);
                GroupBuyService.countdownIntervals.push(interval);
            }
        });
    },
    
    switchLeaderTab: (tabName) => {
        document.querySelectorAll('.leader-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.leaderTab === tabName) {
                tab.classList.add('active');
            }
        });
        
        document.querySelectorAll('.leader-content').forEach(content => {
            content.classList.remove('active');
        });
        
        const tabMap = {
            'create': 'create-group-tab',
            'manage': 'manage-orders-tab',
            'verify': 'verify-tab'
        };
        
        document.getElementById(tabMap[tabName]).classList.add('active');
        
        if (tabName === 'manage') {
            UI.renderLeaderOrders();
        }
    },
    
    renderLeaderOrders: async () => {
        const result = await MockAPI.groups.getByLeader(GroupBuyService.currentUser.id);
        const ordersList = document.getElementById('leader-orders-list');
        
        if (!result.success || result.data.length === 0) {
            ordersList.innerHTML = '<div class="empty-state"><p>暂无发起的拼团</p></div>';
            return;
        }
        
        const statusText = {
            'pending': '进行中',
            'success': '已成团',
            'failed': '拼团失败'
        };
        
        const statusClass = {
            'pending': 'pending',
            'success': 'success',
            'failed': 'failed'
        };
        
        ordersList.innerHTML = result.data.map(group => {
            const products = LocalCache.get(LocalCache.KEYS.PRODUCTS) || [];
            const product = products.find(p => p.id === group.productId);
            
            return `
                <div class="order-card" data-group-id="${group.id}">
                    <div class="order-header">
                        <span class="order-no">拼团ID: ${group.id.substring(0, 12)}...</span>
                        <span class="order-status ${statusClass[group.status]}">${statusText[group.status]}</span>
                    </div>
                    <div class="order-content">
                        <div class="order-product-image">
                            ${product && product.image ? `<img src="${product.image}" alt="${product.name}">` : '暂无图片'}
                        </div>
                        <div class="order-info">
                            <h4 class="order-product-name">${product ? product.name : '商品已下架'}</h4>
                            <div class="order-detail-row">成团人数: ${group.minPeople}人</div>
                            <div class="order-detail-row">当前人数: ${group.currentPeople}/${group.maxPeople}人</div>
                            <div class="order-detail-row">创建时间: ${Utils.formatTime(group.createdAt)}</div>
                            ${group.status === 'pending' ? `
                            <div class="order-detail-row" style="color: #f57c00;">
                                结束时间: ${Utils.formatTime(group.endTime)}
                            </div>
                            ` : group.endedAt ? `
                            <div class="order-detail-row">结束时间: ${Utils.formatTime(group.endedAt)}</div>
                            ` : ''}
                        </div>
                    </div>
                    <div class="order-actions">
                        <button class="btn btn-secondary view-members-btn" data-group-id="${group.id}">
                            查看团员
                        </button>
                        <button class="btn btn-primary view-group-detail-btn" data-group-id="${group.id}">
                            查看详情
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        
        document.querySelectorAll('.view-members-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const groupId = btn.dataset.groupId;
                await UI.showMembersList(groupId);
            });
        });
        
        document.querySelectorAll('.view-group-detail-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const groupId = btn.dataset.groupId;
                UI.showGroupDetail(groupId);
            });
        });
    },
    
    showMembersList: async (groupId) => {
        const groupResult = await MockAPI.groups.getById(groupId);
        
        if (!groupResult.success) {
            UI.showToast(groupResult.message, 'error');
            return;
        }
        
        const group = groupResult.data;
        
        if (group.leaderId !== GroupBuyService.getCurrentUser().id) {
            UI.showToast('您无权查看该拼团的团员列表', 'error');
            return;
        }
        
        const ordersResult = await MockAPI.orders.getByGroup(groupId);
        const orders = ordersResult.data || [];
        
        const membersListHTML = group.members.map(member => {
            const memberOrder = orders.find(o => o.userId === member.id);
            
            let pickupStatusHTML = '';
            if (memberOrder && memberOrder.pickupCode) {
                if (memberOrder.isPickedUp) {
                    pickupStatusHTML = `
                        <div class="member-time" style="color: #388e3c;">
                            提货状态: 已提货 (${Utils.formatTime(memberOrder.pickedUpAt)})
                        </div>
                    `;
                } else {
                    pickupStatusHTML = `
                        <div class="member-time" style="color: #f57c00;">
                            提货状态: 待提货
                        </div>
                    `;
                }
            }
            
            return `
                <div class="member-item">
                    <div class="member-avatar">${member.name.charAt(0)}</div>
                    <div class="member-info">
                        <div>
                            <span class="member-name">${member.name}</span>
                            ${member.isLeader ? '<span class="member-role">团长</span>' : ''}
                        </div>
                        <div class="member-time">参团时间: ${Utils.formatTime(member.joinedAt)}</div>
                        ${pickupStatusHTML}
                    </div>
                </div>
            `;
        }).join('');
        
        document.getElementById('members-list').innerHTML = membersListHTML;
        document.getElementById('members-modal').classList.add('show');
    },
    
    createNewGroup: async () => {
        if (!UI.checkLeader()) {
            return;
        }
        
        const formData = {
            name: document.getElementById('product-name').value.trim(),
            category: document.getElementById('product-category').value,
            originalPrice: parseFloat(document.getElementById('product-price').value),
            groupPrice: parseFloat(document.getElementById('group-price').value),
            stock: parseInt(document.getElementById('stock').value),
            minPeople: parseInt(document.getElementById('min-people').value),
            maxPeople: parseInt(document.getElementById('max-people').value),
            duration: parseInt(document.getElementById('duration').value),
            image: document.getElementById('product-image').value.trim(),
            description: document.getElementById('product-desc').value.trim()
        };
        
        if (!formData.name) {
            UI.showToast('请输入商品名称', 'error');
            return;
        }
        
        if (formData.minPeople < 2) {
            UI.showToast('成团人数至少2人', 'error');
            return;
        }
        
        if (formData.maxPeople < formData.minPeople) {
            UI.showToast('最大人数不能小于成团人数', 'error');
            return;
        }
        
        if (formData.groupPrice > formData.originalPrice) {
            UI.showToast('拼团价不能高于原价', 'error');
            return;
        }
        
        UI.showToast('正在创建...', '');
        
        const productResult = await MockAPI.products.create(formData);
        
        if (productResult.success) {
            UI.showToast('商品创建成功！', 'success');
            
            document.getElementById('create-group-form').reset();
            
            UI.renderProducts();
        } else {
            UI.showToast(productResult.message, 'error');
        }
    },
    
    verifyPickupCode: async () => {
        if (!UI.checkLeader()) {
            return;
        }
        
        const pickupCode = document.getElementById('pickup-code-input').value.trim().toUpperCase();
        
        if (!pickupCode) {
            UI.showToast('请输入提货码', 'error');
            return;
        }
        
        UI.showToast('正在核销...', '');
        
        const result = await MockAPI.orders.verifyPickupCode(pickupCode);
        
        const verifyResult = document.getElementById('verify-result');
        verifyResult.classList.remove('show', 'success', 'error');
        
        if (result.success) {
            verifyResult.innerHTML = `
                <h4 style="margin-bottom: 10px;">核销成功！</h4>
                <p><strong>商品：</strong>${result.data.product ? result.data.product.name : '未知商品'}</p>
                <p><strong>用户：</strong>${result.data.order.userName}</p>
                <p><strong>核销时间：</strong>${Utils.formatTime(result.data.order.pickedUpAt)}</p>
            `;
            verifyResult.classList.add('show', 'success');
            UI.showToast('核销成功！', 'success');
            document.getElementById('pickup-code-input').value = '';
        } else {
            verifyResult.innerHTML = `<p>${result.message}</p>`;
            verifyResult.classList.add('show', 'error');
            UI.showToast(result.message, 'error');
        }
    },
    
    switchRole: () => {
        if (!UI.checkLogin()) {
            return;
        }
        
        const currentUser = GroupBuyService.getCurrentUser();
        
        if (currentUser.role === 'user') {
            UI.showToast('您是普通用户，无法切换到团长角色，请注册团长账号', 'warning');
            return;
        }
        
        const currentDisplayRole = LocalCache.get(LocalCache.KEYS.CURRENT_ROLE) || currentUser.role;
        const newRole = currentDisplayRole === 'user' ? 'leader' : 'user';
        
        LocalCache.set(LocalCache.KEYS.CURRENT_ROLE, newRole);
        GroupBuyService.currentUser = {
            ...GroupBuyService.currentUser,
            role: newRole
        };
        
        UI.updateAuthUI();
        UI.switchNavTab('home');
        UI.showToast(`已切换为${newRole === 'leader' ? '团长' : '用户'}角色`, 'success');
    },
    
    updateRoleDisplay: () => {
        const role = GroupBuyService.getCurrentRole();
        document.getElementById('current-role').textContent = `（${role === 'leader' ? '团长' : '用户'}）`;
    },
    
    closeAllModals: () => {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('show');
        });
    },
    
    showToast: (message, type = '') => {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.remove('show', 'success', 'error', 'warning');
        
        if (type) {
            toast.classList.add(type);
        }
        
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    UI.init();
});
