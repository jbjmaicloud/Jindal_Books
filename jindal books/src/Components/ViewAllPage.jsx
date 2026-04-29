import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ProductSection from "../Components/ProductSection";

const ViewAllPage = () => {
  const { type } = useParams();
  const [books, setBooks] = useState([]);

  useEffect(() => {

    Promise.all([
      fetch("https://api.mahayashada.org/api/books").then(res => res.json()),
      fetch("https://api.mahayashada.org/api/stationery/all")
  .then(res => res.json())
  .then(data => data.data)
    ])
    .then(([booksData, itemsData]) => {

     const allProducts = [
  ...(Array.isArray(booksData)
    ? booksData.map(b => ({ ...b, product_type: "book" }))
    : []),

  ...(Array.isArray(itemsData)
    ? itemsData.map(i => ({
  ...i,

  product_id: i.id,        // REQUIRED
  product_type: "item",

  main_category: "Stationery"
}))
    : [])
];

      let filtered = [];

      if (type === "jee") {
        filtered = allProducts.filter(p =>
          p.name?.toLowerCase().includes("jee")
        );
      }

      if (type === "neet") {
        filtered = allProducts.filter(p =>
          p.name?.toLowerCase().includes("neet")
        );
      }

      if (type === "stationery") {
        filtered = allProducts.filter(p => p.main_category);
      }

      if (type === "latest") {
        filtered = [...allProducts].sort((a, b) => b.id - a.id);
      }

      setBooks(filtered);

    })
    .catch(err => {
      console.error("Fetch error:", err);
      setBooks([]);
    });

  }, [type]);

  return (
    <ProductSection
      title={`All ${type.toUpperCase()} Products`}
      products={books}
    />
  );
};

export default ViewAllPage;