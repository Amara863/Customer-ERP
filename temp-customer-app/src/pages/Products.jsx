
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search, ShoppingCart, Plus, Minus, X } from "lucide-react";
import { products } from "../data/products";

export default function Products({ cart = [], addToCart = () => {} }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Products");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const categories = [
    "All Products",
    "Desi Ghee",
    "Milk",
    "Organic",
  ];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        category === "All Products" || product.category === category;

      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.description.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <main className="min-h-screen bg-[#E8F2D8] text-[#174B35]">
      <header className="sticky top-0 z-20 border-b border-[#D1E5AB] bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link to="/" className="font-bold text-xl">
            E-SDMART
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium"
          >
            <ArrowLeft size={18} />
            Home
          </Link>

          <div className="flex items-center gap-2 rounded-full bg-[#388C5B] px-4 py-2 text-white">
            <ShoppingCart size={18} />
            <span>{cartCount}</span>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#388C5B]">
            Our collection
          </p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">
            All Farm Products
          </h1>
          <p className="mt-3 text-[#355C45]">
            Discover natural dairy products and goodness from our farm.
          </p>
        </div>

        <div className="mb-6 flex flex-col gap-4 md:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-[#D1E5AB] bg-white px-4 py-3">
            <Search size={20} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ghee, milk or farm products..."
              className="w-full bg-transparent outline-none"
              aria-label="Search products"
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
                category === item
                  ? "border-[#388C5B] bg-[#388C5B] text-white"
                  : "border-[#D1E5AB] bg-white hover:bg-[#D1E5AB]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <p className="mb-5 text-sm text-[#355C45]">
          Showing {filteredProducts.length} product(s)
        </p>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="overflow-hidden rounded-2xl border border-[#D1E5AB] bg-white shadow-sm"
              >
                <button
                  onClick={() => setSelectedProduct(product)}
                  className="block w-full text-left"
                  aria-label={`View ${product.name} details`}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-56 w-full object-cover"
                    loading="lazy"
                  />
                </button>

                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#388C5B]">
                    {product.category}
                  </p>

                  <h2 className="mt-2 text-xl font-bold">
                    {product.name}
                  </h2>

                  <p className="mt-2 min-h-12 text-sm leading-6 text-[#355C45]">
                    {product.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xl font-bold">
                        ₹{product.price.toLocaleString("en-IN")}
                      </p>
                      <p className="text-sm text-[#55705D]">
                        {product.unit}
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="rounded-lg border border-[#388C5B] px-3 py-2 text-sm font-semibold hover:bg-[#E8F2D8]"
                    >
                      View details
                    </button>
                  </div>

                  <button
                    onClick={() => addToCart(product)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#174B35] px-4 py-3 font-semibold text-white hover:bg-[#388C5B]"
                  >
                    <ShoppingCart size={18} />
                    Add to Cart
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#D1E5AB] bg-white p-10 text-center">
            <h2 className="text-xl font-bold">No products found</h2>
            <p className="mt-2 text-[#55705D]">
              Try another search term or category.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setCategory("All Products");
              }}
              className="mt-5 rounded-lg bg-[#388C5B] px-5 py-3 font-semibold text-white"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedProduct.name} details`}
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 text-[#174B35]"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute right-4 top-4 rounded-full bg-white p-2 shadow"
              aria-label="Close product details"
            >
              <X size={20} />
            </button>

            <img
              src={selectedProduct.image}
              alt={selectedProduct.name}
              className="h-56 w-full rounded-xl object-cover"
            />

            <p className="mt-5 text-sm font-semibold text-[#388C5B]">
              {selectedProduct.category}
            </p>
            <h2 className="mt-2 text-2xl font-bold">
              {selectedProduct.name}
            </h2>
            <p className="mt-3 leading-7 text-[#55705D]">
              {selectedProduct.description}
            </p>
            <p className="mt-4 text-2xl font-bold">
              ₹{selectedProduct.price.toLocaleString("en-IN")}
            </p>
            <p className="text-sm text-[#55705D]">
              Unit: {selectedProduct.unit}
            </p>

            <button
              onClick={() => {
                addToCart(selectedProduct);
                setSelectedProduct(null);
              }}
              className="mt-6 w-full rounded-lg bg-[#174B35] px-5 py-3 font-semibold text-white"
            >
              <ShoppingCart size={18} className="mr-2 inline" />
              Add to Cart
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
