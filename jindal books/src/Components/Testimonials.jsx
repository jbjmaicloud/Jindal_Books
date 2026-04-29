import { useState } from "react";
import "../Styles/Testimonials.css";

const testimonialsData = [
  {
    text:
      "My students were calling me to suggest good study material. I have been recommending this material for over five years and results are overwhelming.",
    name: "Teacher",
  },
  {
    text:
      "Excellent content quality and structured books helped my students gain confidence during board preparation.",
    name: "Senior Educator",
  },
];

const Testimonials = () => {
  const [index, setIndex] = useState(0);

  const prev = () => {
    setIndex(index === 0 ? testimonialsData.length - 1 : index - 1);
  };

  const next = () => {
    setIndex(index === testimonialsData.length - 1 ? 0 : index + 1);
  };

  return (
    <section className="testimonial-section">
      <div className="testimonial-overlay">
        <h2 className="section-title1">Testimonials</h2>

        <div className="testimonial-box">
          <button className="nav-btn" onClick={prev}>❮</button>

          <div className="testimonial-content">
            <p>“{testimonialsData[index].text}”</p>
            <h4>{testimonialsData[index].name}</h4>
          </div>

          <button className="nav-btn" onClick={next}>❯</button>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
