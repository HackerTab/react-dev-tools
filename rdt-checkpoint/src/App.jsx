import { useState } from "react";

const INITIAL_PRODUCTS = [
  { id: 1, name: "Mechanical Keyboard", price: 120, stock: 3 },
  { id: 2, name: "USB-C Hub", price: 45, stock: 5 },
  { id: 3, name: "Monitor Arm", price: 85, stock: 2 },
];

function ProductCard({ product, onAddToCart }) {
  // Bug 1: Local state copies stock once and never syncs if parent stock changes
  const [remaining, setRemaining] = useState(product.stock);

  const handleClick = () => {
    if (remaining > 0) {
      setRemaining(remaining - 1);
      // Bug 2: Wrong prop name passed/destructured (expects onAdd, receives onAddToCart)
      onAddToCart?.(product);
    }
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: 12, marginBottom: 8 }}>
      <h3>{product.name}</h3>
      <p>Price: ${product.price}</p>
      <p>In stock: {remaining}</p>
      <button onClick={handleClick} disabled={remaining === 0}>
        Add to cart
      </button>
    </div>
  );
}

function CartSummary({ items, discountPercent }) {
  // Bug 3: Mutates/miscomputes total using stale or missing discount handling
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = subtotal - subtotal * (discountPercent / 100);

  return (
    <aside style={{ border: "1px solid #333", padding: 12 }}>
      <h2>Cart Summary</h2>
      <p>Items: {items.reduce((sum, i) => sum + i.qty, 0)}</p>
      <p>Subtotal: ${subtotal.toFixed(2)}</p>
      <p>Total: ${total.toFixed(2)}</p>
    </aside>
  );
}

export default function App() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [cart, setCart] = useState([]);
  // Bug 4: Stored as string "10" and passed as prop without numeric normalization in UI controls
  const [discount, setDiscount] = useState("10");

  const handleAdd = (product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, stock: Math.max(0, p.stock - 1) } : p))
    );

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      // Bug 5: Missing `qty` property on first insertion -> NaN in CartSummary
      return [...prev, { id: product.id, name: product.name, price: product.price }];
    });
  };

  return (
    <main style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24, padding: 24 }}>
      <section>
        <h1>Storefront</h1>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onAdd={handleAdd} />
        ))}
      </section>
      <CartSummary items={cart} discountPercent={discount} />
      <div style={{ gridColumn: "1 / -1" }}>
        <label>
          Discount (%):{" "}
          <input
            type="number"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
          />
        </label>
        <button onClick={() => setProducts(INITIAL_PRODUCTS)}>Reset Stock</button>
      </div>
    </main>
  );
}