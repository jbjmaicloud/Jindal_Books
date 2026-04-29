import { useState } from "react";
import styles from "../Styles/RequestBook.module.css";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";


const RequestBook = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    bookTitle: "",
    publisher: "",
    author: "",
    className: "",
  });

  useEffect(() => {

const savedData =
sessionStorage.getItem("requestBookForm");

if(savedData){

setFormData(JSON.parse(savedData));

}

}, []);

useEffect(() => {

const successFlag =
sessionStorage.getItem("requestSentSuccess");

if(successFlag){

setShowSuccessPopup(true);

sessionStorage.removeItem("requestSentSuccess");

}

}, []);

useEffect(() => {

return () => {

sessionStorage.removeItem("requestBookForm");

};

}, []);

  const [errors, setErrors] = useState({});
const [showSuccessPopup,setShowSuccessPopup]=useState(false);
const [isSubmitting, setIsSubmitting] = useState(false);

const navigate = useNavigate();
const handleChange = (e) => {

const { name, value } = e.target;

let updatedValue = value;
let errorMsg = "";

/* NAME VALIDATION */

if(name === "name"){

updatedValue = value.replace(/[^A-Za-z\s]/g,"");

if(value !== updatedValue)
errorMsg="Enter valid name";

}

/* AUTHOR VALIDATION */

if(name === "author"){

updatedValue = value.replace(/[^A-Za-z\s]/g,"");

if(value !== updatedValue)
errorMsg="Enter valid Author name";

}

/* PUBLISHER VALIDATION */

if(name === "publisher"){

updatedValue = value.replace(/[^A-Za-z\s]/g,"");

if(value !== updatedValue)
errorMsg="Enter valid Publisher name";

}


if(name === "bookTitle"){

updatedValue = value.replace(/[^A-Za-z\s]/g,"");

if(value !== updatedValue)
errorMsg="Enter valid Book title ";

}

/* CLASS VALIDATION */

if(name === "className"){

updatedValue = value.replace(/[^A-Za-z0-9\s]/g,"");

if(value !== updatedValue)
errorMsg="Only letters and numbers allowed";

}

/* MOBILE VALIDATION */

if(name === "mobile"){

updatedValue = value.replace(/\D/g,"");

if(updatedValue.startsWith("0"))
updatedValue = updatedValue.substring(1);

if(updatedValue.length > 10)
updatedValue = updatedValue.slice(0,10);

if(value !== updatedValue)
errorMsg="Enter valid mobile number";

}

/* EMAIL BASIC VALIDATION */

/* EMAIL PRODUCTION VALIDATION */

if(name === "email"){

const emailRegex =
/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

/* remove spaces automatically */

updatedValue = value.replace(/\s/g,"");

/* max length check */

if(updatedValue.length > 50){

errorMsg="Email cannot exceed 50 characters";

}

/* multiple @ check */

else if((updatedValue.match(/@/g)||[]).length > 1){

errorMsg="Email cannot contain multiple @ symbols";

}

/* format validation */

else if(updatedValue && !emailRegex.test(updatedValue)){

errorMsg="Enter valid email (example: name@gmail.com)";

}

}

setFormData({
...formData,
[name]: updatedValue
});

setIsSubmitting(false);

setErrors({
...errors,
[name]: errorMsg
});

};

 const validate = () => {

let newErrors = {};

if(!formData.name)
newErrors.name="Name is compulsory";

if(!formData.email)
newErrors.email="Email is compulsory";

if(!formData.mobile)
newErrors.mobile="Mobile number is compulsory";

if(!formData.bookTitle)
newErrors.bookTitle="Book title is compulsory";

if(!formData.publisher)
newErrors.publisher="Publisher is compulsory";

if(!formData.author)
newErrors.author="Author is compulsory";

if(!formData.className)
newErrors.className="Class is compulsory";

setErrors(newErrors);

return Object.keys(newErrors).length===0;

};


const handleSubmit = async (e) => {
  e.preventDefault();

  if (isSubmitting) return;

  const userId = localStorage.getItem("userId");

  if (!userId) {

    sessionStorage.setItem(
      "requestBookForm",
      JSON.stringify(formData)
    );

    localStorage.setItem(
      "redirectAfterLogin",
      "/request-book"
    );

    alert("Please login first to request a book.");

    navigate("/user-login");

    return;
  }

  if (!validate()) return;

  setIsSubmitting(true);

  try {

    const res = await fetch(
      "https://api.mahayashada.org/api/requestbook",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userId,
          ...formData
        })
      }
    );

    const data = await res.json();

    if (res.ok) {

      setShowSuccessPopup(true);

      resetForm();

    } else {

      alert(data.message);

      setIsSubmitting(false);
    }

  } catch (error) {

    alert("Something went wrong");

    setIsSubmitting(false);
  }
};


 const resetForm = () => {

  sessionStorage.removeItem("requestBookForm");

  setFormData({
    name:"",
    email:"",
    mobile:"",
    bookTitle:"",
    publisher:"",
    author:"",
    className:""
  });

  setErrors({});

  setIsSubmitting(true); // keep button disabled after success
};

  return (
    <section className={styles.requestPage}>
      <div className={styles.container}>
        <h1>Request Your Book</h1>
        <p className={styles.subtitle}>
          We are sorry you did not find your book on our website.
          Please fill the form below and we will arrange it for you.
        </p>

{Object.keys(errors).length>0 &&

<div className={styles.globalError}>
All fields are compulsory
</div>

}

        <form className={styles.form} onSubmit={handleSubmit}>
          {[
            { label: "Name", name: "name" },
            { label: "E-Mail", name: "email", type: "email" },
            { label: "Mobile", name: "mobile" },
            { label: "Book Title", name: "bookTitle" },
            { label: "Publisher", name: "publisher" },
            { label: "Author", name: "author" },
            { label: "Class", name: "className" },
          ].map((field) => (
            <div key={field.name} className={styles.field}>
              <label>
                {field.label} <span>*</span>
              </label>
              <input
type={field.type || "text"}
name={field.name}
value={formData[field.name]}
onChange={handleChange}
onBlur={(e)=>{

if(e.target.name==="email"){

if(!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(e.target.value)){

setErrors(prev=>({
...prev,
email:"Enter valid email address"
}

));

}

}

}}
/>
              {errors[field.name] && (
                <small className={styles.error}>
                  {errors[field.name]}
                </small>
              )}
            </div>
          ))}

         <button
  type="submit"
  className={styles.submitBtn}
  disabled={isSubmitting}
  style={{
    opacity: isSubmitting ? 0.6 : 1,
    cursor: isSubmitting ? "not-allowed" : "pointer"
  }}
>
  {isSubmitting ? "Sending..." : "Submit"}
</button>
        </form>
      </div>

  {/* ================= POPUP ================= */}
{showSuccessPopup && (

<div className={styles.successOverlay}>

<div className={styles.successPopup}>

<button
className={styles.closeBtn}
onClick={()=>setShowSuccessPopup(false)}
>
✖
</button>

<div className={styles.successIcon}>
✓
</div>

<h2>Your request sent successfully</h2>

<p>We will contact you soon.</p>

</div>

</div>

)}

    
      
        
    
    </section>
  );
};

export default RequestBook;
