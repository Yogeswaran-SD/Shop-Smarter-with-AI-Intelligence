import { create } from 'zustand';
import { authAPI, cartAPI } from './api';

export const useAuthStore = create((set, get) => ({
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: !!localStorage.getItem('token'),

    login: async (email, password) => {
        const res = await authAPI.login({ email, password });
        const { access_token, user } = res.data;
        localStorage.setItem('token', access_token);
        set({ token: access_token, user, isAuthenticated: true });
        return user;
    },

    register: async (data) => {
        const res = await authAPI.register(data);
        const { access_token, user } = res.data;
        localStorage.setItem('token', access_token);
        set({ token: access_token, user, isAuthenticated: true });
        return user;
    },

    logout: () => {
        localStorage.removeItem('token');
        set({ token: null, user: null, isAuthenticated: false });
    },

    fetchMe: async () => {
        try {
            const res = await authAPI.me();
            set({ user: res.data });
        } catch {
            get().logout();
        }
    },
}));


export const useCartStore = create((set, get) => ({
    cart: null,
    itemCount: 0,

    fetchCart: async () => {
        try {
            const res = await cartAPI.get();
            set({ cart: res.data, itemCount: res.data.total_items });
        } catch {
            set({ cart: null, itemCount: 0 });
        }
    },

    addItem: async (productId, quantity = 1) => {
        const res = await cartAPI.add(productId, quantity);
        set({ cart: res.data, itemCount: res.data.total_items });
    },

    removeItem: async (itemId) => {
        await cartAPI.remove(itemId);
        get().fetchCart();
    },

    updateItem: async (itemId, quantity) => {
        await cartAPI.update(itemId, quantity);
        get().fetchCart();
    },

    clearCart: async () => {
        await cartAPI.clear();
        set({ cart: null, itemCount: 0 });
    },
}));
