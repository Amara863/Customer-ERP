
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  RefreshCw,
  MapPin,
  CreditCard,
  CalendarDays,
  Star,
} from "lucide-react";
import { supabase } from "../lib/supabase";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [submitting, setSubmitting] = useState({});
  const [success, setSuccess] = useState({});

  async function fetchOrders() {
    setLoading(true);
    setError("");

    try {
      if (!supabase) {
        throw new Error("Supabase is not configured.");
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setOrders([]);
        setAllProducts([]);
        setError("Please sign in to view your orders.");
        return;
      }

      const { data: orderData, error: orderError } =
        await supabase
          .from("orders")
          .select("*")
          .eq("profile_id", user.id)
          .order("order_date", { ascending: false });

      if (orderError) throw orderError;

      const orderIds = (orderData || []).map(
        (order) => order.order_id
      );

      let itemData = [];

      if (orderIds.length > 0) {
        const { data, error: itemsError } = await supabase
          .from("order_items")
          .select("*")
          .in("order_id", orderIds);

        if (itemsError) throw itemsError;

        itemData = data || [];
      }

      // Load variant-to-product relationships.
      const { data: variants, error: variantsError } =
        await supabase
          .from("product_variants")
          .select("variant_id, product_id");

      if (variantsError) throw variantsError;

      // Load product names from the products table.
      const { data: productsData, error: productsError } =
        await supabase
          .from("products")
          .select("product_id, product_name")
          .order("product_name", { ascending: true });

      if (productsError) throw productsError;

      setAllProducts(productsData || []);

      const variantMap = Object.fromEntries(
        (variants || []).map((variant) => [
          variant.variant_id,
          variant.product_id,
        ])
      );

      const productNameMap = Object.fromEntries(
        (productsData || []).map((product) => [
          product.product_id,
          product.product_name,
        ])
      );

      // Attach the correct product name to each order item.
      const combinedOrders = (orderData || []).map((order) => ({
        ...order,
        items: itemData
          .filter((item) => item.order_id === order.order_id)
          .map((item) => {
            const productId = variantMap[item.variant_id];

            return {
              ...item,
              product_name:
                productNameMap[productId] ||
                `Product (${item.variant_id})`,
              linked_product_id: productId || null,
            };
          }),
      }));

      setOrders(combinedOrders);
    } catch (err) {
      console.error("Unable to load orders:", err);
      setError(err.message || "Unable to load your orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(`${date}T00:00:00`);

    return Number.isNaN(parsedDate.getTime())
      ? date
      : parsedDate.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
  };

  const statusStyle = (status) => {
    const value = String(status || "").toLowerCase();

    if (value.includes("deliver")) {
      return "bg-green-100 text-green-800";
    }

    if (
      value.includes("cancel") ||
      value.includes("fail")
    ) {
      return "bg-red-100 text-red-800";
    }

    return "bg-yellow-100 text-yellow-800";
  };

  function updateReview(orderId, field, value) {
    setReviewDrafts((current) => ({
      ...current,
      [orderId]: {
        ...current[orderId],
        [field]: value,
      },
    }));

    setSuccess((current) => ({
      ...current,
      [orderId]: "",
    }));
  }

  async function submitReview(event, order) {
    event.preventDefault();

    const orderId = order.order_id;
    const draft = reviewDrafts[orderId] || {};

    const selectedProduct = draft.productId;
    const rating = Number(draft.rating);
    const comment = String(draft.comment || "").trim();

    if (!selectedProduct) {
      alert("Please select a product.");
      return;
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      alert("Please select a rating from 1 to 5 stars.");
      return;
    }

    if (!comment) {
      alert("Please write your feedback.");
      return;
    }

    // Only products contained in this order can be reviewed.
    const orderedProductIds = [
      ...new Set(
        (order.items || [])
          .map((item) => item.linked_product_id)
          .filter(Boolean)
      ),
    ];

    const productIdsToReview =
      selectedProduct === "all"
        ? orderedProductIds
        : orderedProductIds.includes(selectedProduct)
          ? [selectedProduct]
          : [];

    if (productIdsToReview.length === 0) {
      alert("Could not find the selected product in this order.");
      return;
    }

    setSubmitting((current) => ({
      ...current,
      [orderId]: true,
    }));

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please sign in to submit a review.");
      }

      if (user.id !== order.profile_id) {
        throw new Error("You can only review your own orders.");
      }

      // Save one review for each selected product.
      const reviewRows = productIdsToReview.map((productId) => ({
        profile_id: user.id,
        product_id: productId,
        rating,
        comment,
        created_at: new Date().toISOString(),
      }));

      const { error: reviewError } = await supabase
        .from("reviews")
        .insert(reviewRows);

      if (reviewError) throw reviewError;

      setSuccess((current) => ({
        ...current,
        [orderId]:
          productIdsToReview.length > 1
            ? `Your review was submitted for all ${productIdsToReview.length} products in this order!`
            : "Your review was submitted successfully!",
      }));

      setReviewDrafts((current) => ({
        ...current,
        [orderId]: {
          productId: "",
          rating: 0,
          comment: "",
        },
      }));
    } catch (err) {
      console.error("Review submission failed:", err);
      alert(`Could not submit review: ${err.message}`);
    } finally {
      setSubmitting((current) => ({
        ...current,
        [orderId]: false,
      }));
    }
  }

  return (
    <main className="min-h-screen bg-[#E8F2D8] px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#174B35]">
              My Orders
            </h1>

            <p className="mt-2 text-[#55705D]">
              Track your purchases, deliveries, and payment details.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[#D1E5AB] bg-white px-4 py-2 font-semibold text-[#174B35] hover:bg-[#F8FBF2] disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {loading && (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <RefreshCw
              size={32}
              className="mx-auto animate-spin text-[#388C5B]"
            />

            <p className="mt-4 text-[#55705D]">
              Loading your orders...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
            <Package
              size={42}
              className="mx-auto text-[#388C5B]"
            />

            <h2 className="mt-4 text-xl font-bold text-[#174B35]">
              Unable to load orders
            </h2>

            <p className="mt-3 break-words text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchOrders}
              className="mt-5 rounded-xl bg-[#388C5B] px-5 py-3 font-semibold text-white hover:bg-[#174B35]"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="rounded-2xl bg-white px-6 py-14 text-center shadow-sm">
            <ShoppingBag
              size={52}
              className="mx-auto text-[#388C5B]"
            />

            <h2 className="mt-5 text-2xl font-bold text-[#174B35]">
              No orders yet
            </h2>

            <p className="mt-2 text-[#55705D]">
              Your purchases will appear here after you place an order.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-block rounded-xl bg-[#388C5B] px-6 py-3 font-semibold text-white hover:bg-[#174B35]"
            >
              Explore Products
            </Link>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="space-y-6">
            {orders.map((order) => {
              const calculatedTotal = order.items.reduce(
                (sum, item) =>
                  sum +
                  Number(item.unit_price || 0) *
                    Number(item.quantity || 0),
                0
              );

              const draft = reviewDrafts[order.order_id] || {};

              // Show each distinct product from this order in the dropdown.
              const orderedProducts = [
                ...new Map(
                  order.items
                    .filter((item) => item.linked_product_id)
                    .map((item) => [
                      item.linked_product_id,
                      item.product_name,
                    ])
                ).entries(),
              ];

              return (
                <article
                  key={order.order_id}
                  className="overflow-hidden rounded-2xl border border-[#D1E5AB] bg-white shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D1E5AB] p-6">
                    <div>
                      <h2 className="text-xl font-bold text-[#174B35]">
                        Order #{order.order_id}
                      </h2>

                      <p className="mt-2 flex items-center gap-2 text-sm text-[#55705D]">
                        <CalendarDays size={16} />
                        Ordered: {formatDate(order.order_date)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-4 py-2 text-sm font-semibold ${statusStyle(
                        order.delivery_status
                      )}`}
                    >
                      {order.delivery_status || "Order placed"}
                    </span>
                  </div>

                  <div className="p-6">
                    <h3 className="mb-4 font-bold text-[#174B35]">
                      Order Items
                    </h3>

                    {order.items.length === 0 ? (
                      <p className="rounded-lg bg-[#F8FBF2] p-4 text-sm text-[#55705D]">
                        No items were found for this order.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#D1E5AB]">
                        {order.items.map((item, index) => (
                          <div
                            key={`${item.order_id}-${item.variant_id}-${index}`}
                            className="flex flex-wrap items-center justify-between gap-3 py-4"
                          >
                            <div className="flex items-start gap-3">
                              <div className="rounded-xl bg-[#E8F2D8] p-3">
                                <Package
                                  size={22}
                                  className="text-[#388C5B]"
                                />
                              </div>

                              <div>
                                <p className="font-semibold text-[#174B35]">
                                  {item.product_name}
                                </p>

                                <p className="mt-1 text-sm text-[#55705D]">
                                  Quantity: {item.quantity}
                                </p>

                                <p className="text-sm text-[#55705D]">
                                  Unit price: {formatPrice(item.unit_price)}
                                </p>
                              </div>
                            </div>

                            <p className="font-bold text-[#174B35]">
                              {formatPrice(
                                Number(item.unit_price || 0) *
                                  Number(item.quantity || 0)
                              )}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 space-y-4 border-t border-[#D1E5AB] pt-5">
                      <div className="flex items-start gap-3">
                        <MapPin
                          size={19}
                          className="mt-0.5 text-[#388C5B]"
                        />

                        <div>
                          <p className="font-semibold text-[#174B35]">
                            Delivery Address
                          </p>

                          <p className="mt-1 text-sm text-[#55705D]">
                            {order.delivery_address ||
                              "Address not available"}
                          </p>

                          {order.delivery_date && (
                            <p className="mt-1 text-sm text-[#55705D]">
                              Expected delivery:{" "}
                              {formatDate(order.delivery_date)}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <CreditCard
                          size={19}
                          className="mt-0.5 text-[#388C5B]"
                        />

                        <div>
                          <p className="font-semibold text-[#174B35]">
                            Payment Details
                          </p>

                          <p className="mt-1 text-sm text-[#55705D]">
                            Method:{" "}
                            {order.payment_mode || "Not available"}
                          </p>

                          <p className="text-sm text-[#55705D]">
                            Amount paid: {formatPrice(order.amount_paid)}
                          </p>
                        </div>
                      </div>

                      {order.order_type && (
                        <p className="text-sm text-[#55705D]">
                          Order type: {order.order_type}
                        </p>
                      )}

                      <div className="flex justify-between gap-4 border-t border-[#D1E5AB] pt-4 text-lg font-bold text-[#174B35]">
                        <span>Items Total</span>
                        <span>{formatPrice(calculatedTotal)}</span>
                      </div>
                    </div>

                    {/* FEEDBACK AND REVIEW SECTION */}
                    <div className="mt-8 rounded-2xl border border-[#D1E5AB] bg-[#F8FBF2] p-5 sm:p-6">
                      <h3 className="text-xl font-bold text-[#174B35]">
                        Feedback & Review
                      </h3>

                      <p className="mt-2 text-sm text-[#55705D]">
                        Share your experience with a product from this order.
                        You can review one product or all products together.
                      </p>

                      {success[order.order_id] && (
                        <p className="mt-4 rounded-lg bg-green-100 p-3 text-sm font-semibold text-green-800">
                          {success[order.order_id]}
                        </p>
                      )}

                      {order.items.length > 0 && orderedProducts.length > 0 && (
                        <form
                          className="mt-5 space-y-5"
                          onSubmit={(event) =>
                            submitReview(event, order)
                          }
                        >
                          <div>
                            <label
                              htmlFor={`product-${order.order_id}`}
                              className="mb-2 block text-sm font-semibold text-[#174B35]"
                            >
                              Select Product *
                            </label>

                            <select
                              id={`product-${order.order_id}`}
                              required
                              value={draft.productId || ""}
                              onChange={(event) =>
                                updateReview(
                                  order.order_id,
                                  "productId",
                                  event.target.value
                                )
                              }
                              className="w-full rounded-xl border border-[#D1E5AB] bg-white px-4 py-3 text-[#174B35] outline-none focus:border-[#388C5B]"
                            >
                              <option value="" disabled>
                                — Select a product —
                              </option>

                              <option value="all">
                                All products in this order
                              </option>

                              {orderedProducts.map(
                                ([productId, productName]) => (
                                  <option
                                    key={productId}
                                    value={productId}
                                  >
                                    {productName}
                                  </option>
                                )
                              )}
                            </select>
                          </div>

                          <div>
                            <p className="mb-2 text-sm font-semibold text-[#174B35]">
                              Your Rating *
                            </p>

                            <div className="flex flex-wrap items-center gap-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  aria-label={`Rate ${star} stars`}
                                  onClick={() =>
                                    updateReview(
                                      order.order_id,
                                      "rating",
                                      star
                                    )
                                  }
                                  className="rounded-lg p-1 transition hover:scale-110"
                                >
                                  <Star
                                    size={32}
                                    className={
                                      star <= Number(draft.rating || 0)
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300"
                                    }
                                  />
                                </button>
                              ))}

                              <span className="ml-2 text-sm font-semibold text-[#55705D]">
                                {draft.rating
                                  ? `${draft.rating}/5`
                                  : "Select stars"}
                              </span>
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor={`comment-${order.order_id}`}
                              className="mb-2 block text-sm font-semibold text-[#174B35]"
                            >
                              Write Your Feedback *
                            </label>

                            <textarea
                              id={`comment-${order.order_id}`}
                              required
                              rows={4}
                              value={draft.comment || ""}
                              onChange={(event) =>
                                updateReview(
                                  order.order_id,
                                  "comment",
                                  event.target.value
                                )
                              }
                              placeholder="Tell us about the product quality, packaging, and your experience..."
                              className="w-full resize-y rounded-xl border border-[#D1E5AB] bg-white px-4 py-3 text-[#174B35] outline-none focus:border-[#388C5B] focus:ring-2 focus:ring-[#388C5B]/20"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={Boolean(submitting[order.order_id])}
                            className="rounded-xl bg-[#388C5B] px-6 py-3 font-bold text-white transition hover:bg-[#174B35] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {submitting[order.order_id]
                              ? "Submitting..."
                              : "Submit Review"}
                          </button>
                        </form>
                      )}

                      {order.items.length > 0 && orderedProducts.length === 0 && (
                        <p className="mt-4 text-sm text-red-600">
                          Product details could not be matched to this order.
                          Please check the product_variants table in Supabase.
                        </p>
                      )}
                    </div>
                    {/* END FEEDBACK AND REVIEW SECTION */}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
