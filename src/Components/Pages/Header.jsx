import wah from "../../Icons/WAHICON.png";
import { useLocation, Link } from "react-router-dom";

function Header() {
  const location = useLocation();

  const excludedPaths = [
    "/",
    "/admin-dashboard",
    "/account-management",
    "/file-management",
  ];
  if (excludedPaths.includes(location.pathname)) {
    return null;
  }

  return (
    <nav className="bg-[var(--color-primary)] h-20 md:h-28 flex items-center shadow-md z-50">
      <div className="container mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 md:gap-5 overflow-hidden">
          <Link
            to="/home"
            className="flex-shrink-0 transition-transform hover:scale-105"
          >
            <img
              src={wah}
              alt="WAH Logo"
              className="w-12 sm:w-16 md:w-20 lg:w-24 h-auto object-contain"
            />
          </Link>

          <div className="flex-1 min-w-0">
            <h1 className="text-[var(--color-white)] font-[var(--font-display)] font-bold leading-none tracking-tight text-sm sm:text-lg md:text-xl lg:text-2xl">
              WIRELESS ACCESS FOR HEALTH
              <span className="block md:inline-block text-[0.65em] uppercase font-normal tracking-widest mt-1 md:mt-0 md:ml-2">
                Evaluation.
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4 md:gap-8">
          <Link
            to="/home"
            className="flex items-center gap-2 md:gap-3 cursor-pointer group flex-shrink-0"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 group-hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all duration-300">
              <svg
                className="w-6 h-6 md:w-7 md:h-7"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
            </div>
            <span className="hidden sm:block font-semibold text-white/90 group-hover:text-white transition-colors">
              Home
            </span>
          </Link>

          <Link
            to="/account"
            className="flex items-center gap-2 md:gap-3 cursor-pointer group flex-shrink-0"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 group-hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all duration-300">
              <svg
                className="w-6 h-6 md:w-7 md:h-7"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <span className="hidden sm:block font-semibold text-white/90 group-hover:text-white transition-colors">
              Account
            </span>
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Header;
