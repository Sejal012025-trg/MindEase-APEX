/**
 * LandingPage Component
 * Main landing page for APEX (Assistance Platform Enhancing X-cellence)
 * AI-powered digital mental health solution for college students
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
// Import your actual images from assets folder
import heroImage from '../assets/yash.jpg';
import logoImage from '../assets/yash2.jpg';
// Temporary placeholder images (will be replaced when you add the actual counsellor images)
const counsellorImage1 = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face';  // Michael Chen - 1.jpg
const counsellorImage2 = 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=150&h=150&fit=crop&crop=face';  // Dr. Emily Hayes - 2.jpg  
const counsellorImage3 = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face'; // Dr. Sarah Jenkins - 3.jpg
const counsellorImage4 = 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face'; // David Lee - 4.jpg

const LandingPage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  // Demo counsellors data
  const counsellors = [
    {
      name: "Dr. Emily Hayes",
      degree: "Ph.D. in Clinical Psychology",
      specialty: "Anxiety, Stress Management, CBT",
      image: counsellorImage2, // 2.jpg - older gentleman
    },
    {
      name: "Michael Chen",
      degree: "M.S., LMFT (Licensed Therapist)",
      specialty: "Relationships, Depression, Life Transitions",
      image: counsellorImage1, // 1.jpg - young man with glasses
    },
    {
      name: "Dr. Sarah Jenkins",
      degree: "Psy.D. (Doctor of Psychology)",
      specialty: "Trauma, PTSD, Mindfulness",
      image: counsellorImage3, // 3.jpg - young woman
    },
    {
      name: "David Lee",
      degree: "M.A., LCSW (Clinical Social Worker)",
      specialty: "Student Life, Habit Formation, ADHD",
      image: counsellorImage4, // 4.jpg - young man with beard
    },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission here
    console.log('Form submitted:', formData);
    // Reset form
    setFormData({ name: '', email: '', message: '' });
    alert('Thank you for your message! We will get back to you soon.');
  };

  return (
    <div className="text-gray-900 bg-white">
      {/* Sticky Navbar */}
      <nav className="sticky top-0 z-50 bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Brand Logo */}
            <div className="flex-shrink-0">
              <a href="#" className="flex items-center hover:opacity-80 transition-opacity">
                <img 
                  src={logoImage} 
                  alt="APEX Logo" 
                  className="h-16 w-auto border-4 border-black rounded-lg"
                />
              </a>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-8">
                <a
                  href="#"
                  className="text-gray-800 hover:text-green-600 px-3 py-2 text-lg font-medium transition-colors uppercase tracking-wide"
                >
                  Home
                </a>
                <a
                  href="#about"
                  className="text-gray-800 hover:text-green-600 px-3 py-2 text-lg font-medium transition-colors uppercase tracking-wide"
                >
                  About
                </a>
                <a
                  href="#services"
                  className="text-gray-800 hover:text-green-600 px-3 py-2 text-lg font-medium transition-colors uppercase tracking-wide"
                >
                  Services
                </a>
                <a
                  href="/register"
                  className="text-gray-800 hover:text-green-600 px-3 py-2 text-lg font-medium transition-colors uppercase tracking-wide"
                >
                  Register Now
                </a>
                <a
                  href="#contact"
                  className="text-gray-800 hover:text-green-600 px-3 py-2 text-lg font-medium transition-colors uppercase tracking-wide"
                >
                  Contact
                </a>
                <Link
                  to="/login"
                  className="bg-blue-600 text-white px-5 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors uppercase tracking-wide"
                >
                  Login
                </Link>
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-800 hover:text-green-600 inline-flex items-center justify-center p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-inset focus:ring-green-500"
              >
                <svg
                  className="h-6 w-6"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  {isMenuOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile Navigation Menu */}
          {isMenuOpen && (
            <div className="md:hidden">
              <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                <a
                  href="#"
                  onClick={() => setIsMenuOpen(false)}
                  className="text-gray-800 hover:text-green-600 block px-3 py-2 text-base font-medium transition-colors uppercase tracking-wide"
                >
                  Home
                </a>
                <a
                  href="#about"
                  onClick={() => setIsMenuOpen(false)}
                  className="text-gray-800 hover:text-green-600 block px-3 py-2 text-base font-medium transition-colors uppercase tracking-wide"
                >
                  About
                </a>
                <a
                  href="#services"
                  onClick={() => setIsMenuOpen(false)}
                  className="text-gray-800 hover:text-green-600 block px-3 py-2 text-base font-medium transition-colors uppercase tracking-wide"
                >
                  Services
                </a>
                <a
                  href="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="text-gray-800 hover:text-green-600 block px-3 py-2 text-base font-medium transition-colors uppercase tracking-wide"
                >
                  Register Now
                </a>
                <a
                  href="#contact"
                  onClick={() => setIsMenuOpen(false)}
                  className="text-gray-800 hover:text-green-600 block px-3 py-2 text-base font-medium transition-colors uppercase tracking-wide"
                >
                  Contact
                </a>
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="bg-blue-600 text-white block px-3 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors uppercase tracking-wide"
                >
                  Login
                </Link>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-sky-200 via-white to-sky-300 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="md:grid grid-cols-2 gap-8 items-start">
            {/* Left Column - Content */}
            <div className="text-center mb-8 md:mb-0">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-6 leading-tight">
                Unleash Your Full Potential! Hit Your APEX.
              </h1>
              <p className="text-lg md:text-xl text-gray-700 mb-8 leading-relaxed">
                Don't just survive—thrive! Get instant, smart, 24/7 support for your mind and your goals. 
                Get solution-oriented, AI-driven support anytime you need it. 100% confidential.
              </p>
              <div className="flex justify-center space-x-4">
                <Link
                  to="/chat"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition-colors duration-200 inline-block shadow-lg hover:shadow-xl"
                >
                  Get Started Now
                </Link>
                <Link
                  to="/register"
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition-colors duration-200 inline-block shadow-lg hover:shadow-xl"
                >
                  Create Account
                </Link>
              </div>
            </div>

            {/* Right Column - Image */}
            <div className="flex justify-center md:justify-end items-start">
              <img 
                src={heroImage} 
                alt="APEX Hero" 
                className="w-full h-auto max-w-md rounded-lg shadow-xl border-4 border-sky-200/30 mt-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              About APEX
            </h2>
            <p className="text-xl text-blue-700 font-medium mb-8">
              We Work Differently to Keep Your Mind Safe
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Mental Wellness Card */}
            <div className="bg-white rounded-lg shadow-lg p-8 text-center hover:shadow-xl transition-shadow duration-200">
              <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 hover:rotate-360 transition-transform duration-500">
                <div className="text-4xl">🧠</div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Mental Wellness
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Supporting mental health is not a choice but a necessity; it's our responsibility to 
                protect the intricate balance of mind that sustains us and helps us thrive in life.
              </p>
            </div>

            {/* AI Support Card */}
            <div className="bg-white rounded-lg shadow-lg p-8 text-center hover:shadow-xl transition-shadow duration-200">
              <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 hover:rotate-360 transition-transform duration-500">
                <div className="text-4xl">🤖</div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                AI-Powered Support
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Providing intelligent support is not just about technology; it's about preserving the 
                delicate balance of mental health and ensuring sustainable wellbeing for all students.
              </p>
            </div>

            {/* 24/7 Care Card */}
            <div className="bg-white rounded-lg shadow-lg p-8 text-center hover:shadow-xl transition-shadow duration-200">
              <div className="bg-purple-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 hover:rotate-360 transition-transform duration-500">
                <div className="text-4xl">🌱</div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                24/7 Growth Support
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Supporting personal growth is not merely an act of care; it is an investment in the 
                future of mental wellness, as every step nurtures resilience and emotional strength.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              How We Help
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Service 1 */}
            <div className="text-center p-8">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 hover:text-blue-500 transition-colors duration-300">
                Accessible Support
              </h3>
              <p className="text-gray-600 leading-relaxed hover:text-blue-400 transition-colors duration-300">
                24/7 AI-powered assistance, available whenever you need it. No appointments necessary, no waiting lists - just immediate support when you need it most.
              </p>
            </div>

            {/* Service 2 */}
            <div className="text-center p-8">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 hover:text-blue-500 transition-colors duration-300">
                Stigma-Free Zone
              </h3>
              <p className="text-gray-600 leading-relaxed hover:text-blue-400 transition-colors duration-300">
                A safe and anonymous space to discuss your well-being. Break down barriers and seek help without fear of judgment or social stigma.
              </p>
            </div>

            {/* Service 3 */}
            <div className="text-center p-8">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 hover:text-blue-500 transition-colors duration-300">
                Guaranteed Confidentiality
              </h3>
              <p className="text-gray-600 leading-relaxed hover:text-blue-400 transition-colors duration-300">
                Your privacy is our priority. Talk freely without fear. All conversations are encrypted and protected by strict privacy protocols.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Meet Our Counsellors Section */}
      <section id="counsellors" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Meet Our Counsellors
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Get support from licensed and experienced professionals who understand your journey.
            </p>
          </div>

          {/* Counsellors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {counsellors.map((counsellor, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-lg text-center p-6 hover:shadow-xl transition-shadow duration-300 flex flex-col h-full"
              >
                {/* Counsellor Profile Image */}
                <img
                  src={counsellor.image}
                  alt={counsellor.name}
                  className="w-32 h-32 rounded-full object-cover mx-auto mb-4 border-4 border-blue-100 shadow-lg"
                />

                {/* Counsellor Info - Takes up available space */}
                <div className="flex-grow">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">
                    {counsellor.name}
                  </h3>
                  <p className="text-sm text-gray-500 mb-2">
                    {counsellor.degree}
                  </p>
                  <p className="text-base text-gray-700 mb-4">
                    {counsellor.specialty}
                  </p>
                </div>

                {/* Book Session Button - Always at bottom */}
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors duration-200 w-full mt-auto">
                  Book Session
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <section id="contact" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Get in Touch
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Have questions about APEX? Want to learn more about our services? 
              We'd love to hear from you.
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <form onSubmit={handleSubmit} className="bg-gray-50 rounded-lg p-8 shadow-lg">
              <div className="mb-6">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Your full name"
                />
              </div>

              <div className="mb-6">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="your.email@example.com"
                />
              </div>

              <div className="mb-6">
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows={5}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors resize-vertical"
                  placeholder="Tell us how we can help you..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
              >
                Submit
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400 mb-4">APEX</div>
            <p className="text-gray-400 mb-4">
              Assistance Platform Enhancing X-cellence
            </p>
            <p className="text-sm text-gray-500">
              © 2024 APEX. All rights reserved. | Empowering student mental health through AI.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;