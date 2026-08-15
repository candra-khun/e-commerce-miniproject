import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "@/lib/types";

export interface CartItem extends Product {
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleDrawer: () => void;
  setDrawerOpen: (isOpen: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,

      addItem: (product) => {
        const { items } = get();
        const existingItem = items.find((item) => item.id === product.id);

        if (existingItem) {
          // Update quantity if doesn't exceed stock
          if (existingItem.quantity < product.stok) {
            set({
              items: items.map((item) =>
                item.id === product.id
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
              isDrawerOpen: true, // Open drawer when item added
            });
          }
        } else {
          // Add new item
          set({
            items: [...items, { ...product, quantity: 1 }],
            isDrawerOpen: true,
          });
        }
      },

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== productId),
        })),

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id === productId) {
              // Ensure quantity is between 1 and max stock
              const validQuantity = Math.max(
                1,
                Math.min(quantity, item.stok)
              );
              return { ...item, quantity: validQuantity };
            }
            return item;
          }),
        })),

      clearCart: () => set({ items: [] }),

      toggleDrawer: () =>
        set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),

      setDrawerOpen: (isOpen) => set({ isDrawerOpen: isOpen }),
    }),
    {
      name: "mini-ecommerce-cart",
      // Jangan persist state UI (isDrawerOpen)
      partialize: (state) => ({ items: state.items }),
    }
  )
);
