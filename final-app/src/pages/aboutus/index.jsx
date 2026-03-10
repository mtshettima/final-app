import React from "react";

const AboutUs = () => {
  return (
    <div className="p-6 md:p-10 bg-gray-50 min-h-screen">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-900">About Truckie</h1>
        <p className="text-gray-600 mt-1">
          Learn more about who we are and what drives us
        </p>
      </div>

      {/* Overview Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold mb-3">Company Overview</h2>
        <p className="text-gray-600 leading-relaxed">
          Truckie is a mini truck delivery company based in Maiduguri, Nigeria.
          Founded in 2025, we help individuals and businesses move goods quickly,
          safely, and affordably across the city using reliable mini trucks and
          experienced local drivers.
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-lg mb-2">Our Mission</h3>
          <p className="text-gray-600">
            To simplify logistics in Maiduguri by providing fast, dependable,
            and affordable mini truck delivery services powered by technology
            and local expertise.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-lg mb-2">Our Vision</h3>
          <p className="text-gray-600">
            To become the most trusted mini truck delivery platform in Northern
            Nigeria and set a new standard for urban logistics.
          </p>
        </div>
      </div>

      {/* Core Values */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Our Core Values</h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: "Reliability",
              desc: "We deliver on time and keep our promises.",
            },
            {
              title: "Safety",
              desc: "Every item is handled with care and responsibility.",
            },
            {
              title: "Affordability",
              desc: "Transparent and fair pricing for everyone.",
            },
            {
              title: "Customer First",
              desc: "Your satisfaction is our top priority.",
            },
          ].map((value, index) => (
            <div
              key={index}
              className="bg-white rounded-xl border border-gray-200 p-5"
            >
              <h4 className="font-semibold mb-1">{value.title}</h4>
              <p className="text-sm text-gray-600">{value.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Founder Message */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold mb-3">Founder’s Message</h2>
        <p className="text-gray-600 italic leading-relaxed">
          “Truckie was created to solve real delivery challenges faced daily in
          Maiduguri. Our goal is simple — to make moving goods easy, reliable,
          and stress-free for everyone.”
        </p>
      </div>

      {/* CTA */}
      <div className="bg-blue-600 rounded-xl p-6 text-white flex flex-col md:flex-row items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold">Need a delivery?</h3>
          <p className="text-blue-100">
            Book a mini truck and move your goods today.
          </p>
        </div>
        <button className="mt-4 md:mt-0 bg-white text-blue-600 px-6 py-2 rounded-lg font-medium hover:bg-gray-100">
          New Booking
        </button>
      </div>
    </div>
  );
};

export default AboutUs;