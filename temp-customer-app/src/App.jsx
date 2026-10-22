import MyOrders from "./pages/MyOrders";
import Auth from "./pages/Auth";
import { supabase } from "./lib/supabase";
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  UserRound,
} from "lucide-react";
import { products } from "./data/products";
import Checkout from "./Checkout";

// ORIGINAL GREEN THEME
const GREEN = "#388C5B";
const DARK_GREEN = "#174B35";
const LIGHT_GREEN = "#E8F2D8";
const BACKGROUND = "#F8FBF2";
const BORDER = "#D1E5AB";
const MUTED = "#55705D";

const categories = [
  "All Products",
  "Desi Ghee",
  "Milk",
  "Organic",
  "Dairy",
];

// --------------------------------------------------
// HEADER
// --------------------------------------------------
function Header({ cartCount, user }) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#D1E5AB] bg-[#F8FBF2]">
      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-6 px-5 py-3">
        {/* LOGO - LEFT */}
        <a
          href="/#home"
          className="flex shrink-0 items-center gap-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F2D8] text-2xl">
            🐄
          </div>

          <div>
            <p className="font-bold text-[#174B35]">
              Pinjrapole Gaushala
            </p>
            <p className="text-sm text-[#55705D]">
              Jaipur, Rajasthan
            </p>
          </div>
        </a>

        {/* NAVIGATION - RIGHT */}
        <nav className="flex flex-wrap items-center justify-end gap-3 text-sm font-medium text-[#174B35] sm:gap-5">
          <a href="/#home" className="hover:text-[#388C5B]">
            Home
          </a>

          <a href="/#about" className="hover:text-[#388C5B]">
            About Us
          </a>

          <a href="/#seva" className="hover:text-[#388C5B]">
            Donation Plans
          </a>

          <a href="/#gallery" className="hover:text-[#388C5B]">
            Gallery
          </a>

          <a href="/#contact" className="hover:text-[#388C5B]">
            Contact
          </a>

          <Link to="/products" className="hover:text-[#388C5B]">
            Products
          </Link>
          <Link to="/my-orders" className="text-[#174B35] hover:text-[#388C5B]">
  My Orders
</Link>

{user ? (
  <div className="relative">
    <button
      type="button"
      onClick={() => setProfileMenuOpen((open) => !open)}
      className="flex h-12 w-12 items-center justify-center rounded-full bg-[#174B35] text-white hover:bg-[#388C5B]"
      aria-label="Open profile menu"
    >
      <UserRound size={22} />
    </button>

    {profileMenuOpen && (
      <div className="absolute right-0 top-14 z-50 w-64 rounded-xl border border-[#D1E5AB] bg-white p-3 shadow-lg">
        <div className="break-all border-b border-[#D1E5AB] px-3 py-3 text-sm text-[#174B35]">
          {user.email}
        </div>

        <button
          type="button"
          onClick={async () => {
            const { error } = await supabase.auth.signOut();

            if (error) {
              console.error("Logout failed:", error.message);
              return;
            }

            setProfileMenuOpen(false);
            navigate("/auth", { replace: true });
          }}
          className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
        >
          Logout
        </button>
      </div>
    )}
  </div>
) : (
  <Link
    to="/auth"
    className="font-semibold text-[#174B35] hover:text-[#388C5B]"
  >
    Sign In
  </Link>
)}

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#174B35] text-white hover:bg-[#388C5B]"
          >
            <ShoppingCart size={21} />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D1E5AB] px-1 text-xs font-bold text-[#174B35]">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            to="/donate"
            className="shrink-0 rounded-full bg-[#388C5B] px-5 py-3 font-bold text-white transition hover:bg-[#174B35]"
          >
            🙏 Donate Now
          </Link>
        </nav>
      </div>
    </header>
  );
}

// --------------------------------------------------
// FOOTER
// --------------------------------------------------

function Footer() {
  return (
    <footer className="bg-[#174B35] px-5 py-6 text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3">
        <p className="font-bold">PINJRAPOLE GAUSHALA</p>

        <p className="text-sm text-white/70">
          © {new Date().getFullYear()} Pinjrapole Gaushala.
          All rights reserved.
        </p>
      </div>
    </footer>
  );
}

// --------------------------------------------------
// PRODUCT CARD
// --------------------------------------------------

