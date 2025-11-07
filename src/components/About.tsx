import React from "react";
import doctorImg from "../assets/photo2.png"; // optional image

const About = () => {
  return (
    <section
      id="about"
      className="relative py-16 px-6 md:px-16 lg:px-24 bg-gray-100 flex flex-col md:flex-row items-center md:items-start justify-between"
    >
      {/* Left Image */}
      <div className="w-full md:w-1/2 flex justify-center md:justify-start mb-10 md:mb-0">
        <div className="relative">
          <div className="absolute -z-10 w-72 h-72 bg-blue-50 rounded-full blur-3xl opacity-40 top-10 left-10"></div>
          <img
            src={doctorImg}
            alt="Prof. Dr. Santosh Kumar Dash"
            className="rounded-3xl shadow-xl w-72 md:w-96 object-cover"
          />
        </div>
      </div>

      {/* Right Text */}
      <div className="w-full md:w-1/2 text-center md:text-left">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
          About Prof. Dr. Santosh Kumar Dash
        </h2>
        <h3 className="text-blue-600 text-xl font-semibold mb-2">
          Professor & Head of Department of Neurology
        </h3>
        <p className="text-gray-700 text-lg md:text-xl leading-relaxed mb-4">
          Kalinga Institute of Medical Sciences (KIMS)
        </p>
        <p className="text-gray-600 text-base md:text-lg leading-relaxed">
          With over <strong>11 years of clinical excellence</strong>, Dr. Dash
          has been a guiding force in neurological care, research, and teaching.
          His dedication to patient well-being and his passion for advancing
          neurological science make him one of the most respected experts in the
          field.
        </p>
      </div>
    </section>
  );
};

export default About;
