import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import styles from "../Styles/AdminEditProduct.module.css";

export default function AdminEditProduct() {
  const { type, id } = useParams();
  const navigate = useNavigate();
  const adminId = sessionStorage.getItem("adminId");

  const [formData, setFormData] = useState({});
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    if (!adminId) {
      navigate("/");
      return;
    }

    const url =
      type === "item"
        ? `https://api.mahayashada.org/api/stationery/item/${id}`
        : `https://api.mahayashada.org/api/books/${id}`;

    fetch(url)
      .then(res => res.json())
      .then(data => setFormData(data || {}));
  }, [id, type]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImage = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleSave = async () => {
      const url =
  type === "item"
    ? `https://api.mahayashada.org/api/stationery/update/${id}`
    : `https://api.mahayashada.org/api/books/update/${id}`;

    const form = new FormData();

    Object.keys(formData).forEach((key) => {

if (key === "book_set") {

  let value = formData[key] || "";

  value = value.replace(/sets?/gi, "").trim();

  form.append(key, value);

}
  else if (key !== "image") {

  const value = formData[key];

  if (value === "" || value === null || value === undefined) {
    form.append(key, "");
  } else {
    form.append(key, value);
  }

}

});

    if (imageFile) {
      form.append("image", imageFile);
    }

    await fetch(url, {
      method: "PUT",
      body: form
    });

    alert("Updated Successfully");
    navigate(-1);
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
       <div className={styles.titleRow}>

<span
className={styles.backArrow}
onClick={() => navigate(-1)}
>
←
</span>

<button
className={styles.backBtn}
onClick={() => navigate(-1)}
>
Back
</button>

<h2 className={styles.title}>Edit Product</h2>

</div>

        <div className={styles.formGrid}>
          {Object.keys(formData)
           .filter(
  (key) =>
    key !== "image" &&
    key !== "created_at" &&
    key !== "id" &&
    key !== "rating_count"
)
            .map((key) => {

              // 🔥 SPECIAL HANDLING FOR CATEGORY
              if (key === "category") {
                const categoryOptions = [
                  "jee",
                  "neet",
                  "competitive",
                  "class-11",
                  "class-12",
                  "foundation",
                  "pyq",
                  "test-papers",
                  "ncert",
                  "novels"
                ];

                const selectedCategories =
                  formData.category
                    ? formData.category.split(",")
                    : [];

                const toggleCategory = (value) => {
                  let updated;

                  if (selectedCategories.includes(value)) {
                    updated = selectedCategories.filter(
                      (c) => c !== value
                    );
                  } else {
                    updated = [...selectedCategories, value];
                  }

                  setFormData({
                    ...formData,
                    category: updated.join(",")
                  });
                };

                return (
                  <div
                    key={key}
                    className={styles.formGroup}
                    style={{ gridColumn: "span 2" }}
                  >
                    <label>Category</label>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                      {categoryOptions.map((option) => (
                        <label key={option} style={{ fontSize: 14 }}>
                          <input
                            type="checkbox"
                            checked={selectedCategories.includes(option)}
                            onChange={() => toggleCategory(option)}
                          />
                          {" "}{option}
                        </label>
                      ))}
                    </div>
                  </div>
                );
              }

              // 🔥 DEFAULT FIELD
              const field = (
                <div key={key} className={styles.formGroup}>
                  <label>{key.replace(/_/g, " ")}</label>
                  <input
                    name={key}
                    value={formData[key] ?? ""}
                    onChange={handleChange}
                  />
                </div>
              );

              // 🔥 ADD IMAGE FIELD AFTER NAME
              if (key === "name") {
                return (
                   <div key={key}>
                    {field}

                    <div className={styles.formGroup}>
                      <label>Current Image</label>

                      {formData.image && (
  <img
    src={`https://api.mahayashada.org/uploads/${type === "item" ? "items" : "books"}/${formData.image}?t=${Date.now()}`}
    alt=""
    style={{ width: 80, marginBottom: 10 }}
  />
)}

                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImage}
                      />
                         </div>
    </div>
  );
}
              return field;
            })}
        </div>

        <div className={styles.actions}>
          <button
            className={styles.saveBtn}
            onClick={handleSave}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}