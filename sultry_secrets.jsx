import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ShoppingCart, Search, ShieldCheck, Plus } from "lucide-react";

// --------------------------------------------------
// Starter product seed data (BASE CURRENCY: USD)
// --------------------------------------------------
const starterProducts = [
  {
    id: 1,
    name: "Luxury Wand Massager",
    price: 79.99,
    category: "Premium",
    image: "https://images.unsplash.com/photo-1607083206968-13611e3d76db"
  },
  {
    id: 2,
    name: "Couples Vibrating Ring",
    price: 24.99,
    category: "Couples",
    image: "https://images.unsplash.com/photo-1585386959984-a41552231658"
  },
  {
    id: 3,
    name: "Mini Bullet Massager",
    price: 19.99,
    category: "Solo",
    image: "https://images.unsplash.com/photo-1616627561950-9f7463e63c2d"
  }
];

export default function AdultStorePro() {
  const [products, setProducts] = useState(starterProducts);
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [page, setPage] = useState("shop");
  const [ageVerified, setAgeVerified] = useState(false);

  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newImage, setNewImage] = useState("");

  // --------------------------------------------------
  // GLOBAL CURRENCY SYSTEM (Shopify-style)
  // --------------------------------------------------

  const [currency, setCurrency] = useState("USD");
  const [rate, setRate] = useState(1);

  const currencySymbols = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    NGN: "₦",
    CAD: "$",
    AUD: "$",
    JPY: "¥"
  };

  // Detect user currency from browser
  useEffect(() => {
    try {
      const locale = Intl.DateTimeFormat().resolvedOptions().locale;

      if (locale.includes("NG")) setCurrency("NGN");
      else if (locale.includes("GB")) setCurrency("GBP");
      else if (locale.includes("JP")) setCurrency("JPY");
      else if (locale.includes("AU")) setCurrency("AUD");
      else if (locale.includes("CA")) setCurrency("CAD");
      else if (locale.includes("EU")) setCurrency("EUR");
      else setCurrency("USD");
    } catch (err) {
      console.warn("Currency detection failed", err);
    }
  }, []);

  // Fetch exchange rate
  useEffect(() => {
    const fetchRate = async () => {
      if (currency === "USD") {
        setRate(1);
        return;
      }

      try {
        const res = await fetch(
          `https://api.exchangerate-api.com/v4/latest/USD`
        );

        const data = await res.json();

        if (data?.rates?.[currency]) {
          setRate(data.rates[currency]);
        }
      } catch (err) {
        console.warn("Exchange rate fetch failed", err);
      }
    };

    fetchRate();
  }, [currency]);

  const convertPrice = (usdPrice) => {
    return (usdPrice * rate).toFixed(2);
  };

  const formatPrice = (usdPrice) => {
    return `${currencySymbols[currency] || "$"}${convertPrice(usdPrice)}`;
  };

  // --------------------------------------------------
  // Age verification
  // --------------------------------------------------

  useEffect(() => {
    try {
      const verified = window?.localStorage?.getItem("age_verified");
      if (verified === "true") {
        setAgeVerified(true);
      }
    } catch (err) {
      console.warn("localStorage unavailable", err);
    }
  }, []);

  const verifyAge = () => {
    try {
      window?.localStorage?.setItem("age_verified", "true");
    } catch (err) {
      console.warn("localStorage write failed", err);
    }

    setAgeVerified(true);
  };

  // --------------------------------------------------
  // Product search
  // --------------------------------------------------

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  // --------------------------------------------------
  // Cart
  // --------------------------------------------------

  const addToCart = (product) => {
    setCart((prev) => [...prev, product]);
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const total = cart
    .reduce((sum, p) => sum + p.price * rate, 0)
    .toFixed(2);

  // --------------------------------------------------
  // Checkout
  // --------------------------------------------------

  const checkout = () => {
    if (!email || !address) {
      alert("Please enter email and shipping address.");
      return;
    }

    alert("Payment integration placeholder (Stripe / Paystack).");
  };

  // --------------------------------------------------
  // Admin
  // --------------------------------------------------

  const addProduct = () => {
    if (!newName || !newPrice) return;

    const newProduct = {
      id: Date.now(),
      name: newName,
      price: parseFloat(newPrice),
      category: "Custom",
      image:
        newImage ||
        "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519"
    };

    setProducts((prev) => [...prev, newProduct]);

    setNewName("");
    setNewPrice("");
    setNewImage("");
  };

  return (
    <div className="min-h-screen bg-pink-50">
      {/* AGE VERIFICATION */}
      <Dialog open={!ageVerified}>
        <DialogContent className="text-center space-y-4">
          <DialogTitle className="text-xl font-bold text-center">
            Adults Only (18+)
          </DialogTitle>

          <ShieldCheck className="mx-auto" />

          <p>This store sells adult products. You must be 18+ to enter.</p>

          <Button onClick={verifyAge}>I am 18 or older</Button>
        </DialogContent>
      </Dialog>

      {/* HEADER */}
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">PleasureShop</h1>

        <div className="flex items-center gap-4">
          <div className="flex items-center bg-gray-100 rounded-xl px-3">
            <Search className="w-4 h-4 mr-2" />
            <Input
              placeholder="Search products"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="border-none bg-transparent"
            />
          </div>

          {/* Currency Display */}
          <div className="text-sm font-semibold">
            Currency: {currency}
          </div>

          <Button variant="outline" onClick={() => setPage("shop")}>
            Shop
          </Button>

          <Button variant="outline" onClick={() => setPage("cart")}>
            <ShoppingCart className="w-4 h-4 mr-1" /> {cart.length}
          </Button>

          <Button variant="outline" onClick={() => setPage("admin")}>
            Admin
          </Button>
        </div>
      </header>

      {/* SHOP */}
      {page === "shop" && (
        <div className="p-6 grid md:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <Card key={product.id} className="overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="h-56 w-full object-cover"
              />

              <CardContent className="p-4">
                <h2 className="font-semibold">{product.name}</h2>
                <p className="text-gray-500 text-sm">{product.category}</p>

                <p className="font-bold text-lg mt-1">
                  {formatPrice(product.price)}
                </p>

                <Button
                  className="mt-3 w-full"
                  onClick={() => addToCart(product)}
                >
                  Add to Cart
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* CART */}
      {page === "cart" && (
        <div className="max-w-3xl mx-auto p-6">
          <h2 className="text-2xl font-bold mb-6">Shopping Cart</h2>

          {cart.length === 0 && <p>Your cart is empty.</p>}

          {cart.map((item, i) => (
            <div
              key={i}
              className="flex justify-between items-center bg-white p-4 rounded-xl mb-3"
            >
              <div>
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm">{formatPrice(item.price)}</p>
              </div>

              <Button variant="outline" onClick={() => removeFromCart(i)}>
                Remove
              </Button>
            </div>
          ))}

          {cart.length > 0 && (
            <div className="bg-white p-6 rounded-xl mt-6 space-y-3">
              <p className="font-bold">
                Total: {currencySymbols[currency]}{total}
              </p>

              <Input
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <Input
                placeholder="Shipping Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />

              <Button className="w-full" onClick={checkout}>
                Pay Now
              </Button>
            </div>
          )}
        </div>
      )}

      {/* ADMIN */}
      {page === "admin" && (
        <div className="max-w-2xl mx-auto p-6">
          <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>

          <div className="bg-white p-6 rounded-xl space-y-3">
            <Input
              placeholder="Product Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />

            <Input
              placeholder="Price (USD)"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
            />

            <Input
              placeholder="Image URL"
              value={newImage}
              onChange={(e) => setNewImage(e.target.value)}
            />

            <Button onClick={addProduct} className="w-full">
              <Plus className="w-4 h-4 mr-2" /> Add Product
            </Button>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="text-center text-sm text-gray-500 p-6">
        © {new Date().getFullYear()} PleasureShop • Discreet Packaging • Secure Checkout
      </footer>
    </div>
  );
}

// --------------------------------------------------
// Suggested tests
// --------------------------------------------------

// Test 1: addToCart should append item
// expect(cart.length).toBe(prevLength + 1)

// Test 2: removeFromCart removes correct index
// expect(cart.find(i => i.id === removedId)).toBeUndefined()

// Test 3: checkout validation
// expect(alert).toHaveBeenCalledWith("Please enter email and shipping address.")

// Test 4: addProduct creates new product
// expect(products.length).toBe(prevProducts + 1)

// Test 5: search filter
// setQuery("bullet") -> expect(filteredProducts[0].name).toContain("Bullet")