function ProductCard({ product, addToCart }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-[#D1E5AB] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <img
        src={product.image}
        alt={product.name}
        className="h-52 w-full object-cover"
        onError={(event) => {
          event.currentTarget.style.visibility = "hidden";
        }}
      />

      <div className="p-5">
        <p className="text-xs font-bold uppercase text-[#388C5B]">
          {product.category}
        </p>

        <h3 className="mt-2 text-lg font-bold text-[#174B35]">
          {product.name}
        </h3>

        <p className="mt-2 text-sm text-[#55705D]">
          {product.description}
        </p>

        <p className="mt-3 text-sm text-[#55705D]">
          Pack size: {product.unit}
        </p>

        <p className="mt-2 font-bold text-[#174B35]">
          ₹{product.price}
        </p>

        <button
          type="button"
          onClick={() => addToCart(product)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#174B35] px-4 py-3 font-semibold text-white transition hover:bg-[#388C5B]"
        >
          <ShoppingCart size={18} />
          Add to Cart
        </button>
      </div>
    </article>
  );
}

// --------------------------------------------------
// PRODUCTS PAGE
// Products are shown when the user clicks Products
// or Explore Products.
// --------------------------------------------------

function ProductsPage({ addToCart }) {
  const [category, setCategory] = useState("All Products");

  const filteredProducts =
    category === "All Products"
      ? products
      : products.filter(
          (product) => product.category === category
        );

  return (
    <>
      <main className="min-h-screen bg-[#E8F2D8] px-5 py-10">
        <div className="mx-auto max-w-7xl">
          <p className="font-semibold uppercase tracking-widest text-[#388C5B]">
            Our Store
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#174B35]">
            Our Products
          </h1>

          <p className="mt-2 text-[#55705D]">
            Explore fresh dairy products and natural farm goodness.
          </p>

          <div className="my-6 flex flex-wrap gap-3">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  category === item
                    ? "bg-[#388C5B] text-white"
                    : "border border-[#C7DDB0] bg-white text-[#174B35] hover:bg-[#F0F7E8]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {filteredProducts.length === 0 ? (
            <p className="rounded-xl bg-white p-6 text-[#55705D]">
              No products found in this category yet.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  addToCart={addToCart}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

// --------------------------------------------------
// HOMEPAGE
// --------------------------------------------------

function HomePage() {
    const [showAllGallery, setShowAllGallery] = useState(false);
  return (
    <>
      <main className="bg-[#F8FBF2] text-[#24180F]">
        {/* HERO SECTION */}

        <section
          id="home"
          className="grid min-h-[650px] scroll-mt-24 lg:grid-cols-2"
        >
          <div className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-16">
            <span className="mb-6 w-fit rounded-full border border-[#C7DDB0] bg-[#E8F2D8] px-4 py-2 text-sm font-semibold text-[#174B35]">
              🙏 Cow Care Is Our Purpose
            </span>

            <p className="mb-3 text-sm italic text-[#55705D]">
              Compassion, Service and Tradition
            </p>

            <h1 className="text-5xl font-bold leading-tight sm:text-6xl">
              Pinjrapole
              <span className="block text-[#388C5B]">
                Gaushala
              </span>
              Jaipur
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-[#55705D]">
              Dedicated to the care and well-being of cows through
              compassionate service, nutritious food, medical care,
              and a safe shelter.
            </p>

            <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
              <div className="border-r border-[#D1E5AB]">
                <p className="text-3xl font-bold text-[#388C5B]">
                  3000+
                </p>
                <p className="mt-1 text-sm text-[#55705D]">
                  Cows
                </p>
              </div>

              <div className="border-r border-[#D1E5AB] pl-3">
                <p className="text-3xl font-bold text-[#388C5B]">
                  100+
                </p>
                <p className="mt-1 text-sm text-[#55705D]">
                  Years of Care
                </p>
              </div>

              <div className="pl-3">
                <p className="text-3xl font-bold text-[#388C5B]">
                  ∞
                </p>
                <p className="mt-1 text-sm text-[#55705D]">
                  Care and Compassion
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/donate"
                className="rounded-full bg-[#388C5B] px-7 py-4 font-bold text-white transition hover:bg-[#174B35]"
              >
                🙏 Donate Now
              </Link>

              <a
                href="#seva"
                className="rounded-full border-2 border-[#174B35] px-7 py-4 font-semibold text-[#174B35] transition hover:bg-[#E8F2D8]"
              >
                Explore Donation Plans
              </a>

              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full border border-[#C7DDB0] px-7 py-4 font-semibold text-[#174B35] transition hover:bg-[#E8F2D8]"
              >
                Explore Products
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>

          <div className="relative min-h-[400px] lg:min-h-[650px]">
            <img
              src="https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=1400&q=85"
              alt="Cow receiving care"
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

            <div className="absolute bottom-6 left-5 right-5 rounded-3xl bg-[#F8FBF2]/95 p-5 shadow-xl sm:bottom-8 sm:left-8 sm:right-8">
              <p className="font-bold text-[#174B35]">
                🌿 Support Cow Care and Nourishment
              </p>

              <p className="mt-1 text-sm text-[#55705D]">
                Every act of kindness helps provide food, shelter,
                and care.
              </p>
            </div>
          </div>
        </section>

        {/* ABOUT US */}

        <section
          id="about"
          className="scroll-mt-24 px-5 py-16 sm:px-10 lg:py-24"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
            <div className="relative">
              <img
                src="/gallery/cowshed.jpg"
                alt="Cows resting inside the Gaushala shelter"
                className="h-[350px] w-full rounded-3xl object-cover shadow-lg sm:h-[500px]"
              />

              <div className="absolute bottom-5 right-5 rounded-2xl bg-[#388C5B] px-6 py-4 text-white shadow-lg">
                <p className="text-3xl font-bold">Care</p>
                <p className="text-sm">Every single day</p>
              </div>
            </div>

            <div>
              <p className="mb-3 font-semibold uppercase tracking-widest text-[#388C5B]">
                About Us
              </p>

              <h2 className="text-4xl font-bold leading-tight text-[#174B35] sm:text-5xl">
                Compassionate Care for Every Cow
              </h2>

              <p className="mt-6 leading-8 text-[#55705D]">
                Pinjrapole Gaushala is dedicated to caring for cows
                and providing them with food, shelter, and medical
                attention. Our aim is to support their well-being
                through responsible and compassionate service.
              </p>

              <div className="mt-8 space-y-6">
                <div className="flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F2D8] text-2xl">
                    🌿
                  </span>

                  <div>
                    <h3 className="font-bold text-[#174B35]">
                      Nutritious Fodder and Feeding
                    </h3>

                    <p className="mt-1 leading-7 text-[#55705D]">
                      Help provide fresh green fodder, dry fodder,
                      and nutritious food for the cows.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F2D8] text-2xl">
                    🩺
                  </span>

                  <div>
                    <h3 className="font-bold text-[#174B35]">
                      Medical Care and Treatment
                    </h3>

                    <p className="mt-1 leading-7 text-[#55705D]">
                      Support veterinary care, treatment, and
                      essential medicines when needed.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F2D8] text-2xl">
                    🛡️
                  </span>

                  <div>
                    <h3 className="font-bold text-[#174B35]">
                      Safe Shelter
                    </h3>

                    <p className="mt-1 leading-7 text-[#55705D]">
                      Help maintain a clean and safe environment
                      for cows to rest and recover.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F2D8] text-2xl">
                    🌸
                  </span>

                  <div>
                    <h3 className="font-bold text-[#174B35]">
                      Awareness and Cow Welfare
                    </h3>

                    <p className="mt-1 leading-7 text-[#55705D]">
                      Encourage communities to learn about
                      responsible cow care and service.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DONATION PLANS INTRODUCTION */}

        <section
          id="seva"
          className="scroll-mt-24 bg-[#E8F2D8] px-5 py-16 sm:px-10 lg:py-24"
        >
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
            <div>
              <p className="mb-3 font-semibold uppercase tracking-widest text-[#388C5B]">
                How It Works
              </p>

              <h2 className="text-4xl font-bold leading-tight text-[#174B35] sm:text-5xl">
                How Your Support Makes a Difference
              </h2>

              <p className="mt-5 leading-8 text-[#55705D]">
                Your donation can help provide food, shelter, and
                care for the cows. Choose how you would like to
                support their well-being.
              </p>

              <div className="mt-8 space-y-7">
                {[
                  {
                    number: "1",
                    title: "Choose a Donation",
                    text: "Explore ways to support feeding, daily care, or medical needs.",
                  },
                  {
                    number: "2",
                    title: "Make Your Contribution",
                    text: "Contact the shelter to confirm an appropriate way to contribute.",
                  },
                  {
                    number: "3",
                    title: "Connect with the Gaushala",
                    text: "Contact us for information about your donation and its intended purpose.",
                  },
                  {
                    number: "4",
                    title: "Spread Awareness",
                    text: "Share the importance of compassionate cow care with your community.",
                  },
                ].map((step) => (
                  <div key={step.number} className="flex gap-5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#388C5B] text-lg font-bold text-white">
                      {step.number}
                    </span>

                    <div>
                      <h3 className="text-lg font-bold text-[#174B35]">
                        {step.title}
                      </h3>

                      <p className="mt-1 leading-7 text-[#55705D]">
                        {step.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                to="/donate"
                className="mt-8 inline-block rounded-full bg-[#388C5B] px-7 py-4 font-bold text-white transition hover:bg-[#174B35]"
              >
                View Donation Options
              </Link>
            </div>

            <div className="rounded-3xl border border-[#D1E5AB] bg-[#F8FBF2] p-5 sm:p-8">
              <img
                src="/gallery/children-feeding-cows-3.jpg"
                alt="Offering fresh fodder to cows"
                className="h-64 w-full rounded-2xl object-cover sm:h-80"
              />

              <p className="mt-8 text-sm font-bold uppercase tracking-widest text-[#388C5B]">
                Our Commitment
              </p>

              <h3 className="mt-2 text-3xl font-bold text-[#174B35]">
                Care with Compassion
              </h3>

              <p className="mt-4 leading-7 text-[#55705D]">
                We believe that supporting cow welfare starts with
                compassion, responsible care, and a commitment to
                meeting everyday needs.
              </p>

              <div className="mt-6 rounded-2xl border border-[#D1E5AB] bg-white p-5">
                <p className="font-bold text-[#174B35]">
                  Our Guiding Principle
                </p>

                <p className="mt-2 leading-7 text-[#55705D]">
                  Every contribution should have a clear purpose.
                  Please contact the shelter directly for details
                  about accepted donations and how they are used.
                </p>
              </div>
            </div>
          </div>
        </section>

       
     {/* GALLERY */}
<section
  id="gallery"
  className="scroll-mt-24 bg-[#F8FBF2] px-5 py-16 sm:px-10 lg:py-20"
>
  <div className="mx-auto max-w-7xl">
    <p className="text-center text-sm font-semibold uppercase tracking-widest text-[#388C5B]">
      Our Gallery
    </p>

    <h2 className="mt-3 text-center text-4xl font-bold text-[#174B35]">
      A Glimpse into Gaushala Life
    </h2>

    <p className="mx-auto mt-4 max-w-2xl text-center leading-7 text-[#55705D]">
      Explore moments of daily care, feeding, community visits, and life
      at Pinjrapole Gaushala, Jaipur.
    </p>

    {/*
      IMPORTANT:
      Add this state near the beginning of your HomePage() function,
      before its return statement:
      const [showAllGallery, setShowAllGallery] = useState(false);
    */}

    {(() => {
      const galleryPhotos = [
        { src: "/gallery/gaushala-cows.jpg", title: "Cows in Their Home" },
        { src: "/gallery/children-feeding-cows-1.jpg", title: "Children Feeding Cows" },
        { src: "/gallery/children-feeding-cows-2.jpg", title: "Learning Compassion" },
        { src: "/gallery/children-feeding-cows-3.jpg", title: "Offering Fresh Fodder" },
        { src: "/gallery/community-cow-care.jpg", title: "Community Cow Care" },
        { src: "/gallery/covered-cow-shelter.jpg", title: "A Safe Shelter" },
        { src: "/gallery/cow-care-ceremony.jpg", title: "Cow Care Ceremony" },
        { src: "/gallery/cow-care-ceremony-2.jpg", title: "Traditional Cow Worship" },
        { src: "/gallery/cowshed.jpg", title: "Inside the Cow Shelter" },
        { src: "/gallery/cow-shelter-interior.jpg", title: "Cow Shelter Interior" },
        { src: "/gallery/cows-in-open-pen-1.jpg", title: "Cows in the Open Pen" },
        { src: "/gallery/cows-in-tree-shade.jpg", title: "Cows Resting in the Shade" },
        { src: "/gallery/cows-under-trees.jpg", title: "Life Under the Trees" },
        { src: "/gallery/cow-worship-ceremony.jpg", title: "Cow Worship Ceremony" },
        { src: "/gallery/gaushala-visitors.jpg", title: "Gaushala Visitors" },
        { src: "/gallery/green-tree-shelter.jpg", title: "Green Surroundings" },
        { src: "/gallery/hay-bales-storage.jpg", title: "Fodder Storage" },
        { src: "/gallery/hay-storage-shelter.jpg", title: "Hay Storage Shelter" },
        { src: "/gallery/international-visitors.jpg", title: "International Visitors" },
        { src: "/gallery/large-cattle-herd.jpg", title: "Our Cattle Herd" },
        { src: "/gallery/mother-cow-and-calf.jpg", title: "Mother Cow and Calf" },
        { src: "/gallery/schoolchildren-feeding-cows.jpg", title: "Schoolchildren Feeding Cows" },
        { src: "/gallery/visitors-at-gaushala.jpg", title: "Visitors at Gaushala" },
        { src: "/gallery/white-cows-shelter.jpg", title: "White Cows in the Shelter" },
      ];

      return (
        <>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {galleryPhotos
              .slice(0, showAllGallery ? galleryPhotos.length : 5)
              .map((photo, index) => (
                <div
                  key={`${photo.src}-${index}`}
                  className={`group relative overflow-hidden rounded-2xl border border-[#D1E5AB] bg-white shadow-sm ${
                    !showAllGallery && index === 0
                      ? "lg:col-span-2 lg:row-span-2 lg:min-h-[420px]"
                      : "h-64"
                  }`}
                >
                  <img
                    src={photo.src}
                    alt={photo.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                  <h3 className="absolute bottom-0 left-0 p-5 text-lg font-semibold text-white">
                    {photo.title}
                  </h3>
                </div>
              ))}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setShowAllGallery((previous) => !previous)}
              className="rounded-full border border-[#388C5B] px-7 py-3 font-semibold text-[#174B35] transition hover:bg-[#388C5B] hover:text-white"
            >
              {showAllGallery ? "Show Less ↑" : "View Full Gallery →"}
            </button>
          </div>
        </>
      );
    })()}
  </div>
</section>


        {/* CONTACT US */}

        <section
          id="contact"
          className="scroll-mt-24 bg-[#F8FBF2] px-5 py-16 sm:px-10 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <div className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.3fr]">
              {/* CONTACT DETAILS */}

              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-[#388C5B]">
                  Contact Us
                </p>

                <h2 className="mt-3 text-4xl font-bold text-[#174B35]">
                  Get in Touch
                </h2>

                <p className="mt-4 leading-7 text-[#55705D]">
                  Whether you want to donate, volunteer, visit the
                  Gaushala, or simply learn more about cow care,
                  we are here for you.
                </p>

                <div className="mt-8 space-y-4">
                  <div className="flex gap-4 rounded-2xl border border-[#D1E5AB] bg-white p-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F0F7E8] text-xl">
                      📍
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#55705D]">
                        Gaushala Address
                      </p>

                      <p className="mt-2 font-semibold text-[#174B35]">
                        Pinjrapole Gaushala
                      </p>

                      <p className="text-sm leading-6 text-[#55705D]">
                        Jaipur, Rajasthan, India
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 rounded-2xl border border-[#D1E5AB] bg-white p-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F0F7E8] text-xl">
                      📞
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#55705D]">
                        Phone
                      </p>

                      <a
                        href="tel:+919829064734"
                        className="mt-2 block font-semibold text-[#388C5B] hover:underline"
                      >
                        +91 9829064734
                      </a>

                      <p className="mt-1 text-sm text-[#55705D]">
                        Daily: 6:00 AM – 8:00 PM
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 rounded-2xl border border-[#D1E5AB] bg-white p-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F0F7E8] text-xl">
                      📧
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#55705D]">
                        Email
                      </p>

                      <a
                        href="mailto:pinjrapolegaushala@gmail.com"
                        className="mt-2 block break-all font-semibold text-[#388C5B] hover:underline"
                      >
                        pinjrapolegaushala@gmail.com
                      </a>

                      <p className="mt-1 text-sm text-[#55705D]">
                        Contact us for assistance and enquiries.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#D1E5AB] bg-[#E8F2D8] p-5">
                    <p className="font-semibold text-[#174B35]">
                      🕒 Gaushala Timings
                    </p>

                    <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
                      <span className="text-[#55705D]">
                        Visiting Hours
                      </span>

                      <span className="font-semibold text-[#388C5B]">
                        6:00 AM to 8:00 PM
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CONTACT FORM */}

              <div className="rounded-3xl border border-[#D1E5AB] bg-white p-5 shadow-sm sm:p-8">
                <h3 className="text-2xl font-bold text-[#174B35]">
                  Send Us a Message
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#55705D]">
                  Have a question, want to visit, or need help with
                  your donation? Fill in the form below.
                </p>

                <form
                  className="mt-7 space-y-5"
                  onSubmit={async (event) => {
                    event.preventDefault();

                    const form = event.currentTarget;
                    const data = new FormData(form);

                    const name = String(data.get("name") || "").trim();
                    const phone = String(data.get("phone") || "").trim();
                    const email = String(data.get("email") || "").trim();
                    const reason = String(data.get("reason") || "").trim();
                    const message = String(data.get("message") || "").trim();

                    if (!supabase) {
                      alert("The contact form is not connected to Supabase. Please try again later.");
                      return;
                    }

                    try {
                      // contact_id must be 10 characters or fewer in this database.
                      const contactId = `CT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

                      const { error: contactError } = await supabase
                        .from("contacts")
                        .insert({
                          contact_id: contactId,
                          name,
                          contact_type: "Website Enquiry",
                          mobile: phone,
                          email: email || null,
                        });

                      if (contactError) throw contactError;

                      const { error: feedbackError } = await supabase
                        .from("feedback")
                        .insert({
                          contact_id: contactId,
                          feedback_type: reason,
                          message,
                          received_at: new Date().toISOString(),
                          status: "Open",
                        });

                      if (feedbackError) {
                        // Remove the contact record if its feedback could not be saved.
                        await supabase
                          .from("contacts")
                          .delete()
                          .eq("contact_id", contactId);
                        throw feedbackError;
                      }

                      alert("Thank you! Your message has been submitted successfully.");
                      form.reset();
                    } catch (error) {
                      console.error("Contact form submission failed:", error);
                      alert(`Could not submit your message: ${error.message || "Unknown error"}`);
                    }
                  }}
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#55705D]"
                      >
                        Full Name *
                      </label>

                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        placeholder="Full Name"
                        className="w-full rounded-xl border border-[#D1E5AB] bg-[#F8FBF2] px-4 py-3 outline-none focus:border-[#388C5B] focus:ring-2 focus:ring-[#388C5B]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#55705D]"
                      >
                        Phone Number *
                      </label>

                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        required
                        pattern="[0-9+() -]{8,20}"
                        placeholder="Phone Number"
                        className="w-full rounded-xl border border-[#D1E5AB] bg-[#F8FBF2] px-4 py-3 outline-none focus:border-[#388C5B] focus:ring-2 focus:ring-[#388C5B]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#55705D]"
                    >
                      Email Address (Optional)
                    </label>

                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      placeholder="you@email.com"
                      className="w-full rounded-xl border border-[#D1E5AB] bg-[#F8FBF2] px-4 py-3 outline-none focus:border-[#388C5B] focus:ring-2 focus:ring-[#388C5B]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-reason"
                      className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#55705D]"
                    >
                      Reason for Contact *
                    </label>

                    <select
                      id="contact-reason"
                      name="reason"
                      required
                      defaultValue=""
                      className="w-full rounded-xl border border-[#D1E5AB] bg-[#F8FBF2] px-4 py-3 outline-none focus:border-[#388C5B] focus:ring-2 focus:ring-[#388C5B]/20"
                    >
                      <option value="" disabled>
                        — Select a reason —
                      </option>

                      <option value="Donation Enquiry">
                        Donation Enquiry
                      </option>

                      <option value="Volunteering">
                        Volunteering
                      </option>

                      <option value="Visit the Gaushala">
                        Visit the Gaushala
                      </option>

                      <option value="Cow Care">Cow Care</option>

                      <option value="Product Enquiry">
                        Product Enquiry
                      </option>

                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#55705D]"
                    >
                      Your Message *
                    </label>

                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      rows={5}
                      placeholder="Tell us how we can help you..."
                      className="w-full resize-y rounded-xl border border-[#D1E5AB] bg-[#F8FBF2] px-4 py-3 outline-none focus:border-[#388C5B] focus:ring-2 focus:ring-[#388C5B]/20"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#388C5B] px-5 py-4 font-bold text-white transition hover:bg-[#174B35]"
                  >
                    ✉️ Send Message
                  </button>

                  <p className="text-center text-xs text-[#55705D]">
                    Submitting opens your default email application
                    with your message prepared.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

// --------------------------------------------------
// DONATION OPTIONS
// --------------------------------------------------

const donationOptions = [
  {
    id: "gud",
    category: "JAGGERY DONATION",
    title: "Donate jaggery for cow care",
    amount: 50,
    unit: "per kg",
  },
  {
    id: "roti",
    category: "BREAD DONATION",
    title: "Contribute toward bread for cows",
    amount: 5,
    unit: "per piece",
  },
  {
    id: "chaara-day",
    category: "FEED DONATION",
    title: "Provide food for one cow for one day",
    amount: 51,
  },
  {
    id: "chaara-week",
    category: "FEED DONATION",
    title: "Provide feed for one cow for one week",
    amount: 501,
  },
  {
    id: "gau-puja",
    category: "COW BLESSING CEREMONY",
    title: "Traditional cow blessing ceremony at the shelter",
    amount: 3100,
  },
  {
    id: "gau-puja-pandit",
    category: "COW BLESSING CEREMONY",
    title: "Cow blessing ceremony with a priest",
    amount: 5100,
  },
  {
    id: "adoption",
    category: "COW SPONSORSHIP",
    title: "Sponsor a cow for one year",
    amount: 5100,
  },
  {
    id: "medical",
    category: "MEDICAL CARE KIT",
    title: "Fund one medical kit for treatment",
    amount: 2100,
  },
  {
    id: "grassam",
    category: "FEED ALL COWS",
    title: "Feed all 3000 cows today",
    amount: 251000,
  },
  {
    id: "custom",
    category: "CUSTOM DONATION",
    title: "Donate any amount you choose",
    amount: 0,
  },
];

// --------------------------------------------------
// DONATION PAGE
// --------------------------------------------------


function DonationPage() {
  const [selectedDonation, setSelectedDonation] =
    useState("chaara-day");

  const [customAmount, setCustomAmount] = useState("501");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const selectedOption =
    donationOptions.find(
      (option) => option.id === selectedDonation
    ) || donationOptions[2];

  const donationAmount =
    selectedDonation === "custom"
      ? Math.max(0, Number(customAmount) || 0)
      : selectedOption.amount;

  async function saveDonation() {
    if (!supabase) {
      setMessage("Supabase is not configured.");
      return;
    }

    if (!Number.isFinite(donationAmount) || donationAmount < 1) {
      setMessage("Please enter a valid donation amount.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setMessage("Please sign in before making a donation.");
        return;
      }

      // Confirm that the signed-in customer has a profile.
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("profile_id")
        .eq("profile_id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profile) {
        throw new Error(
          "Your customer profile was not found. Please contact support."
        );
      }

      // Keep the ID within 10 characters: SDV- plus 6 digits.
      // Retry with a new ID if a duplicate already exists.
      let saved = false;
      let lastError = null;

      for (let attempt = 0; attempt < 3; attempt++) {
        const entryId =
          "SDV-" +
          Math.floor(100000 + Math.random() * 900000).toString();

        const { error } = await supabase
          .from("seva_donations_visits")
          .insert({
            entry_id: entryId,
            profile_id: profile.profile_id,
            entry_type: "Donation",
            purpose: selectedOption.title,
            start_date: new Date().toISOString().slice(0, 10),
            group_size: 1,
            amount: donationAmount,
            payment_mode: "Pending",
            status: "Pending",
          });

        if (!error) {
          saved = true;
          break;
        }

        lastError = error;

        // Retry only if the entry ID already exists.
        if (error.code !== "23505") {
          throw error;
        }
      }

      if (!saved) {
        throw lastError || new Error("Could not save the donation.");
      }

      setMessage(
        `Your donation request of ₹${donationAmount.toLocaleString(
          "en-IN"
        )} has been saved. Its payment status is Pending. No payment has been taken. Please contact the Gaushala to arrange payment.`
      );
    } catch (error) {
      console.error("Donation save failed:", error);
      setMessage(
        `Could not save your donation: ${
          error.message || "Unknown error"
        }`
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <main className="min-h-screen bg-[#F8FBF2] text-[#24180F]">
        <section className="bg-gradient-to-r from-[#388C5B] via-[#246B46] to-[#174B35] px-5 py-8 text-white sm:px-10">
          <div className="mx-auto max-w-7xl">
            <p className="text-3xl font-bold sm:text-4xl">
              Your Donation Makes a Difference
            </p>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/85 sm:text-base">
              Choose a donation option and save your donation request.
            </p>
          </div>
        </section>

        <div className="border-b border-[#D1E5AB] bg-[#F8FBF2] px-5 py-4 sm:px-10">
          <div className="mx-auto flex max-w-7xl items-center gap-3 text-xs sm:gap-6 sm:text-sm">
            <div className="flex items-center gap-2 font-semibold text-[#388C5B]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#388C5B] text-white">
                1
              </span>
              <span>Choose a Donation</span>
            </div>
            <div className="h-px flex-1 bg-[#D1E5AB]" />
            <div className="flex items-center gap-2 text-[#55705D]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#D1E5AB] bg-white">
                2
              </span>
              <span>Payment</span>
            </div>
            <div className="h-px flex-1 bg-[#D1E5AB]" />
            <div className="flex items-center gap-2 text-[#55705D]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#D1E5AB] bg-white">
                3
              </span>
              <span>Complete</span>
            </div>
          </div>
        </div>

        <div className="mx-auto grid max-w-7xl gap-5 px-5 py-8 sm:px-10 lg:grid-cols-[minmax(0,1fr)_250px]">
          <section className="rounded-2xl border border-[#D1E5AB] bg-white p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F2D8] text-xl">
                🙏
              </span>
              <div>
                <h1 className="text-xl font-bold text-[#174B35]">
                  Choose a Donation
                </h1>
                <p className="mt-1 text-xs text-[#55705D]">
                  Select the type of donation you wish to make.
                </p>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {donationOptions.map((option) => {
                const isSelected = selectedDonation === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setSelectedDonation(option.id);
                      setMessage("");
                    }}
                    className={`relative min-h-[82px] rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? "border-[#388C5B] bg-[#F0F7E8] ring-1 ring-[#388C5B]"
                        : "border-[#D1E5AB] bg-white hover:border-[#388C5B]"
                    }`}
                    aria-pressed={isSelected}
                  >
                    {isSelected && (
                      <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#388C5B] text-xs font-bold text-white">
                        ✓
                      </span>
                    )}

                    <p className="pr-6 text-[10px] font-bold tracking-wide text-[#388C5B]">
                      {option.category}
                    </p>
                    <p className="mt-1 pr-3 text-xs text-[#4C3828]">
                      {option.title}
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#174B35]">
                      {option.id === "custom"
                        ? "Choose your amount"
                        : `₹${option.amount.toLocaleString("en-IN")}${
                            option.unit ? ` ${option.unit}` : ""
                          }`}
                    </p>
                  </button>
                );
              })}
            </div>

            {selectedDonation === "custom" && (
              <div className="mt-5 max-w-sm">
                <label
                  htmlFor="custom-donation"
                  className="mb-2 block text-sm font-semibold text-[#355C45]"
                >
                  Enter your donation amount (₹)
                </label>
                <input
                  id="custom-donation"
                  type="number"
                  min="1"
                  step="1"
                  value={customAmount}
                  onChange={(event) => {
                    setCustomAmount(event.target.value);
                    setMessage("");
                  }}
                  placeholder="Enter amount"
                  className="w-full rounded-xl border border-[#C7DDB0] px-4 py-3 outline-none focus:border-[#388C5B]"
                />
              </div>
            )}
          </section>

          <aside className="space-y-3">
            <section className="rounded-2xl border border-[#D1E5AB] bg-white p-5">
              <h2 className="font-bold text-[#174B35]">
                Your Donation Summary
              </h2>
              <p className="mt-4 text-[10px] font-bold tracking-wide text-[#388C5B]">
                ✳ {selectedOption.category}
              </p>
              <p className="mt-1 text-xs text-[#4C3828]">
                {selectedOption.title}
              </p>
              <div className="mt-4 flex justify-between border-t border-[#D1E5AB] pt-3 text-xs text-[#55705D]">
                <span>Donation Amount</span>
                <span className="font-semibold text-[#24180F]">
                  ₹{donationAmount.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#D1E5AB] pt-3">
                <span className="text-sm font-semibold">
                  Total Donation
                </span>
                <span className="text-xl font-bold text-[#388C5B]">
                  ₹{donationAmount.toLocaleString("en-IN")}
                </span>
              </div>
            </section>

            <section className="rounded-2xl border border-[#D1E5AB] bg-[#F0F7E8] p-4">
              <h2 className="font-bold text-[#174B35]">Your Impact</h2>
              <ul className="mt-3 space-y-2 text-xs leading-5 text-[#55705D]">
                <li>✓ Supports food and care for cows.</li>
                <li>✓ Helps provide clean water and shelter.</li>
                <li>✓ Supports the shelter's day-to-day needs.</li>
              </ul>
            </section>

            <section className="rounded-2xl border border-[#D1E5AB] bg-[#E8F2D8] p-4 text-center">
              <p className="text-2xl">📞</p>
              <p className="mt-2 text-xs text-[#55705D]">
                Need help with your donation?
              </p>
              <a
                href="tel:+919829064734"
                className="mt-1 block font-bold text-[#174B35]"
              >
                +91 9829064734
              </a>
              <p className="mt-1 text-[10px] text-[#55705D]">
                Daily: 6:00 AM – 8:00 PM
              </p>
            </section>
          </aside>
        </div>

        <section className="mx-auto max-w-7xl px-5 pb-8 sm:px-10">
          <div className="rounded-2xl border border-[#D1E5AB] bg-white p-4 sm:p-5">
            <button
              type="button"
              disabled={saving || donationAmount < 1}
              onClick={saveDonation}
              className="w-full rounded-xl bg-[#388C5B] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#174B35] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Saving Donation..."
                : `Save Donation Request — ₹${donationAmount.toLocaleString("en-IN")}`}
            </button>

            <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[10px] text-[#55705D]">
              <span>🔒 Donation request</span>
              <span>♥ Supporting cow care</span>
            </div>

            {message && (
              <p
                role="status"
                className="mt-4 break-words rounded-xl border border-[#D1E5AB] bg-[#F0F7E8] p-4 text-sm leading-6 text-[#355C45]"
              >
                {message}
              </p>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

// --------------------------------------------------
// SHOPPING CART PAGE
// --------------------------------------------------

function CartPage({
  cart,
  updateQuantity,
  removeFromCart,
  onCheckout,
}) {
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const count = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <>
      <main className="min-h-screen bg-[#E8F2D8] px-5 py-10">
        <section className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold text-[#174B35]">
            Your Shopping Cart
          </h1>

          {cart.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-[#D1E5AB] bg-white p-8 text-center">
              <ShoppingCart
                size={42}
                className="mx-auto text-[#388C5B]"
              />

              <p className="mt-4 text-lg font-semibold text-[#174B35]">
                Your cart is empty.
              </p>

              <Link
                to="/products"
                className="mt-5 inline-block rounded-xl bg-[#388C5B] px-5 py-3 font-semibold text-white transition hover:bg-[#174B35]"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {cart.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#D1E5AB] bg-white p-4"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-24 w-24 rounded-xl object-cover"
                  />

                  <div className="min-w-32 flex-1">
                    <h2 className="font-bold text-[#174B35]">
                      {item.name}
                    </h2>

                    <p className="mt-1 text-sm text-[#55705D]">
                      ₹{item.price} / {item.unit}
                    </p>

                    <p className="mt-1 font-semibold text-[#388C5B]">
                      Subtotal: ₹{item.price * item.quantity}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name} quantity`}
                      onClick={() => updateQuantity(item.id, -1)}
                      className="rounded-lg border border-[#C7DDB0] p-2 text-[#174B35]"
                    >
                      <Minus size={16} />
                    </button>

                    <span className="min-w-5 text-center font-semibold">
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      aria-label={`Increase ${item.name} quantity`}
                      onClick={() => updateQuantity(item.id, 1)}
                      className="rounded-lg border border-[#C7DDB0] p-2 text-[#174B35]"
                    >
                      <Plus size={16} />
                    </button>

                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeFromCart(item.id)}
                      className="rounded-lg p-2 text-red-600"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </article>
              ))}

              <div className="rounded-2xl bg-[#174B35] p-6 text-white">
                <p>Total items: {count}</p>

                <p className="mt-2 text-2xl font-bold">
                  Total: ₹{total.toLocaleString("en-IN")}
                </p>

                <p className="mt-2 text-sm text-white/80">
                  Review your order and continue to checkout.
                </p>

                <button
                  type="button"
                  onClick={onCheckout}
                  className="mt-5 rounded-xl bg-[#D1E5AB] px-5 py-3 font-bold text-[#174B35] transition hover:bg-white"
                >
                  Continue to Checkout
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}

// --------------------------------------------------
// APP ROUTES AND SHARED CART STATE
// --------------------------------------------------

function AppRoutes() {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("gaushala_cart") || "[]");
    } catch {
      return [];
    }
  });

  const navigate = useNavigate();
  const [session, setSession] = useState(undefined);
  const user = session?.user ?? null;

  // Check the Supabase session and listen for login/logout.
  useEffect(() => {
    let isMounted = true;

    async function checkSession() {
      if (!supabase) {
        if (isMounted) setSession(null);
        return;
      }

      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (isMounted) {
          setSession(data.session ?? null);
        }
      } catch (error) {
        console.error("Session check failed:", error.message);

        if (isMounted) {
          setSession(null);
        }
      }
    }

    checkSession();

    let subscription;

    if (supabase) {
      const {
        data: { subscription: authSubscription },
      } = supabase.auth.onAuthStateChange((_event, newSession) => {
        if (isMounted) {
          setSession(newSession);
        }
      });

      subscription = authSubscription;
    }

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  // Save the cart locally so navigation and refreshes do not clear it.
  useEffect(() => {
    try {
      localStorage.setItem("gaushala_cart", JSON.stringify(cart));
    } catch (error) {
      console.error("Could not save cart locally:", error);
    }
  }, [cart]);

  // Load the logged-in customer's cart from Supabase.
  useEffect(() => {
    let cancelled = false;

    async function loadCart() {
      if (session === undefined) return;

      if (!supabase || !user) {
        if (!cancelled) setCart([]);
        return;
      }

      try {
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("profile_id")
          .eq("profile_id", user.id)
          .maybeSingle();

        if (profileError) throw profileError;

        if (!profile) {
          if (!cancelled) setCart([]);
          return;
        }

        const { data: rows, error: cartError } = await supabase
          .from("cart_items")
          .select("variant_id, quantity")
          .eq("profile_id", profile.profile_id);

        if (cartError) throw cartError;

        const savedCart = (rows || [])
          .map((row) => {
            const product = products.find(
              (item) => item.variantId === row.variant_id
            );

            if (!product) {
              console.warn(
                "Product variant not mapped:",
                row.variant_id
              );
              return null;
            }

            return {
              ...product,
              quantity: Number(row.quantity),
            };
          })
          .filter(Boolean);

        if (!cancelled) {
          setCart(savedCart);
        }
      } catch (error) {
        console.error("Could not load Supabase cart:", error);
      }
    }

    loadCart();

    return () => {
      cancelled = true;
    };
  }, [session, user?.id]);

  // Add a product to the logged-in customer's Supabase cart.
  async function addToCart(product) {
    try {
      if (!supabase) {
        alert("Supabase is not configured.");
        return;
      }

      if (!product.variantId) {
        alert(
          "This product is not linked to a Supabase variant yet. Please check its variant ID."
        );
        return;
      }

      const {
        data: { user: currentUser },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !currentUser) {
        alert("Please sign in before adding products to your cart.");
        navigate("/auth");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("profile_id")
        .eq("profile_id", currentUser.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profile) {
        alert("Your customer profile was not found. Please contact support.");
        return;
      }

      const { data: existingItem, error: cartError } = await supabase
        .from("cart_items")
        .select("profile_id, variant_id, quantity")
        .eq("profile_id", profile.profile_id)
        .eq("variant_id", product.variantId)
        .maybeSingle();

      if (cartError) throw cartError;

      if (existingItem) {
        const { error: updateError } = await supabase
          .from("cart_items")
          .update({
            quantity: Number(existingItem.quantity) + 1,
          })
          .eq("profile_id", profile.profile_id)
          .eq("variant_id", product.variantId);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("cart_items")
          .insert({
            profile_id: profile.profile_id,
            variant_id: product.variantId,
            quantity: 1,
            added_at: new Date().toISOString(),
          });

        if (insertError) throw insertError;
      }

      // Update the visible cart only after Supabase succeeds.
      setCart((current) => {
        const existing = current.find(
          (item) => item.id === product.id
        );

        if (existing) {
          return current.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }

        return [...current, { ...product, quantity: 1 }];
      });

      alert(`${product.name} added to cart!`);
    } catch (error) {
      console.error("Add to cart failed:", error);
      alert(`Could not add item to cart: ${error.message}`);
    }
  }

 
async function updateQuantity(id, change) {
  const item = cart.find((product) => product.id === id);
  if (!item) return;

  const newQuantity = item.quantity + change;

  try {
    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError) throw authError;
    if (!user) {
      alert("Please sign in to update your cart.");
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("profile_id")
      .eq("profile_id", user.id)
      .maybeSingle();

    if (profileError) throw profileError;
    if (!profile) throw new Error("Customer profile not found.");

    let query = supabase
      .from("cart_items")
      .delete()
      .eq("profile_id", profile.profile_id)
      .eq("variant_id", item.variantId);

    if (newQuantity > 0) {
      const { error } = await supabase
        .from("cart_items")
        .update({ quantity: newQuantity })
        .eq("profile_id", profile.profile_id)
        .eq("variant_id", item.variantId);

      if (error) throw error;
    } else {
      const { error } = await query;
      if (error) throw error;
    }

    setCart((current) =>
      current
        .map((product) =>
          product.id === id
            ? { ...product, quantity: newQuantity }
            : product
        )
        .filter((product) => product.quantity > 0)
    );
  } catch (error) {
    console.error("Failed to update cart quantity:", error);
    alert(`Could not update quantity: ${error.message}`);
  }
}


  function removeFromCart(id) {
    setCart((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // Wait until Supabase checks the current login status.
if (session === undefined) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#E8F2D8]">
      <p className="text-[#174B35]">Loading...</p>
    </main>
  );
}

// Always show Sign In / Sign Up if the customer is not logged in.
if (!session?.user) {
  return <Auth />;
}

  // Logged-in customers can access the website.
  return (
    <>
      <Header cartCount={cartCount} user={user} />

      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route
          path="/products"
          element={<ProductsPage addToCart={addToCart} />}
        />

        <Route path="/donate" element={<DonationPage />} />

        <Route
          path="/cart"
          element={
            <CartPage
              cart={cart}
              updateQuantity={updateQuantity}
              removeFromCart={removeFromCart}
              onCheckout={() =>
                navigate("/checkout", {
                  state: { cart },
                })
              }
            />
          }
        />

        <Route path="/checkout" element={<Checkout />} />
        <Route path="/my-orders" element={<MyOrders />} />

        <Route
          path="/auth"
          element={<Navigate to="/" replace />}
        />

        <Route
          path="*"
          element={
            <main className="min-h-screen bg-[#E8F2D8] p-10 text-center">
              <h1 className="text-3xl font-bold text-[#174B35]">
                Page Not Found
              </h1>

              <Link
                to="/"
                className="mt-4 inline-block text-[#388C5B] underline"
              >
                Return Home
              </Link>
            </main>
          }
        />
      </Routes>
    </>
  );
}

// --------------------------------------------------
// MAIN APP
// --------------------------------------------------

export default function App() {
  console.log("Supabase initialized:", Boolean(supabase));

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}