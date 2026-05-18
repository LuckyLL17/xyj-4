const { Utils, LocalCache, MockAPI, GroupBuyService } = require("../script.js");

describe("Utils", () => {
    describe("generateId", () => {
        it("should return a string starting with id_", () => {
            const id = Utils.generateId();
            expect(id).toMatch(/^id_\d+_[a-z0-9]+$/);
        });

        it("should generate unique ids", () => {
            const id1 = Utils.generateId();
            const id2 = Utils.generateId();
            expect(id1).not.toBe(id2);
        });
    });

    describe("generatePickupCode", () => {
        it("should return a 6-character uppercase string", () => {
            const code = Utils.generatePickupCode();
            expect(code).toMatch(/^[A-Z0-9]{6}$/);
        });
    });

    describe("formatPrice", () => {
        it("should format price to 2 decimal places", () => {
            expect(Utils.formatPrice(9.9)).toBe("9.90");
        });

        it("should handle string input", () => {
            expect(Utils.formatPrice("35")).toBe("35.00");
        });

        it("should handle zero", () => {
            expect(Utils.formatPrice(0)).toBe("0.00");
        });
    });

    describe("formatTime", () => {
        it("should format timestamp to YYYY-MM-DD HH:mm", () => {
            const ts = new Date(2025, 0, 15, 10, 30).getTime();
            const result = Utils.formatTime(ts);
            expect(result).toBe("2025-01-15 10:30");
        });

        it("should pad single-digit months and days", () => {
            const ts = new Date(2025, 2, 5, 8, 5).getTime();
            const result = Utils.formatTime(ts);
            expect(result).toBe("2025-03-05 08:05");
        });
    });

    describe("formatCountdown", () => {
        it("should return '已结束' when time is up", () => {
            const result = Utils.formatCountdown(Date.now() - 1000);
            expect(result).toBe("已结束");
        });

        it("should return '已结束' when remaining is exactly 0", () => {
            const result = Utils.formatCountdown(Date.now());
            expect(result).toBe("已结束");
        });

        it("should include hours when remaining time > 1 hour", () => {
            const endTime = Date.now() + 2 * 60 * 60 * 1000 + 30 * 60 * 1000;
            const result = Utils.formatCountdown(endTime);
            expect(result).toContain("小时");
        });
    });

    describe("delay", () => {
        it("should resolve after specified ms", async () => {
            const start = Date.now();
            await Utils.delay(50);
            const elapsed = Date.now() - start;
            expect(elapsed).toBeGreaterThanOrEqual(40);
        });
    });
});

describe("LocalCache", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    describe("set and get", () => {
        it("should store and retrieve data", () => {
            LocalCache.set("test_key", { name: "test" });
            const result = LocalCache.get("test_key");
            expect(result).toEqual({ name: "test" });
        });

        it("should return null for non-existent key", () => {
            const result = LocalCache.get("non_existent");
            expect(result).toBeNull();
        });
    });

    describe("remove", () => {
        it("should remove stored data", () => {
            LocalCache.set("test_key", { name: "test" });
            LocalCache.remove("test_key");
            expect(LocalCache.get("test_key")).toBeNull();
        });
    });

    describe("clear", () => {
        it("should clear all app data", () => {
            LocalCache.set(LocalCache.KEYS.PRODUCTS, [{ id: "1" }]);
            LocalCache.set(LocalCache.KEYS.USERS, [{ id: "u1" }]);
            LocalCache.clear();
            expect(LocalCache.get(LocalCache.KEYS.PRODUCTS)).toBeNull();
            expect(LocalCache.get(LocalCache.KEYS.USERS)).toBeNull();
        });
    });
});

describe("MockAPI - users", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    describe("register", () => {
        it("should register a new user", async () => {
            const result = await MockAPI.users.register("testuser", "123456", "user");
            expect(result.success).toBe(true);
            expect(result.data.username).toBe("testuser");
            expect(result.data).not.toHaveProperty("password");
        });

        it("should reject duplicate username", async () => {
            await MockAPI.users.register("testuser", "123456", "user");
            const result = await MockAPI.users.register("testuser", "654321", "user");
            expect(result.success).toBe(false);
        });

        it("should reject short username", async () => {
            const result = await MockAPI.users.register("a", "123456", "user");
            expect(result.success).toBe(false);
        });

        it("should reject short password", async () => {
            const result = await MockAPI.users.register("testuser", "123", "user");
            expect(result.success).toBe(false);
        });
    });

    describe("login", () => {
        it("should login with correct credentials", async () => {
            await MockAPI.users.register("testuser", "123456", "user");
            const result = await MockAPI.users.login("testuser", "123456");
            expect(result.success).toBe(true);
        });

        it("should reject wrong password", async () => {
            await MockAPI.users.register("testuser", "123456", "user");
            const result = await MockAPI.users.login("testuser", "wrong");
            expect(result.success).toBe(false);
        });
    });
});

