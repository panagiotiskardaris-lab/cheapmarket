import { FormEvent, useRef, useState } from "react";
import { ArrowDown, BadgeEuro, Search, ShoppingBasket } from "lucide-react";
import { availablePrices, retailerName, searchProducts } from "./api";
import type { Product } from "./types";

const money = new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR" });

function formatDate(value?: string | null) {
  if (!value) return "Πρόσφατη καταχώριση";
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? "Πρόσφατη καταχώριση" : `Ενημέρωση ${new Intl.DateTimeFormat("el-GR", { dateStyle: "medium" }).format(date)}`;
}

function ProductCard({ product }: { product: Product }) {
  const prices = availablePrices(product);
  if (!prices.length) return null;
  const cheapest = prices[0];
  const saving = prices.length > 1 ? (prices.at(-1)?.price ?? 0) - (cheapest.price ?? 0) : 0;

  return (
    <article className="product-card">
      <div className="product-head">
        <div className="product-image">
          {product.image_url ? <img src={product.image_url} alt="" loading="lazy" /> : <ShoppingBasket aria-hidden="true" />}
        </div>
        <div>
          <p className="eyebrow">{product.brand || product.category || "Προϊόν"}</p>
          <h2>{product.name}</h2>
          {product.unit_quantity && <p className="unit">{product.unit_quantity} {product.unit || ""}</p>}
        </div>
      </div>

      <div className="best-price">
        <span>Χαμηλότερη τιμή</span>
        <strong>{money.format(cheapest.price!)}</strong>
        <b>{retailerName(cheapest)}</b>
        {saving > 0.009 && <small>Έως {money.format(saving)} φθηνότερα</small>}
      </div>

      <details>
        <summary>Σύγκριση {prices.length} {prices.length === 1 ? "καταστήματος" : "καταστημάτων"} <ArrowDown size={17} /></summary>
        <ol className="price-list">
          {prices.map((price, index) => (
            <li key={`${price.retailer}-${index}`}>
              <span><b>{retailerName(price)}</b><small>{formatDate(price.last_updated)}</small></span>
              <span className="amount">{money.format(price.price!)}{price.price_normalized ? <small>{money.format(price.price_normalized)} / μονάδα</small> : null}</span>
            </li>
          ))}
        </ol>
      </details>
    </article>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const controller = useRef<AbortController | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const clean = query.trim();
    if (clean.length < 2) {
      setError("Γράψε τουλάχιστον 2 χαρακτήρες.");
      return;
    }
    controller.current?.abort();
    controller.current = new AbortController();
    setLoading(true);
    setError("");
    setSearched(clean);
    try {
      setProducts(await searchProducts(clean, controller.current.signal));
    } catch (reason) {
      if (reason instanceof Error && reason.name !== "AbortError") setError(reason.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="/cheapmarket/" aria-label="CheapMarket αρχική"><BadgeEuro /> cheapmarket</a>
        <a className="source" href="https://posokanei.gov.gr" target="_blank" rel="noreferrer">Δεδομένα: PosoKanei.gov.gr</a>
      </header>

      <section className="search-zone">
        <div className="intro">
          <p className="kicker">Πριν το βάλεις στο καλάθι</p>
          <h1>Βρες πού κοστίζει <em>λιγότερο.</em></h1>
          <p>Αναζήτησε ένα συγκεκριμένο προϊόν και σύγκρινε τις διαθέσιμες τιμές του, χωρίς εγγραφή.</p>
        </div>
        <form onSubmit={submit} role="search">
          <Search aria-hidden="true" />
          <label className="sr-only" htmlFor="product-search">Αναζήτηση προϊόντος</label>
          <input id="product-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="π.χ. γάλα 1 λίτρο, καφές, μακαρόνια…" autoComplete="off" />
          <button disabled={loading}>{loading ? "Αναζήτηση…" : "Βρες τιμές"}</button>
        </form>
        <p className="hint">Οι τιμές είναι ενημερωτικές· επιβεβαίωσέ τες στο κατάστημα πριν την αγορά.</p>
      </section>

      <section className="results" aria-live="polite" aria-busy={loading}>
        {error && <div className="notice error">{error}</div>}
        {loading && <div className="loader"><span />Αναζητούμε τις καλύτερες διαθέσιμες τιμές…</div>}
        {!loading && searched && !error && (
          <div className="result-heading"><p>Αποτελέσματα για</p><h2>«{searched}»</h2><span>{products.length} προϊόντα</span></div>
        )}
        {!loading && searched && !error && products.length === 0 && <div className="notice">Δεν βρέθηκε προϊόν. Δοκίμασε πιο γενική ονομασία ή διαφορετική ορθογραφία.</div>}
        <div className="grid">{products.map((product) => <ProductCard product={product} key={product.id} />)}</div>
      </section>
    </main>
  );
}
