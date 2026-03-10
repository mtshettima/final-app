import React from "react";

const ContactUs = () => {
  return (
    <div className="p-6 md:p-10 bg-gray-50 min-h-screen">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-900">Contact Us</h1>
        <p className="text-gray-600 mt-1">
          We’d love to hear from you. Reach out anytime.
        </p>
      </div>

      {/* Contact Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {/* Email */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold mb-2">Email</h3>
          <p className="text-gray-600 text-sm">
            info@truckie.co.ng
          </p>
        </div>

        {/* Phone */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold mb-2">Phone</h3>
          <p className="text-gray-600 text-sm">
            +234 806 963 5408
          </p>
          <p className="text-gray-600 text-sm">
            +234 810 762 4787
          </p>
        </div>

        {/* Address */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold mb-2">Office Address</h3>
          <p className="text-gray-600 text-sm leading-relaxed">
            No 1 & 2A Assurance Plaza,<br />
            Old GRA Gombole Road,<br />
            Maiduguri, Nigeria
          </p>
        </div>

        {/* Social */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold mb-3">Social Media</h3>
          <div className="flex flex-col space-y-2">
            <a
              href="https://wa.me/2348069635408"
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-600 hover:underline text-sm font-medium"
            >
              WhatsApp Chat
            </a>
            <a
              href="https://instagram.com/truckie"
              target="_blank"
              rel="noopener noreferrer"
              className="text-pink-600 hover:underline text-sm font-medium"
            >
              Instagram @Truckie
            </a>
          </div>
        </div>
      </div>

      {/* Contact Form */}
      <div className="bg-white rounded-xl border border-gray-200 p-8 max-w-3xl">
        <h2 className="text-xl font-semibold mb-6">Send Us a Message</h2>

        <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-1">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Your name"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">
              Subject
            </label>
            <input
              type="text"
              placeholder="How can we help?"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">
              Message
            </label>
            <textarea
              rows="5"
              placeholder="Write your message here..."
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="button"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
            >
              Send Message
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactUs;