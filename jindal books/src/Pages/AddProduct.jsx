import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../Styles/AddProduct.module.css";

export default function AddProduct() {
  const navigate = useNavigate();
  const [type, setType] = useState(null);

return (

<div className={styles.wrapper}>

{/* BACK BUTTON OUTSIDE CARD */}
<div className={styles.titleRow}>

<span
className={styles.backArrow}
onClick={() => {
  if (type) {
    setType(null);
  } else {
    navigate(-1);
  }
}}
>
←
</span>

<button
className={styles.backBtn}
onClick={() => {
  if (type) {
    setType(null);
  } else {
    navigate(-1);
  }
}}
>
Back
</button>

</div>

<div className={styles.card}>

<h2 className={styles.title}>Add New Product</h2>

{!type && (
<div className={styles.typeSelector}>

<button
className={styles.primaryBtn}
onClick={()=>setType("book")}
>
📚 Add Book
</button>

<button
className={styles.secondaryBtn}
onClick={()=>setType("item")}
>
🖊 Add Stationery
</button>

</div>
)}

{type === "book" && <BookForm />}
{type === "item" && <ItemForm />}

</div>

</div>

);

}

/* ================= BOOK FORM ================= */

function BookForm() {
 const [form, setForm] = useState({
  name: "",
  image: null,
  author: "",
  publisher: "",
  category: "",
  description: "",
  price: "",
  off_percent: "",
  rating: "",
  pages: "",
  edition: "",
  language: "",
  book_set: "",
  quantity: "",
  is_active: true
});

const [saving, setSaving] = useState(false);

 const [errors, setErrors] = useState({});

const handleChange = (e) => {
  const { name, value, type, checked } = e.target;

  const numericFields = [
    "price",
    "off_percent",
    "pages",
    "edition",
    "book_set",
    "quantity"
  ];

  if (numericFields.includes(name)) {

    if (!/^\d*$/.test(value)) {
      setErrors({
        ...errors,
        [name]: "Enter valid data"
      });
      return;
    } else {
      setErrors({
        ...errors,
        [name]: ""
      });
    }
  }

  setForm({
    ...form,
    [name]: type === "checkbox" ? checked : value
  });
};
  const handleImage = (e) => {
    setForm({
      ...form,
      image: e.target.files[0]
    });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (saving) return;

  setSaving(true);

  const formData = new FormData();

  Object.keys(form).forEach((key) => {
    if (form[key] !== null && form[key] !== "") {
      formData.append(key, form[key]);
    }
  });

  try {
    const res = await fetch(
      "https://api.mahayashada.org/api/books/add",
      {
        method: "POST",
        body: formData
      }
    );

    if (!res.ok) {
      alert("Server error while adding book");
      setSaving(false);
      return;
    }

    await res.json();

    alert("Book Added Successfully ✅");

    setSaving(false);

  } catch (err) {

    alert("Network error. Try again.");

    setSaving(false);
  }
};
  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {Object.keys(form).map((key) => {

  if (key === "rating") {
    return (
      <select
        key={key}
        name="rating"
        value={form.rating}
        onChange={handleChange}
      >
        <option value="">Select Rating</option>
        <option value="1">⭐</option>
        <option value="2">⭐⭐</option>
        <option value="3">⭐⭐⭐</option>
        <option value="4">⭐⭐⭐⭐</option>
        <option value="5">⭐⭐⭐⭐⭐</option>
      </select>
    );
  }

  if (key !== "is_active" && key !== "image") {
    return (
     <div key={key} className={styles.inputGroup}>
  <input
    type={key === "book_set" ? "number" : "text"}
    name={key}
    placeholder={key}
    value={form[key]}
    onChange={handleChange}
  />

  {errors[key] && (
    <span className={styles.error}>
      {errors[key]}
    </span>
  )}
</div>
    );
  }

  return null;
})}

      {/* IMAGE UPLOAD */}
      <input
        type="file"
        name="image"
        accept="image/*"
        onChange={handleImage}
      />

      <label className={styles.checkbox}>
        Active
        <input
          type="checkbox"
          name="is_active"
          checked={form.is_active}
          onChange={handleChange}
        />
      </label>

      <button type="submit" disabled={saving}>
  {saving ? "Saving..." : "Save Book"}
</button>
    </form>
  );
}

/* ================= ITEM FORM ================= */

function ItemForm() {
const [form, setForm] = useState({
  name: "",
  item_type: "",
  image: null,
  main_category: "Stationery",
  sub_category: "",
  brand: "",
  description: "",
  price: "",
  discount: "",
  quantity: "",
  is_active: true
});

const [saving, setSaving] = useState(false);

const [errors, setErrors] = useState({});

const handleChange = (e) => {
  const { name, value, type, checked } = e.target;

  const numericFields = [
    "price",
    "discount",
    "quantity"
  ];

  if (numericFields.includes(name)) {

    if (!/^\d*$/.test(value)) {
      setErrors({
        ...errors,
        [name]: "Enter valid data"
      });
      return;
    } else {
      setErrors({
        ...errors,
        [name]: ""
      });
    }
  }

  setForm({
    ...form,
    [name]: type === "checkbox" ? checked : value
  });
};

  const handleImage = (e) => {
    setForm({
      ...form,
      image: e.target.files[0]
    });
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  if (saving) return; // prevent double click

  setSaving(true);

  const formData = new FormData();

  Object.keys(form).forEach((key) => {
    formData.append(key, form[key]);
  });

  try {
    const res = await fetch(
      "https://api.mahayashada.org/api/stationery/add-item",
      {
        method: "POST",
        body: formData
      }
    );

    if (!res.ok) {
      alert("Failed to add item");
      setSaving(false);
      return;
    }

    await res.json();

    alert("Item Added Successfully ✅");

    setSaving(false);

  } catch (error) {

    alert("Network error. Try again.");

    setSaving(false);
  }
};


  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {Object.keys(form).map((key) =>
        key !== "is_active" && key !== "image" ? (
        <div key={key} className={styles.inputGroup}>
  <input
    type={key === "book_set" ? "number" : "text"}
    name={key}
    placeholder={key}
    value={form[key]}
    onChange={handleChange}
  />

  {errors[key] && (
    <span className={styles.error}>
      {errors[key]}
    </span>
  )}
</div>
        ) : null
      )}

      {/* IMAGE UPLOAD */}
      <input
        type="file"
        name="image"
        accept="image/*"
        onChange={handleImage}
      />

      <label className={styles.checkbox}>
        Active
        <input
          type="checkbox"
          name="is_active"
          checked={form.is_active}
          onChange={handleChange}
        />
      </label>

      <button type="submit" disabled={saving}>
  {saving ? "Saving..." : "Save Item"}
</button>
    </form>
  );
}
