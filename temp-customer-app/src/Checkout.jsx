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

  const [onlineMethod, setOnlineMethod] = useState("UPI");
  const [paymentReference, setPaymentReference] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [orderId, setOrderId] = useState("");
  const [orderDate, setOrderDate] = useState("");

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
      setErrorMessage("Your cart is empty. Please add products first.");
      navigate("/products");
      return;
    }

    if (form.payment === "Online" && !paymentReference.trim()) {
      setErrorMessage(
        "Please enter the UPI transaction reference / UTR after making your payment."
      );
      return;
    }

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

      const createdAt = new Date();
      const orderDateValue = createdAt.toISOString().slice(0, 10);
      createdOrderId = `O${Date.now().toString().slice(-9)}`;

      const isCOD = form.payment === "COD";
      const paymentMode = isCOD ? "COD" : onlineMethod;
      const paymentStatus = isCOD ? "Pending" : "Pending Verification";

      // Save the order. Online payments remain unverified until the Gaushala confirms receipt.
      const { error: orderError } = await supabase.from("orders").insert({
        order_id: createdOrderId,
        profile_id: user.id,
        order_date: orderDateValue,
        order_type: "Product",
        delivery_date: null,
        slot_id: null,
        driver_id: null,
        delivery_address: deliveryAddress,
        delivery_status: "Pending",
        payment_mode: paymentMode,
        amount_paid: 0,
      });

      if (orderError) throw orderError;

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
        await supabase.from("orders").delete().eq("order_id", createdOrderId);
        throw itemsError;
      }

      const { error: clearCartError } = await supabase
        .from("cart_items")
        .delete()
        .eq("profile_id", user.id);

      if (clearCartError) {
        console.error(
          "Order saved, but database cart cleanup failed:",
          clearCartError
        );
      }

      try {
        localStorage.setItem("gaushala_cart", "[]");
      } catch (storageError) {
        console.warn("Could not clear local cart:", storageError);
      }

      setOrderId(createdOrderId);
      setOrderDate(orderDateValue);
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
    const isOnlineOrder = form.payment === "Online";

    return (
      <main className="min-h-screen bg-[#E8F2D8] px-4 py-8">
        <style>
          {`
            @media print {
              body * { visibility: hidden !important; }
              #customer-invoice, #customer-invoice * { visibility: visible !important; }
              #customer-invoice {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                max-width: none !important;
                margin: 0 !important;
                box-shadow: none !important;
              }
              .no-print { display: none !important; }
            }
          `}
        </style>

        <article
          id="customer-invoice"
          className="mx-auto max-w-3xl rounded-2xl border border-[#D1E5AB] bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="border-b border-[#D1E5AB] pb-5 text-center">
            <h1 className="text-2xl font-bold uppercase tracking-wide text-[#174B35]">
              Shri Pinjrapole Goshala
            </h1>
            <p className="mt-1 text-sm text-[#55705D]">
              Jaipur, Rajasthan, India
            </p>
            <p className="mt-4 inline-block rounded-full bg-[#E8F2D8] px-4 py-2 text-sm font-bold text-[#174B35]">
              ORDER INVOICE
            </p>
          </div>

          <div className="grid gap-4 py-5 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-[#55705D]">
                Order ID
              </p>
              <p className="mt-1 font-bold text-[#174B35]">{orderId}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[#55705D]">
                Order date
              </p>
              <p className="mt-1 font-bold text-[#174B35]">{orderDate}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[#55705D]">
                Customer
              </p>
              <p className="mt-1 font-semibold text-[#174B35]">{form.name}</p>
              <p className="text-[#355C45]">{form.phone}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[#55705D]">
                Delivery address
              </p>
              <p className="mt-1 text-[#174B35]">
                {form.address}, {form.city}, {form.pincode}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#D1E5AB]">
            <div className="grid grid-cols-[1fr_auto] gap-3 bg-[#F0F7E8] p-3 text-sm font-bold text-[#174B35]">
              <span>Product</span>
              <span className="text-right">Amount</span>
            </div>
            {cart.map((item, index) => (
              <div
                key={item.variantId || item.variant_id || item.id || index}
                className="grid grid-cols-[1fr_auto] gap-3 border-t border-[#D1E5AB] p-3 text-sm text-[#355C45]"
              >
                <div>
                  <p className="font-semibold text-[#174B35]">{item.name}</p>
                  <p>
                    ₹{Number(item.price || 0).toFixed(2)} ×{" "}
                    {Number(item.quantity || 0)}
                  </p>
                </div>
                <p className="text-right font-semibold text-[#174B35]">
                  ₹
                  {(
                    Number(item.price || 0) * Number(item.quantity || 0)
                  ).toFixed(2)}
                </p>
              </div>
            ))}
            <div className="flex justify-between border-t border-[#D1E5AB] bg-[#F8FBF2] p-4 font-bold text-[#174B35]">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-5 space-y-2 text-sm text-[#355C45]">
            <p>
              <strong className="text-[#174B35]">Payment method:</strong>{" "}
              {form.payment === "COD"
                ? "Cash on Delivery"
                : onlineMethod === "UPI"
                  ? "UPI / QR"
                  : "Bank transfer"}
            </p>
            {isOnlineOrder && (
              <p className="break-words">
                <strong className="text-[#174B35]">
                  Transaction reference:
                </strong>{" "}
                {paymentReference.trim()}
              </p>
            )}
            <p>
              <strong className="text-[#174B35]">Payment status:</strong>{" "}
              {isOnlineOrder ? "Pending Verification" : "Pay on Delivery"}
            </p>
            <p>
              <strong className="text-[#174B35]">Order status:</strong> Pending
            </p>
          </div>

          <div className="mt-5 rounded-lg border border-[#D1E5AB] bg-[#F8FBF2] p-4 text-sm leading-6 text-[#355C45]">
            {isOnlineOrder
              ? "This invoice confirms that your order details were submitted. Online payment has not been verified automatically. The order will be treated as paid only after the Gaushala confirms receipt of the funds."
              : "This invoice confirms your order details. Payment is due in cash on delivery."}
          </div>

          <p className="mt-5 border-t border-[#D1E5AB] pt-4 text-center text-xs text-[#55705D]">
            Thank you for supporting Shri Pinjrapole Goshala.
          </p>
        </article>

        <div className="no-print mx-auto mt-5 flex max-w-3xl flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-xl bg-[#388C5B] px-6 py-3 font-semibold text-white hover:bg-[#174B35]"
          >
            Print / Save Invoice as PDF
          </button>
          <button
            type="button"
            onClick={() => navigate("/my-orders")}
            className="rounded-xl border border-[#388C5B] px-6 py-3 font-semibold text-[#174B35] hover:bg-white"
          >
            View My Orders
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-xl border border-[#388C5B] px-6 py-3 font-semibold text-[#174B35] hover:bg-white"
          >
            Back to Home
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

            <label className="flex items-center gap-3 rounded-lg border p-3">
              <input
                type="radio"
                name="payment"
                value="Online"
                checked={form.payment === "Online"}
                onChange={handleChange}
              />
              Online Payment
            </label>

            {form.payment === "Online" && (
              <div className="space-y-4 rounded-xl border border-[#D1E5AB] bg-[#F8FBF2] p-4">
                <label className="block font-semibold text-[#174B35]">
                  Payment method
                  <select
                    value={onlineMethod}
                    onChange={(event) => setOnlineMethod(event.target.value)}
                    className="mt-2 w-full rounded-lg border border-[#C7DDB8] bg-white p-3"
                  >
                    <option value="UPI">UPI / QR</option>
                    <option value="Bank transfer">Bank transfer</option>
                  </select>
                </label>

                {onlineMethod === "UPI" ? (
                  <div className="text-center">
                    <p className="mb-3 text-sm text-[#355C45]">
                      Scan the Gaushala QR code using your UPI app and pay ₹
                      {total.toFixed(2)}.
                    </p>
                    <img
                      src="/gaushala-upi-qr-cropped.png"
                      alt="Gaushala UPI QR code"
                      className="mx-auto h-48 w-48 rounded-lg bg-white object-contain p-2"
                    />
                    <p className="mt-2 text-xs text-[#55705D]">
                      Verify the recipient details in your UPI app before paying.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-lg bg-[#E8F2D8] p-4 text-sm text-[#174B35]">
                    <h3 className="mb-2 font-bold">
                      Gaushala Bank Account Details
                    </h3>
                    <p>
                      <strong>Account name:</strong> Shri Pinjrapole Goshala
                    </p>
                    <p>
                      <strong>Bank:</strong> State Bank of India (SBI)
                    </p>
                    <p>
                      <strong>Branch:</strong> SMS Highway, Jaipur
                    </p>
                    <p>
                      <strong>IFSC:</strong> SBIN0031032
                    </p>
                    <p className="mt-2">
                      Confirm the account number directly with the Gaushala
                      before transferring funds.
                    </p>
                  </div>
                )}

                <label className="block font-semibold text-[#174B35]">
                  UPI transaction ID / UTR
                  <input
                    type="text"
                    value={paymentReference}
                    onChange={(event) =>
                      setPaymentReference(event.target.value)
                    }
                    required
                    maxLength={120}
                    placeholder="Enter the reference from your payment app"
                    className="mt-2 w-full rounded-lg border border-[#C7DDB8] bg-white p-3 font-normal"
                  />
                </label>

                <p className="text-sm leading-5 text-[#355C45]">
                  Online payments are not automatically verified. Your order
                  will remain pending verification until the Gaushala confirms
                  receipt of the funds.
                </p>
              </div>
            )}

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
                      Number(item.price || 0) * Number(item.quantity || 0)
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