describe("MockAPI - products", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    describe("create and getAll", () => {
        it("should create a product and retrieve it", async () => {
            const productData = {
                name: "测试商品",
                category: "fruit",
                originalPrice: "10",
                groupPrice: "8",
                stock: "50",
                minPeople: "3",
                maxPeople: "10",
                duration: "24",
                image: "",
                description: "测试描述",
                isActive: true,
            };
            const createResult = await MockAPI.products.create(productData);
            expect(createResult.success).toBe(true);
            expect(createResult.data.name).toBe("测试商品");
            expect(createResult.data.stock).toBe(50);

            const allResult = await MockAPI.products.getAll();
            expect(allResult.success).toBe(true);
            expect(allResult.data.length).toBe(1);
        });
    });

    describe("getByCategory", () => {
        it("should filter products by category", async () => {
            await MockAPI.products.create({
                name: "苹果",
                category: "fruit",
                originalPrice: "10",
                groupPrice: "8",
                stock: "50",
                minPeople: "3",
                maxPeople: "10",
                duration: "24",
                image: "",
                description: "",
                isActive: true,
            });
            await MockAPI.products.create({
                name: "西兰花",
                category: "vegetable",
                originalPrice: "12",
                groupPrice: "9",
                stock: "30",
                minPeople: "2",
                maxPeople: "8",
                duration: "12",
                image: "",
                description: "",
                isActive: true,
            });

            const fruitResult = await MockAPI.products.getByCategory("fruit");
            expect(fruitResult.data.length).toBe(1);
            expect(fruitResult.data[0].category).toBe("fruit");

            const allResult = await MockAPI.products.getByCategory("all");
            expect(allResult.data.length).toBe(2);
        });
    });

    describe("search", () => {
        it("should search by name", async () => {
            await MockAPI.products.create({
                name: "新鲜红富士苹果",
                category: "fruit",
                originalPrice: "10",
                groupPrice: "8",
                stock: "50",
                minPeople: "3",
                maxPeople: "10",
                duration: "24",
                image: "",
                description: "脆甜多汁",
                isActive: true,
            });
            const result = await MockAPI.products.search("苹果");
            expect(result.success).toBe(true);
            expect(result.data.length).toBe(1);
        });
    });
});

describe("MockAPI - inventory", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    describe("lock and release", () => {
        it("should lock stock", async () => {
            await MockAPI.products.create({
                name: "测试",
                category: "fruit",
                originalPrice: "10",
                groupPrice: "8",
                stock: "50",
                minPeople: "3",
                maxPeople: "10",
                duration: "24",
                image: "",
                description: "",
                isActive: true,
            });
            const products = LocalCache.get(LocalCache.KEYS.PRODUCTS);
            const productId = products[0].id;

            const result = await MockAPI.inventory.lock(productId, 5);
            expect(result.success).toBe(true);
            expect(result.data.stock).toBe(45);
        });

        it("should reject lock when insufficient stock", async () => {
            await MockAPI.products.create({
                name: "测试",
                category: "fruit",
                originalPrice: "10",
                groupPrice: "8",
                stock: "5",
                minPeople: "3",
                maxPeople: "10",
                duration: "24",
                image: "",
                description: "",
                isActive: true,
            });
            const products = LocalCache.get(LocalCache.KEYS.PRODUCTS);
            const productId = products[0].id;

            const result = await MockAPI.inventory.lock(productId, 10);
            expect(result.success).toBe(false);
        });

        it("should release stock back", async () => {
            await MockAPI.products.create({
                name: "测试",
                category: "fruit",
                originalPrice: "10",
                groupPrice: "8",
                stock: "50",
                minPeople: "3",
                maxPeople: "10",
                duration: "24",
                image: "",
                description: "",
                isActive: true,
            });
            const products = LocalCache.get(LocalCache.KEYS.PRODUCTS);
            const productId = products[0].id;

            await MockAPI.inventory.lock(productId, 10);
            const result = await MockAPI.inventory.release(productId, 10);
            expect(result.success).toBe(true);
            expect(result.data.stock).toBe(50);
        });
    });
});

describe("GroupBuyService", () => {
    beforeEach(() => {
        localStorage.clear();
        GroupBuyService.currentUser = null;
        GroupBuyService.isLoggedIn = false;
    });

    describe("login and logout", () => {
        it("should login successfully", async () => {
            await MockAPI.users.register("testuser", "123456", "user");
            const result = await GroupBuyService.login("testuser", "123456");
            expect(result.success).toBe(true);
            expect(GroupBuyService.isLoggedIn).toBe(true);
        });

        it("should logout and clear state", async () => {
            await MockAPI.users.register("testuser", "123456", "user");
            await GroupBuyService.login("testuser", "123456");
            GroupBuyService.logout();
            expect(GroupBuyService.isLoggedIn).toBe(false);
            expect(GroupBuyService.currentUser).toBeNull();
        });
    });

    describe("role management", () => {
        it("should require login for role check", () => {
            expect(GroupBuyService.requireLogin()).toBe(false);
        });

        it("should check role correctly after login", async () => {
            await MockAPI.users.register("leader1", "123456", "leader");
            await GroupBuyService.login("leader1", "123456");
            expect(GroupBuyService.isLeader()).toBe(true);
            expect(GroupBuyService.requireRole("leader")).toBe(true);
        });

        it("should switch role", async () => {
            await MockAPI.users.register("user1", "123456", "user");
            await GroupBuyService.login("user1", "123456");
            const newRole = GroupBuyService.switchRole();
            expect(newRole).toBe("leader");
        });
    });
});
