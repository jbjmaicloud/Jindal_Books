import "../Styles/ReasonsToFollow.css";

const ReasonsToFollow = () => {
  return (
    <section className="reasons-section">
      <h2 className="section-title">Why Buy Study Material From Us</h2>

      <div className="reasons-grid">
        {/* Schools */}
        <div
          className="reason-card"
          style={{ backgroundImage: "url(/images/book.jpg)" }}
        >
          <div className="card-overlay">
            <img
               src="/icons/book.png"
              alt="Schools"
              className="reason-icon"
            />
            <h4>Study Books Available</h4>
            <p>22,000+</p>
          </div>
        </div>

        {/* Cities */}
        <div
          className="reason-card"
          style={{ backgroundImage: "url(/images/happy.jpg)" }}
        >
          <div className="card-overlay">
            <img
              src="/icons/happy.png"
              alt="Students"
              className="reason-icon"
            />
            <h4>Happy Learners</h4>
            <p>1000 +</p>
          </div>
          
        </div>

        {/* Students */}
        <div
          className="reason-card"
          style={{ backgroundImage: "url(/images/student.jpg)" }}
        >
          <div className="card-overlay">
            <img
            src="/icons/student.png"
              alt="Cities"
              className="reason-icon"
            />
            <h4>Students</h4>
            <p>800+</p>
          </div>
        </div>

        {/* Bookseller */}
        <div
          className="reason-card"
          style={{ backgroundImage: "url(/images/year.jpg)" }}
        >
          <div className="card-overlay">
            <img
              src="/icons/review.png"
              alt="Bookseller"
              className="reason-icon"
            />
            <h4>Years Experience</h4>
            <p>10+</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReasonsToFollow;
