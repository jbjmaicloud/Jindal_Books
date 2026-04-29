import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "../Styles/AdminBooksData.module.css";

const AdminBooksData = () => {
const navigate = useNavigate();
  const [books,setBooks] = useState([]);

  useEffect(()=>{

    fetch("https://api.mahayashada.org/api/books")
      .then(res=>res.json())
      .then(data=>{
        setBooks(data);
      });

  },[]);

  return(

    <div className={styles.wrapper}>
      <div className={styles.titleRow}>
      
      <span
      className={styles.backArrow}
      onClick={()=>navigate(-1)}
      >
      ←
      </span>
      <button
      className={styles.backBtn}
      onClick={()=>navigate(-1)}
      >
      Back
      </button>
      <h2 className={styles.title}>
        All Books Database
      </h2>
      </div>
      

      <div className={styles.tableWrapper}>

      <table className={styles.table}>

        <thead>
          <tr>
            <th>ID</th>
            <th>Image</th>
            <th>Name</th>
            <th>Author</th>
<th>Book Set</th>  
            <th>Stock</th>
            <th>Discount</th>
            <th>Price</th>
          </tr>
        </thead>

        <tbody>

{books.map(book=>(
<tr key={book.id}>

<td>{book.id}</td>

<td>
<img
className={styles.image}
src={`https://api.mahayashada.org/uploads/books/${book.image}`}
alt={book.name}
/>
</td>

<td>
<Link
to={`/book/${book.id}`}
className={styles.bookLink}
>
{book.name}
</Link>
</td>

<td>{book.author || "-"}</td>

<td>{book.book_set || "-"}</td>
<td
style={{
color:
book.quantity <= 5
? "red"
: book.quantity <= 10
? "orange"
: "black",
fontWeight: book.quantity <= 10 ? "600" : "normal"
}}
>
{book.quantity}

{book.quantity <= 5 && " ⚠️"}
{book.quantity > 5 && book.quantity <= 10 && " ⚡"}

</td>
<td>{book.off_percent ? `${book.off_percent}%` : "0%"}</td>
<td>₹ {book.price}</td>

</tr>
))}

</tbody>

      </table>

      </div>

    </div>

  )

}

export default AdminBooksData;