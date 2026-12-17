import { Link } from 'react-router-dom';
import { GraduationCap, Leaf, ShieldCheck, ArrowRight, Recycle } from 'lucide-react';

export default function LoginSelectionPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e8f5e9] via-[#f5faf5] to-[#c8e6c9] flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <div className="text-center">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2e7d32] text-white shadow-lg">
            <Leaf className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Welcome to <span className="text-[#2e7d32]">EcoSwap</span>
          </h1>
          <p className="mt-2 text-base text-gray-600 max-w-xl mx-auto">
            Your sustainable college campus marketplace. Choose your portal below to buy, sell, swap, and donate items with Eco Credits.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Link
            to="/login/student"
            className="eco-card group flex flex-col justify-between p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#2e7d32]/40 hover:shadow-xl"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#2e7d32]">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-gray-900">
                Campus Student Portal
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                Sign in with your verified college email or create a new student account to receive 500 starting Eco Credits.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#2e7d32] group-hover:translate-x-1 transition-transform">
              Enter Student Portal
              <ArrowRight className="h-4 w-4" />
            </div>
          </Link>

          <Link
            to="/login/admin"
            className="eco-card group flex flex-col justify-between p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#2e7d32]/40 hover:shadow-xl"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-[#1b5e20]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-gray-900">
                Admin Login
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                Access EcoSwap Administration to moderate campus listings, resolve Lost &amp; Found reports, and monitor student credits.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#1b5e20] group-hover:translate-x-1 transition-transform">
              Open Admin Login
              <ArrowRight className="h-4 w-4" />
            </div>
          </Link>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs font-medium text-gray-500">
          <Recycle className="h-4 w-4 text-[#2e7d32]" />
          <span>Verified Campus Community • Zero Cash Needed • Circular Sustainability</span>
        </div>
      </div>
    </div>
  );
}
