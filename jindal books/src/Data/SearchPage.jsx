import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import ProductSection from "../Components/ProductSection";

const SearchPage = () => {
  const { keyword } = useParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!keyword) return;

    setLoading(true);
    setError("");

    fetch(
      `https://api.mahayashada.org/api/books/search/${encodeURIComponent(keyword)}`
    )
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch search results");
        }
        return res.json();
      })
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Search error:", err);
        setError("Something went wrong. Please try again.");
        setProducts([]);
        setLoading(false);
      });
  }, [keyword]);

  if (loading) {
    return (
      <h2 style={{ textAlign: "center", margin: "40px 0" }}>
        Searching...
      </h2>
    );
  }

  if (error) {
    return (
      <h2 style={{ textAlign: "center", margin: "40px 0", color: "red" }}>
        {error}
      </h2>
    );
  }

 if (!products.length) {
  return (
    <h2
      style={{
        textAlign: "center",
        margin: "40px 0",
        color: "#444"
      }}
    >
      No results found
    </h2>
  );
}

return (
  <ProductSection
    title={`Search Results for "${keyword}"`}
    products={products}
  />
);
};

export default SearchPage;