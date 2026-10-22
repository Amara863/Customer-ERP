import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "./lib/supabase";

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();

  const cart = location.state?.cart || [];

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    payment: "COD",
  });

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [orderId, setOrderId] = useState("");

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");

    if (loading) return;

    if (!supabase) {
      setErrorMessage("Supabase is not configured. Please check your .env file.");
      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty. Please add products first.");
      navigate("/products");
      return;
    }

    if (form.payment === "Online") {
      setErrorMessage(
        "Online payment is not connected yet. Please select Cash on Delivery."
      );
      return;
    }

    // Every cart item must have a real variant ID from Supabase.
    const orderItems = cart.map((item) => ({
      variant_id: item.variantId || item.variant_id,
      quantity: Number(item.quantity),
      unit_price: Number(item.price),
    }));

    const invalidItem = orderItems.find(
      (item) =>
        !item.variant_id ||
        !Number.isFinite(item.quantity) ||
        item.quantity <= 0 ||
        !Number.isFinite(item.unit_price) ||
        item.unit_price < 0
    );

    if (invalidItem) {
      setErrorMessage(
        "One or more products have a missing variant ID or invalid price. Please correct the product mapping before ordering."
      );
      return;
    }

    setLoading(true);

    let createdOrderId = null;

    try {
      // 1. Get the currently signed-in customer.
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        navigate("/auth", { replace: true });
        return;
      }

      const deliveryAddress = [
        form.name.trim(),
        `Phone: ${form.phone.trim()}`,
        form.address.trim(),
        form.city.trim(),
        `PIN: ${form.pincode.trim()}`,
      ].join(", ");

      
    // 2. Generate a unique order ID (maximum 10 characters).
    createdOrderId = `O${Date.now().toString().slice(-9)}`;


      // 3. Save the main order in public.orders.
      const { error: orderError } = await supabase
  .from("orders")
  .insert({
    order_id: createdOrderId,
    profile_id: user.id,
    order_date: new Date().toISOString().slice(0, 10),
    order_type: "Product",
    delivery_date: null,
    slot_id: null,
    driver_id: null,
    delivery_address: deliveryAddress,
    delivery_status: "Pending",
    payment_mode: "COD",
    amount_paid: 0,
  });

      if (orderError) throw orderError;

      // 4. Save each purchased product in public.order_items.
      const itemsToInsert = orderItems.map((item) => ({
        order_id: createdOrderId,
        variant_id: item.variant_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(itemsToInsert);

      if (itemsError) {
        // Avoid leaving an order without its products.
        await supabase
          .from("orders")
          .delete()
          .eq("order_id", createdOrderId);

        throw itemsError;
      }

      // 5. Clear this customer's saved cart after both inserts succeed.
      const { error: clearCartError } = await supabase
        .from("cart_items")
        .delete()
        .eq("profile_id", user.id);

      if (clearCartError) {
        console.error("Order saved, but database cart cleanup failed:", clearCartError);
      }

      // Clear the browser's saved cart as well.
      localStorage.setItem("gaushala_cart", "[]");

      setOrderId(createdOrderId);
      setOrderPlaced(true);
    } catch (error) {
      console.error("Order creation failed:", error);

      setErrorMessage(
        error?.message ||
          "Unable to save your order. Please check your Supabase tables and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (orderPlaced) {
    return (
      <main className="min-h-screen bg-[#E8F2D8] p-6">
        <div className="mx-auto mt-16 max-w-xl rounded-2xl bg-white p-8 text-center shadow">
          <h1 className="text-3xl font-bold text-[#174B35]">
            Order Confirmed!
          </h1>

          <p className="mt-4 text-[#388C5B]">
            Thank you, {form.name}. Your order has been saved successfully.
          </p>

          <p className="mt-3 font-semibold text-[#174B35]">
            Order ID: {orderId}
          </p>

          <p className="mt-3 font-semibold text-[#174B35]">
            Total: ₹{total.toFixed(2)}
          </p>

          <p className="mt-2 text-sm text-gray-600">
            Payment method: Cash on Delivery
          </p>

          <button
            type="button"
            onClick={() => window.location.assign("/")}
            className="mt-6 rounded-xl bg-[#388C5B] px-6 py-3 font-semibold text-white hover:bg-[#174B35]"
          >
            Back to Home
          </button>

          <button
            type="button"
            onClick={() => window.location.assign("/my-orders")}
            className="ml-3 mt-6 rounded-xl border border-[#388C5B] px-6 py-3 font-semibold text-[#174B35] hover:bg-[#E8F2D8]"
          >
            View My Orders
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#E8F2D8] px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <Link to="/cart" className="text-[#388C5B] hover:underline">
          ← Back to Cart
        </Link>

        <h1 className="mb-8 mt-4 text-3xl font-bold text-[#174B35]">
          Checkout
        </h1>

        <div className="grid gap-8 md:grid-cols-2">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl bg-white p-6 shadow"
          >
            <h2 className="text-xl font-bold text-[#174B35]">
              Delivery Details
            </h2>

            <input
              name="name"
              type="text"
              placeholder="Full name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
            />

            <input
              name="phone"
              type="tel"
              placeholder="10-digit phone number"
              value={form.phone}
              onChange={handleChange}
              pattern="[0-9]{10}"
              maxLength={10}
              required
              className="w-full rounded-lg border p-3"
            />

            <textarea
              name="address"
              placeholder="House number, street and locality"
              value={form.address}
              onChange={handleChange}
              required
              rows={3}
              className="w-full rounded-lg border p-3"
            />

            <input
              name="city"
              type="text"
              placeholder="City"
              value={form.city}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
            />

            <input
              name="pincode"
              type="text"
              inputMode="numeric"
              placeholder="6-digit PIN code"
              value={form.pincode}
              onChange={handleChange}
              pattern="[0-9]{6}"
              maxLength={6}
              required
              className="w-full rounded-lg border p-3"
            />

            <h2 className="pt-2 text-xl font-bold text-[#174B35]">
              Payment Method
            </h2>

            <label className="flex items-center gap-3 rounded-lg border p-3">
              <input
                type="radio"
                name="payment"
                value="COD"
                checked={form.payment === "COD"}
                onChange={handleChange}
              />
              Cash on Delivery
            </label>

            <label className="flex items-center gap-3 rounded-lg border p-3 opacity-60">
              <input
                type="radio"
                name="payment"
                value="Online"
                checked={form.payment === "Online"}
                onChange={handleChange}
              />
              Online Payment (coming soon)
            </label>

            {errorMessage && (
              <div
                role="alert"
                className="break-words rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#388C5B] px-5 py-3 font-bold text-white hover:bg-[#174B35] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Saving Order..." : "Place Order"}
            </button>
          </form>

          <section className="h-fit rounded-2xl bg-[#174B35] p-6 text-white">
            <h2 className="text-xl font-bold">Order Summary</h2>

            {cart.length === 0 ? (
              <p className="mt-4">
                Your cart is empty.{" "}
                <Link to="/products" className="underline">
                  Browse products
                </Link>
              </p>
            ) : (
              cart.map((item, index) => (
                <div
                  key={item.variantId || item.variant_id || item.id || index}
                  className="flex justify-between gap-4 border-b border-white/20 py-4"
                >
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-white/70">
                      ₹{item.price} × {item.quantity}
                    </p>
                  </div>

                  <p>
                    ₹
                    {(
                      Number(item.price) * Number(item.quantity)
                    ).toFixed(2)}
                  </p>
                </div>
              ))
            )}

            <div className="mt-6 flex justify-between text-xl font-bold">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}