import "../Styles/ServicesSection.css";

const ServicesSection = () => {
  return (
    <section className="services-section">
      {/* LEFT ORANGE */}
      <div className="services-left">
        <h2>Our Services</h2>
        <span className="line"></span>

        <p>
          We provide high-quality study materials and books to help students succeed in school and competitive exams.
        </p>

        <button className="read-btn">READ MORE</button>
      </div>

      {/* RIGHT BLUE */}
      <div className="services-right">
        <div className="services-overlay">
          <div className="services-grid">
            <div className="service-item">
              <img src="/icons/combo.png" alt="Transit Visa" />
              <h4>Combo Packs & Exam Bundles</h4>
              <p>
                Special combo packs covering full syllabus + practice + mock tests at discounted prices
              </p>

            </div>

            <div className="service-item">
              <img src="/icons/price.png" alt="Student Visa" />
              <h4>Affordable Pricing & Offers</h4>
              <p>
                We offer transparent pricing, regular discounts, combo packs, and special offers to make quality education affordable for everyone
              </p>
            </div>

            <div className="service-item">
             
               <img src="/icons/fast.png" alt="Business Visa" />
              <h4>Fast & Reliable Book Delivery</h4>
              <p>
                Enjoy quick, safe, and reliable doorstep delivery of books with proper packaging and easy order tracking
              </p>
            </div>

            <div className="service-item">
              <img src="/icons/paper.png" alt="Tourist Visa" />
              <h4>Sample Papers & Mock Tests</h4>
              <p>
                Board-style and entrance exam–oriented sample papers with answer keys for real exam practice
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
