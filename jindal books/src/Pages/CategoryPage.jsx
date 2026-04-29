import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ProductSection from "../Components/ProductSection";

const categoryTitles = {
 "foundation": "Foundation Material",
 "competitive": "Competitive Exam Books",
  "test-papers": "Test Papers",
  "pyq": "Previous Year Questions",
  "stationery": "Stationery",
  "table-lamps": "Table Lamps",
  "clocks": "Clocks",
  "ncert": "NCERT Books",
  "novels": "Novels",
  "non-academic": "Non Academic Books",
  "jee": "JEE Books",
  "neet": "NEET Books",
};

const CategoryPage = () => {
  const { category } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    fetch(`https://api.mahayashada.org/api/books/search/${category}`)
      .then(res => res.json())
      .then(data => {
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Category fetch error:", err);
        setProducts([]);
        setLoading(false);
      });
  }, [category]);

  if (loading) {
    return <h2 style={{ textAlign: "center", margin: "40px 0" }}>Loading...</h2>;
  }

  return (
    <ProductSection
      title={categoryTitles[category] || "Books"}
      products={products}
    />
  );
};

export default CategoryPage;
