import { useState, useEffect, useRef } from "react";
import styles from "../Styles/carousel.module.css";
import { useNavigate } from "react-router-dom";

const slides = [
  {
    title: "Crack Class 10 Boards with Vedantu’s Sample Papers!",
    points: [
      "Strictly as per Latest CBSE Pattern (2025)",
      "33 Questions Across 5 Sections (A–E)",
      "Includes MCQs, Case Studies & Long Answers",
    ],
    bg: "linear-gradient(90deg, #08ffc1, #450e50)",
    images: [
      "/carousel/math.jpg",
      "/carousel/science.jpg",
      "/carousel/history.jpg",
      "/carousel/english.webp",
    ],
  },
  {
    title: "Master NEET 2026 with Vedantu’s Advance Series!",
    points: [
      "Expert-Curated Books",
      "Assertion-Reason & Graph Based Questions",
      "Conceptual + Numerical Practice",
    ],
    bg: "linear-gradient(90deg, #f50e81, #070b42)",
    images: [
      "/carousel/neet1.png",
      "/carousel/neet2.png",
      "/carousel/neet3.png",
      "/carousel/neet4.png",
    ],
  },
  {
    title: "SEHSS Made Simple – Learn with Vedantu",
    points: [
      "Curated by Expert Teachers",
      "Aligned with Latest SEHSS Pattern",
      "1400+ MCQs & MSQs",
    ],
    bg: "linear-gradient(90deg, #d6fd47, #a0420c)",
    images: [
      "/carousel/neet3.png",
      "/carousel/neet4.png",
      "/carousel/neet4.png",
    ],
  },
  {
    title: "Vedantu JEE Tatva Books",
    points: [
      "10,000+ Practice Questions",
      "Video + PDF Solutions",
      "QR Code Enabled Learning",
    ],
    bg: "linear-gradient(90deg, #018dd3, #153b03)",
    images: [
      "/carousel/book8.jpg",
      "/carousel/book9.jpg",
      "/carousel/book10.jpg",
    ],
  },
  {
    title: "Crack NEET with Vedantu’s Tatva Books",
    points: [
      "Concept Strengthening",
      "Advanced Problem Solving",
      "Trusted by Toppers",
    ],
    bg: "linear-gradient(90deg, #21df6a, #062930)",
    images: [
      "/carousel/book5.jpg",
      "/carousel/book6.jpg",
      "/carousel/book7.jpg",
    ],
  },
  {
    title: "Challenge 100 – Ace CBSE Class 10 with PYQs!",
    points: [
      "Chapter-wise PYQs",
      "CBSE Pattern Aligned",
      "Optimized for Time Management",
    ],
    bg: "linear-gradient(90deg, #eb0c7b, #36042b)",
    images: [
      "/carousel/book1.png",
      "/carousel/book2.png",
      "/carousel/book3.png",
      "/carousel/book4.png",
    ],
  },
];

export default function Carousel() {
  const navigate = useNavigate();
  const sliderRef = useRef(null);

  const [index, setIndex] = useState(1);
  const [transition, setTransition] = useState(true);

  const extendedSlides = [
    slides[slides.length - 1],
    ...slides,
    slides[0],
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => prev + 1);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const slider = sliderRef.current;

    if (index === slides.length + 1) {
      setTimeout(() => {
        setTransition(false);
        setIndex(1);
      }, 800);
    }

    if (index === 0) {
      setTimeout(() => {
        setTransition(false);
        setIndex(slides.length);
      }, 800);
    }

    setTimeout(() => {
      setTransition(true);
    }, 50);
  }, [index]);

  return (
    <>
      <div className={styles.marquee}>
        <p>
          USE CODE VEDANTU10 AT CHECKOUT TO GET 5% OFF ON YOUR FIRST PURCHASE
        </p>
      </div>

      <section className={styles.carousel}>
        <div
          ref={sliderRef}
          className={styles.slider}
          style={{
            transform: `translateX(-${index * 100}%)`,
            transition: transition ? "transform 0.8s ease-in-out" : "none",
          }}
        >
          {extendedSlides.map((slide, slideIndex) => (
            <div
              key={slideIndex}
              className={styles.slide}
              style={{ background: slide.bg }}
            >
              <div className={styles.container}>
                <div className={styles.left}>
                  <h1>{slide.title}</h1>
                  <ul>
                    {slide.points.map((item, i) => (
                      <li key={i}>⭐ {item}</li>
                    ))}
                  </ul>
                  <button
                    className={styles.btn}
                  >
                    Buy Now
                  </button>
                </div>

                <div
                  className={`${styles.right} ${
                    slide.images.length === 3
                      ? styles.threeImages
                      : ""
                  }`}
                >
                  {slide.images.map((img, i) => (
                    <img src={img} key={i} alt="book" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.dots}>
          {slides.map((_, i) => (
            <span
              key={i}
              className={
                i === (index - 1 + slides.length) % slides.length
                  ? styles.active
                  : ""
              }
              onClick={() => setIndex(i + 1)}
            />
          ))}
        </div>
      </section>
    </>
  );
}