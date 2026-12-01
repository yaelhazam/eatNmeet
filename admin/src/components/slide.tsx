import { useState, useEffect } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import '../styles/index.css'; 
import '../styles/slider.css';
import React from 'react';

export default function Slide() {
  const [, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prevSlide) => (prevSlide + 1) % totalSlides);
    }, 10000); 
    return () => clearInterval(interval);
  }, []);

  const totalSlides = 12; 

  const settings = {
    dots: true,
    infinite: true,
    speed: 1000,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 10000,
    beforeChange: (_oldIndex: any, newIndex: any) => setCurrentSlide(newIndex),
    responsive: [
      {
        breakpoint: 768, 
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }
    ]
  };

  // Array of text content for each slide
  const slideTexts = [
    'Welcome to Eat N Meet! A revolutionary social platform connecting people through a love of food.',
    'Join events based on your interests, like Italian night, sushi party, or a picnic with global cuisine.',
    'Host guests for home-cooked meals, enjoy new flavors, and make new friends.'
  ];

  return (
    <>
      <Slider {...settings}>
        {[...Array(totalSlides).keys()].map((index) => (
          <div key={index} className="slider-container">
            {/* Image for each slide */}
            <img
              src={`../src/images/slide/${index + 1}.jpg`}
              alt={`Slide ${index + 1}`}
              width={1000}
              height={500}
            />
            <div className="slide-text">
              <h2>{slideTexts[index]}</h2>
            </div>
          </div>
        ))}
      </Slider>
    </>
  );
}
