import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, X, Droplet, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth, ROLE_DASHBOARD_MAP } from '../context/AuthContext';

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [showDropdown, setShowDropdown] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [mobileRegisterOpen, setMobileRegisterOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isRegisterActive = location.pathname.startsWith('/register');

  useEffect(() => {
    setShowDropdown(false);
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinkClass = (active) =>
    `relative font-medium text-base transition-colors ${
      active
        ? 'text-[#500732] after:absolute after:-bottom-1.5 after:left-0 after:w-full after:h-[2px] after:bg-[#8B1538]'
        : 'text-gray-900 hover:text-[#8B1538]'
    }`;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Blood-drop Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="w-10 h-10 rounded-xl burgundy-gradient flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Droplet className="w-5 h-5 text-white fill-white" />
            </span>
            <span className="font-heading font-bold text-xl tracking-tight text-[#500732]">
              Blood<span className="text-[#A8174E]">Donor</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-10">
            <Link to="/" className={navLinkClass(location.pathname === '/')}>
              Home
            </Link>
            <Link to="/about" className={navLinkClass(location.pathname === '/about')}>
              About Us
            </Link>
            <Link to="/findblood" className={navLinkClass(location.pathname === '/findblood')}>
              Find Blood
            </Link>

            {/* Register Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setShowDropdown((prev) => !prev)}
                className={`flex items-center gap-1.5 ${navLinkClass(isRegisterActive)}`}
                aria-expanded={showDropdown}
                aria-haspopup="true"
              >
                <span>Register</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    showDropdown ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showDropdown && (
                <div className="absolute top-full right-0 mt-3 w-52 bg-white border border-gray-100 rounded-xl shadow-xl py-2 z-50">
                  <Link
                    to="/register/donor"
                    className="block px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-[#500732]/5 hover:text-[#500732] transition-colors"
                  >
                    As a Donor
                  </Link>
                  <Link
                    to="/register/receiver"
                    className="block px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-[#500732]/5 hover:text-[#500732] transition-colors"
                  >
                    As a Receiver
                  </Link>
                  <Link
                    to="/register/organization"
                    className="block px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-[#500732]/5 hover:text-[#500732] transition-colors"
                  >
                    As an Organization
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Desktop Auth CTA */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to={ROLE_DASHBOARD_MAP[user.role] || '/'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg burgundy-gradient text-white font-medium text-sm shadow-sm hover:opacity-95 transition-opacity"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center px-9 py-2.5 border-2 border-gray-900 text-gray-900 rounded-lg hover:bg-gray-900 hover:text-white transition-colors duration-200 font-medium text-base"
              >
                Log In
              </Link>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-gray-800 hover:bg-gray-100 focus:outline-none"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Collapsible Navigation */}
        {isMenuOpen && (
          <div className="md:hidden pb-5 pt-2 border-t border-gray-100 space-y-2">
            <Link
              to="/"
              className="block px-3 py-2.5 rounded-lg font-medium text-gray-900 hover:bg-gray-50"
            >
              Home
            </Link>
            <Link
              to="/about"
              className="block px-3 py-2.5 rounded-lg font-medium text-gray-900 hover:bg-gray-50"
            >
              About Us
            </Link>
            <Link
              to="/findblood"
              className="block px-3 py-2.5 rounded-lg font-medium text-gray-900 hover:bg-gray-50"
            >
              Find Blood
            </Link>

            <div>
              <button
                type="button"
                onClick={() => setMobileRegisterOpen((prev) => !prev)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-medium text-gray-900 hover:bg-gray-50"
              >
                <span>Register</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    mobileRegisterOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {mobileRegisterOpen && (
                <div className="pl-6 space-y-1 mt-1">
                  <Link
                    to="/register/donor"
                    className="block px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
                  >
                    As a Donor
                  </Link>
                  <Link
                    to="/register/receiver"
                    className="block px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
                  >
                    As a Receiver
                  </Link>
                  <Link
                    to="/register/organization"
                    className="block px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
                  >
                    As an Organization
                  </Link>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-gray-100 flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    to={ROLE_DASHBOARD_MAP[user.role] || '/'}
                    className="w-full text-center px-4 py-2.5 rounded-lg burgundy-gradient text-white font-medium"
                  >
                    Go to Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-center px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium"
                  >
                    Log Out
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="w-full text-center px-4 py-2.5 border-2 border-gray-900 text-gray-900 rounded-lg font-medium hover:bg-gray-900 hover:text-white transition-colors"
                >
                  Log In
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
