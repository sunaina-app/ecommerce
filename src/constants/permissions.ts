
export const PERMISSIONS = {
    PRODUCT: {
        CREATE: 'product.create',
        UPDATE: 'product.update',
        DELETE: 'product.delete',
        DELETE_ALL: 'product.deleteAll',
        FIND: 'product.find',
        FIND_PARTICULAR: 'product.findParticular',
        GENERATE_VARIANT: 'product.generateProductVariants'
    },

    CART: {
        ADD: 'cart.add',
        DELETE: 'cart.delete',
        FIND: 'cart.fetch'
    },

    USER: {
        CREATE: 'user.create',
        UPDATE: 'user.update',
        DELETE: 'user.delete',
        FIND: 'user.fetch',
        FIND_PARTICULAR: 'user.findParticular',
    },

    ROLE: {
        CREATE: 'role.create',
        UPDATE: 'role.update',
        DELETE: 'role.delete',
        DELETE_ALL: 'role.deleteAll',
    },

    ORDER: {
        PLACE: 'order.place',
    },

    CATEGORY: {
        CREATE: 'category.create',
        UPDATE: 'category.update',
        DELETE: 'category.delete',
        FIND: 'category.find',
    },
} as const;
