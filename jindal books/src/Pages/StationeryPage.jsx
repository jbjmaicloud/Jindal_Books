import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import ProductSection from "../Components/ProductSection";
import "../Styles/StationeryPage.css";

const StationeryPage = () => {
  const { type, brand } = useParams();

  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);

  /* ============================================
     FETCH BRANDS
  ============================================ */
  useEffect(() => {
    fetch(`https://api.mahayashada.org/api/stationery/brands/${type}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setBrands(data.data);
        } else {
          setBrands([]);
        }
      })
      .catch(err => {
        console.error("Brand fetch error:", err);
        setBrands([]);
      });
  }, [type]);

  /* ============================================
     FETCH PRODUCTS
  ============================================ */
  useEffect(() => {

    const selectedBrand = brand ? brand : "all";

    let url = "";

    if (type === "all") {
      url = `https://api.mahayashada.org/api/stationery/all`;
    } else {
      url = `https://api.mahayashada.org/api/stationery/products/${type}/${selectedBrand}`;
    }

    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setProducts(data.data);
        } else {
          setProducts([]);
        }
      })
      .catch(err => {
        console.error("Product fetch error:", err);
        setProducts([]);
      });

  }, [type, brand]);

  /* ============================================
     FORMAT PRODUCTS (FIXED)
  ============================================ */

  const formattedProducts = products.map(product => ({
  id: product.id,

  // REQUIRED for cart API
  product_id: product.id,

  // REQUIRED so backend selects items table
  product_type: "item",

  name: product.name || product.item_type,

  price: Number(product.price) || 0,

  off_percent: Number(product.discount) || 0,

  brand: product.brand || "",

  // REQUIRED so ProductSection detects stationery item
  main_category: "Stationery",

  sub_category: product.sub_category || "",

  quantity: Number(product.quantity) || 0,

  image: product.image || "",

  rating: Number(product.rating) || 0
}));

  return (
    <div className="stationeryPage">

      {/* ================= BRAND ROW ================= */}
      {brands.length > 0 && (
        <div className="brandRow">

          <Link
            to={`/stationery/${type}`}
            className={!brand ? "brandBtn active" : "brandBtn"}
          >
            All
          </Link>

          {brands.map(b => (
            <Link
              key={b.toLowerCase()}
              to={`/stationery/${type}/${b.toLowerCase()}`}
              className={
                brand === b.toLowerCase()
                  ? "brandBtn active"
                  : "brandBtn"
              }
            >
              {b}
            </Link>
          ))}

        </div>
      )}

      {/* ================= PRODUCTS ================= */}
      <ProductSection
        title="Products"
        products={formattedProducts}
        viewMoreLink={`/stationery/${type}`}
      />

    </div>
  );
};

export default StationeryPage;