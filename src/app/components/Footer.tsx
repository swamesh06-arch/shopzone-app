import { Link } from "react-router";
import { Facebook, Twitter, Instagram, Youtube, ArrowUp, Phone, Mail, MapPin } from "lucide-react";

export function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="bg-[#131921] text-white mt-auto">
      {/* Back to top */}
      <button
        onClick={scrollToTop}
        className="w-full bg-[#37475A] hover:bg-[#485769] py-3 text-sm text-center transition-colors flex items-center justify-center gap-2"
      >
        <ArrowUp className="h-4 w-4" />
        Back to top
      </button>

      {/* Main Footer */}
      <div className="max-w-[1400px] mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <h4 className="text-white text-sm font-bold mb-3">Get to Know Us</h4>
          <ul className="space-y-2">
            {["About ShopZone", "Careers", "Press Releases", "ShopZone Cares", "Sustainability"].map((item) => (
              <li key={item}><a href="#" className="text-[#DDD] text-xs hover:text-white hover:underline">{item}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white text-sm font-bold mb-3">Sell With Us</h4>
          <ul className="space-y-2">
            {["Sell on ShopZone", "Become a Seller", "Seller Central", "Advertise Products", "ShopZone B2B"].map((item) => (
              <li key={item}><a href="#" className="text-[#DDD] text-xs hover:text-white hover:underline">{item}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white text-sm font-bold mb-3">Payment & EMI</h4>
          <ul className="space-y-2">
            {["ShopZone Pay", "EMI Options", "Gift Cards", "No-Cost EMI", "Rewards Programme"].map((item) => (
              <li key={item}><a href="#" className="text-[#DDD] text-xs hover:text-white hover:underline">{item}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white text-sm font-bold mb-3">Help & Support</h4>
          <ul className="space-y-2">
            {["Your Account", "Your Orders", "Returns & Replacements", "Track Package", "Help Centre"].map((item) => (
              <li key={item}><a href="#" className="text-[#DDD] text-xs hover:text-white hover:underline">{item}</a></li>
            ))}
          </ul>
        </div>
      </div>

      {/* Contact Bar */}
      <div className="border-t border-[#3a4553] bg-[#0f1923]">
        <div className="max-w-[1400px] mx-auto px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex items-center gap-2 text-gray-400">
            <Phone className="h-4 w-4 text-[#FF9900] shrink-0" />
            <div>
              <p className="text-xs text-gray-500">Customer Support</p>
              <p className="text-xs text-white">1800-123-4567 (Toll Free)</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <Mail className="h-4 w-4 text-[#FF9900] shrink-0" />
            <div>
              <p className="text-xs text-gray-500">Email Us</p>
              <p className="text-xs text-white">support@shopzone.in</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <MapPin className="h-4 w-4 text-[#FF9900] shrink-0" />
            <div>
              <p className="text-xs text-gray-500">Registered Office</p>
              <p className="text-xs text-white">Bengaluru, Karnataka – 560038</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-[#3a4553]">
        <div className="max-w-[1400px] mx-auto px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1 select-none">
            <span className="text-white text-xl font-extrabold">shop</span>
            <span className="text-[#FF9900] text-xl font-extrabold">zone</span>
            <span className="text-gray-500 text-sm ml-1">electronics</span>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {["Privacy Notice", "Conditions of Use", "Cookie Settings", "Grievance Policy"].map((item) => (
              <a key={item} href="#" className="text-[#DDD] text-xs hover:text-white hover:underline">{item}</a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <a href="#" className="text-[#DDD] hover:text-white transition-colors"><Facebook className="h-5 w-5" /></a>
            <a href="#" className="text-[#DDD] hover:text-white transition-colors"><Twitter className="h-5 w-5" /></a>
            <a href="#" className="text-[#DDD] hover:text-white transition-colors"><Instagram className="h-5 w-5" /></a>
            <a href="#" className="text-[#DDD] hover:text-white transition-colors"><Youtube className="h-5 w-5" /></a>
          </div>
        </div>
        <div className="text-center py-3 text-[#888] text-xs border-t border-[#3a4553]">
          © 2026 ShopZone Electronics Pvt. Ltd. CIN: U74999KA2020PTC123456 | GSTIN: 29ABCDE1234F1Z5
        </div>
      </div>
    </footer>
  );
}
