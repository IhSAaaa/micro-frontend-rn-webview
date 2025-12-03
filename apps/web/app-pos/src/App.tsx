/**
 * POS App - Point of Sale
 * Sample micro-frontend app with bridge integration
 */

import React, { useState, useCallback } from 'react';
import { useStateSync, useAuth, useNavigation, useDevice } from '@micro-frontend/bridge-sdk';
import type { AppState } from '@micro-frontend/bridge-sdk';

// Inline styles
const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#111827',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: '#ffffff',
  },
  header: {
    backgroundColor: '#1f2937',
    padding: '12px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #374151',
  },
  headerTitle: {
    fontSize: '18px',
    fontWeight: 700,
    margin: 0,
    color: '#f59e0b',
  },
  mainLayout: {
    display: 'flex',
    height: 'calc(100vh - 56px)',
  },
  productsSection: {
    flex: 1,
    padding: '16px',
    overflow: 'auto',
  },
  cartSection: {
    width: '350px',
    backgroundColor: '#1f2937',
    borderLeft: '1px solid #374151',
    display: 'flex',
    flexDirection: 'column' as const,
  },
  categoryTabs: {
    display: 'flex',
    gap: '8px',
    marginBottom: '16px',
    flexWrap: 'wrap' as const,
  },
  categoryTab: {
    padding: '8px 16px',
    fontSize: '13px',
    fontWeight: 500,
    backgroundColor: '#374151',
    color: '#9ca3af',
    border: 'none',
    borderRadius: '20px',
    cursor: 'pointer',
  },
  categoryTabActive: {
    backgroundColor: '#f59e0b',
    color: '#111827',
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: '12px',
  },
  productCard: {
    backgroundColor: '#1f2937',
    borderRadius: '12px',
    padding: '12px',
    textAlign: 'center' as const,
    cursor: 'pointer',
    border: '1px solid #374151',
    transition: 'all 0.2s',
  },
  productImage: {
    width: '60px',
    height: '60px',
    borderRadius: '8px',
    backgroundColor: '#374151',
    margin: '0 auto 8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
  },
  productName: {
    fontSize: '13px',
    fontWeight: 500,
    color: '#ffffff',
    marginBottom: '4px',
  },
  productPrice: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#f59e0b',
  },
  cartHeader: {
    padding: '16px',
    borderBottom: '1px solid #374151',
  },
  cartTitle: {
    fontSize: '16px',
    fontWeight: 600,
  },
  cartItems: {
    flex: 1,
    overflow: 'auto',
    padding: '12px',
  },
  cartItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    backgroundColor: '#374151',
    borderRadius: '8px',
    marginBottom: '8px',
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemName: {
    fontSize: '14px',
    fontWeight: 500,
  },
  cartItemPrice: {
    fontSize: '13px',
    color: '#9ca3af',
  },
  quantityControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  quantityBtn: {
    width: '28px',
    height: '28px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#4b5563',
    color: '#ffffff',
    fontSize: '16px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartFooter: {
    padding: '16px',
    borderTop: '1px solid #374151',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '12px',
    fontSize: '14px',
  },
  grandTotal: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '20px',
    fontWeight: 700,
    marginBottom: '16px',
  },
  checkoutBtn: {
    width: '100%',
    padding: '14px',
    fontSize: '16px',
    fontWeight: 700,
    backgroundColor: '#f59e0b',
    color: '#111827',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  emptyCart: {
    padding: '40px 20px',
    textAlign: 'center' as const,
    color: '#6b7280',
  },
  searchInput: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    backgroundColor: '#374151',
    border: '1px solid #4b5563',
    borderRadius: '8px',
    color: '#ffffff',
    marginBottom: '16px',
    outline: 'none',
  },
  stateInfo: {
    fontSize: '11px',
    color: '#6b7280',
    marginTop: '8px',
    textAlign: 'center' as const,
  },
  draftBadge: {
    padding: '4px 8px',
    fontSize: '11px',
    backgroundColor: '#f59e0b',
    color: '#111827',
    borderRadius: '4px',
    marginLeft: '8px',
  },
};

// Product data
interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  emoji: string;
}

interface CartItem extends Product {
  quantity: number;
}

const products: Product[] = [
  { id: '1', name: 'Espresso', price: 25000, category: 'coffee', emoji: '☕' },
  { id: '2', name: 'Cappuccino', price: 35000, category: 'coffee', emoji: '☕' },
  { id: '3', name: 'Latte', price: 38000, category: 'coffee', emoji: '☕' },
  { id: '4', name: 'Americano', price: 28000, category: 'coffee', emoji: '☕' },
  { id: '5', name: 'Mocha', price: 42000, category: 'coffee', emoji: '☕' },
  { id: '6', name: 'Green Tea', price: 25000, category: 'tea', emoji: '🍵' },
  { id: '7', name: 'Earl Grey', price: 28000, category: 'tea', emoji: '🍵' },
  { id: '8', name: 'Matcha Latte', price: 40000, category: 'tea', emoji: '🍵' },
  { id: '9', name: 'Croissant', price: 22000, category: 'food', emoji: '🥐' },
  { id: '10', name: 'Sandwich', price: 35000, category: 'food', emoji: '🥪' },
  { id: '11', name: 'Cheesecake', price: 45000, category: 'food', emoji: '🍰' },
  { id: '12', name: 'Brownie', price: 28000, category: 'food', emoji: '🍫' },
  { id: '13', name: 'Orange Juice', price: 25000, category: 'drinks', emoji: '🍊' },
  { id: '14', name: 'Smoothie', price: 38000, category: 'drinks', emoji: '🥤' },
  { id: '15', name: 'Mineral Water', price: 12000, category: 'drinks', emoji: '💧' },
];

const categories = ['all', 'coffee', 'tea', 'food', 'drinks'];

const APP_ID = 'app-pos';

const App: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [stateRestored, setStateRestored] = useState(false);

  const { user } = useAuth();
  const { navigateToApp } = useNavigation();
  const { showToast } = useDevice();

  // State sync
  const handleStateRestored = useCallback((state: AppState | null) => {
    if (state) {
      if (state.formDrafts?.cart) {
        setCart(state.formDrafts.cart as CartItem[]);
      }
      if (state.filters?.category) {
        setSelectedCategory(state.filters.category as string);
      }
      if (state.filters?.searchQuery) {
        setSearchQuery(state.filters.searchQuery as string);
      }
      setStateRestored(true);
    }
  }, []);

  useStateSync({
    appId: APP_ID,
    formDrafts: { cart },
    filters: { category: selectedCategory, searchQuery },
    uiState: {},
    onStateRestored: handleStateRestored,
  });

  // Filter products
  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Cart functions
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0);
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + tax;

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    console.log('Processing checkout:', { cart, subtotal, tax, total });
    await showToast('Order completed successfully!');
    clearCart();
  };

  const formatPrice = (price: number) => {
    return `Rp ${price.toLocaleString('id-ID')}`;
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>Point of Sale</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '13px', color: '#9ca3af' }}>
            {user?.name || 'Cashier'}
          </span>
          <button
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              backgroundColor: '#374151',
              border: 'none',
              borderRadius: '6px',
              color: '#9ca3af',
              cursor: 'pointer',
            }}
            onClick={() => navigateToApp({ appId: 'app-crm' })}
          >
            → CRM
          </button>
        </div>
      </header>

      <div style={styles.mainLayout}>
        {/* Products Section */}
        <section style={styles.productsSection}>
          {stateRestored && cart.length > 0 && (
            <div style={{ 
              padding: '8px 16px', 
              backgroundColor: 'rgba(245, 158, 11, 0.1)', 
              borderRadius: '8px', 
              marginBottom: '16px',
              fontSize: '13px',
              color: '#f59e0b',
            }}>
              ✓ Cart restored from previous session ({cart.length} items)
            </div>
          )}

          {/* Search */}
          <input
            type="text"
            placeholder="Search products..."
            style={styles.searchInput}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          {/* Category Tabs */}
          <div style={styles.categoryTabs}>
            {categories.map((category) => (
              <button
                key={category}
                style={{
                  ...styles.categoryTab,
                  ...(selectedCategory === category ? styles.categoryTabActive : {}),
                }}
                onClick={() => setSelectedCategory(category)}
              >
                {category === 'all' && '🏷️ All'}
                {category === 'coffee' && '☕ Coffee'}
                {category === 'tea' && '🍵 Tea'}
                {category === 'food' && '🍽️ Food'}
                {category === 'drinks' && '🥤 Drinks'}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          <div style={styles.productsGrid}>
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                style={styles.productCard}
                onClick={() => addToCart(product)}
              >
                <div style={styles.productImage}>{product.emoji}</div>
                <div style={styles.productName}>{product.name}</div>
                <div style={styles.productPrice}>{formatPrice(product.price)}</div>
              </div>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
              No products found
            </div>
          )}
        </section>

        {/* Cart Section */}
        <aside style={styles.cartSection}>
          <div style={styles.cartHeader}>
            <span style={styles.cartTitle}>
              🛒 Current Order
              {cart.length > 0 && (
                <span style={styles.draftBadge}>Draft</span>
              )}
            </span>
          </div>

          {cart.length === 0 ? (
            <div style={styles.emptyCart}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>🛒</div>
              <p>Cart is empty</p>
              <p style={{ fontSize: '12px', marginTop: '4px' }}>Add items to start an order</p>
            </div>
          ) : (
            <>
              <div style={styles.cartItems}>
                {cart.map((item) => (
                  <div key={item.id} style={styles.cartItem}>
                    <div style={{ fontSize: '24px' }}>{item.emoji}</div>
                    <div style={styles.cartItemInfo}>
                      <div style={styles.cartItemName}>{item.name}</div>
                      <div style={styles.cartItemPrice}>{formatPrice(item.price)}</div>
                    </div>
                    <div style={styles.quantityControls}>
                      <button
                        style={styles.quantityBtn}
                        onClick={() => updateQuantity(item.id, -1)}
                      >
                        −
                      </button>
                      <span style={{ width: '24px', textAlign: 'center' }}>{item.quantity}</span>
                      <button
                        style={styles.quantityBtn}
                        onClick={() => updateQuantity(item.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div style={styles.cartFooter}>
                <div style={styles.totalRow}>
                  <span style={{ color: '#9ca3af' }}>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div style={styles.totalRow}>
                  <span style={{ color: '#9ca3af' }}>Tax (10%)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                <div style={styles.grandTotal}>
                  <span>Total</span>
                  <span style={{ color: '#f59e0b' }}>{formatPrice(total)}</span>
                </div>
                <button style={styles.checkoutBtn} onClick={handleCheckout}>
                  Checkout
                </button>
                <button
                  style={{
                    ...styles.checkoutBtn,
                    backgroundColor: '#374151',
                    color: '#9ca3af',
                    marginTop: '8px',
                  }}
                  onClick={clearCart}
                >
                  Clear Cart
                </button>
                <div style={styles.stateInfo}>
                  Cart is automatically saved
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};

export default App;
