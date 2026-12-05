"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

type NavItem = {
  label: string;
  href: string;
};

const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Courses", href: "/courses/air-ticketing" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Blog", href: "#blog" },
];

const courseItems = [
  {
    label: "Air Ticketing & Airline Reservation",
    href: "/courses/air-ticketing",
  },
  {
    label: "Global Visa Processing",
    href: "/courses/global-visa-processing",
  },
  {
    label: "GDS Mastery Pro",
    href: "/courses/gds-mastery-pro",
  },
  {
    label: "NDC Reservation",
    href: "/courses/ndc-reservation",
  },
  
  {
    label: "Travel Accounting",
    href: "/courses/travel-accounting",
  },
  {
    label: "Job Ready Combo",
    href: "/courses/job-ready-combo",
  },
  {
    label: "Air Ticketing Master",
    href: "/courses/air-ticketing-master",
  },
  {
    label: "Travel Industry Master",
    href: "/courses/travel-industry-master",
  },
  
  
  /*{
    label: "Explore All Courses",
    href: "/courses/explore",
  },*/
];

const aboutItems = [
  { label: "About Company", href: "/about" },
  { label: "Our Team", href: "/about/team" },
];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCoursesOpen, setIsCoursesOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const pathname = usePathname();

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsCoursesOpen(false);
    setIsAboutOpen(false);
  };

  const isItemActive = (item: NavItem) => {
    if (item.label === "Home") {
      return pathname === "/";
    }

    if (item.label === "Courses") {
      return pathname.startsWith("/courses");
    }

    if (item.label === "About Us") {
      return pathname === "/about" || pathname.startsWith("/about/");
    }

    if (item.label === "Contact") {
      return pathname === "/contact";
    }

    return false;
  };

  const isCourseActive = (href: string) => pathname === href;

  const isAboutActive = (href: string) => pathname === href;

  return (
    <header className="skyhub-header">
      <nav
        className="skyhub-header__nav"
        aria-label="Main navigation"
      >
        {/* LOGO */}
        <a
          href="/"
          className="skyhub-header__logo"
          aria-label="SkyHub Aviation Academy Home"
          onClick={closeMenu}
        >
          <img
            src="/logos/skyhub_logo.webp"
            alt="SkyHub Aviation Academy"
            width={168}
            height={45}
          />
        </a>

        {/* DESKTOP NAVIGATION */}
        <div className="skyhub-header__links">
          {navItems.map((item) => {
            const isActive = isItemActive(item);

            {/* COURSES DROPDOWN */}
            if (item.label === "Courses") {
              return (
                <div
                  key={item.label}
                  className={`skyhub-courses-dropdown ${
                    isCoursesOpen ? "is-open" : ""
                  }`}
                  onMouseEnter={() => setIsCoursesOpen(true)}
                  onMouseLeave={() => setIsCoursesOpen(false)}
                >
                  <div className="skyhub-courses-dropdown__trigger">
                    <a
                      href={item.href}
                      className={`skyhub-header__link ${
                        isActive ? "is-active" : ""
                      }`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      Courses
                    </a>

                    <button
                      type="button"
                      className="skyhub-courses-dropdown__toggle"
                      onClick={() =>
                        setIsCoursesOpen((prev) => !prev)
                      }
                      aria-label="Toggle courses menu"
                      aria-expanded={isCoursesOpen}
                    >
                      <span aria-hidden="true">
                        {isCoursesOpen ? "▴" : "▾"}
                      </span>
                    </button>
                  </div>

                  {isCoursesOpen && (
                    <div className="skyhub-courses-dropdown__menu">
                      {courseItems.map((course) => (
                        <a
                          key={course.href}
                          href={course.href}
                          className={`skyhub-courses-dropdown__item ${
                            isCourseActive(course.href)
                              ? "is-active"
                              : ""
                          }`}
                          aria-current={
                            isCourseActive(course.href)
                              ? "page"
                              : undefined
                          }
                          onClick={closeMenu}
                        >
                          {course.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            {/* ABOUT US DROPDOWN */}
            if (item.label === "About Us") {
              return (
                <div
                  key={item.label}
                  className={`skyhub-courses-dropdown ${
                    isAboutOpen ? "is-open" : ""
                  }`}
                  onMouseEnter={() => setIsAboutOpen(true)}
                  onMouseLeave={() => setIsAboutOpen(false)}
                >
                  <div className="skyhub-courses-dropdown__trigger">
                    <a
                      href="/about"
                      className={`skyhub-header__link ${
                        isActive ? "is-active" : ""
                      }`}
                      aria-current={
                        pathname === "/about" ? "page" : undefined
                      }
                    >
                      About Us
                    </a>

                    <button
                      type="button"
                      className="skyhub-courses-dropdown__toggle"
                      onClick={() =>
                        setIsAboutOpen((prev) => !prev)
                      }
                      aria-label="Toggle About Us menu"
                      aria-expanded={isAboutOpen}
                    >
                      <span aria-hidden="true">
                        {isAboutOpen ? "▴" : "▾"}
                      </span>
                    </button>
                  </div>

                  {isAboutOpen && (
                    <div className="skyhub-courses-dropdown__menu">
                      {aboutItems.map((about) => (
                        <a
                          key={about.href}
                          href={about.href}
                          className={`skyhub-courses-dropdown__item ${
                            isAboutActive(about.href)
                              ? "is-active"
                              : ""
                          }`}
                          aria-current={
                            isAboutActive(about.href)
                              ? "page"
                              : undefined
                          }
                          onClick={closeMenu}
                        >
                          {about.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            {/* OTHER NAV LINKS */}
            return (
              <a
                key={item.label}
                href={item.href}
                className={`skyhub-header__link ${
                  isActive ? "is-active" : ""
                }`}
                aria-current={isActive ? "page" : undefined}
                onClick={closeMenu}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        {/* HEADER ACTIONS */}
        <div className="skyhub-header__actions">
          <a
            href="https://skymulator.skyhubacademy.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="skyhub-header__button skyhub-header__button--simulator"
          >
            <span>Simulator</span>
            <span
              className="skyhub-header__arrow"
              aria-hidden="true"
            >
              →
            </span>
          </a>

          <a
            href="/admission"
            className="skyhub-header__button skyhub-header__button--apply"
          >
            <span>Enroll Now</span>
            <span
              className="skyhub-header__arrow"
              aria-hidden="true"
            >
              →
            </span>
          </a>

          {/* ADMIN LOGIN */}
          <a
            href="/admin/login"
            className="skyhub-header__button skyhub-header__button--login"
            aria-label="Login to admin portal"
          >
            <span>Login</span>
          </a>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            className={`skyhub-header__menu-button ${
              isMenuOpen ? "is-open" : ""
            }`}
            onClick={() => {
              setIsMenuOpen((prev) => !prev);
              setIsCoursesOpen(false);
              setIsAboutOpen(false);
            }}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="skyhub-mobile-menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>

      {/* MOBILE NAVIGATION */}
      <div
        id="skyhub-mobile-menu"
        className={`skyhub-mobile-menu ${
          isMenuOpen ? "is-open" : ""
        }`}
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
      >
        <nav
          className="skyhub-mobile-menu__links"
          aria-label="Mobile navigation"
        >
          {navItems.map((item) => {
            const isActive = isItemActive(item);

            {/* MOBILE COURSES DROPDOWN */}
            if (item.label === "Courses") {
              return (
                <div
                  key={item.label}
                  className="skyhub-mobile-courses"
                >
                  <button
                    type="button"
                    className={`skyhub-mobile-menu__link skyhub-mobile-courses__trigger ${
                      isActive ? "is-active" : ""
                    }`}
                    onClick={() =>
                      setIsCoursesOpen((prev) => !prev)
                    }
                    aria-expanded={isCoursesOpen}
                  >
                    <span>Courses</span>
                    <span aria-hidden="true">
                      {isCoursesOpen ? "−" : "+"}
                    </span>
                  </button>

                  {isCoursesOpen && (
                    <div className="skyhub-mobile-courses__list">
                      {courseItems.map((course) => (
                        <a
                          key={course.href}
                          href={course.href}
                          className={`skyhub-mobile-courses__item ${
                            isCourseActive(course.href)
                              ? "is-active"
                              : ""
                          }`}
                          onClick={closeMenu}
                          tabIndex={isMenuOpen ? 0 : -1}
                        >
                          {course.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            {/* MOBILE ABOUT US DROPDOWN */}
            if (item.label === "About Us") {
              return (
                <div
                  key={item.label}
                  className="skyhub-mobile-courses"
                >
                  <button
                    type="button"
                    className={`skyhub-mobile-menu__link skyhub-mobile-courses__trigger ${
                      isActive ? "is-active" : ""
                    }`}
                    onClick={() =>
                      setIsAboutOpen((prev) => !prev)
                    }
                    aria-expanded={isAboutOpen}
                  >
                    <span>About Us</span>
                    <span aria-hidden="true">
                      {isAboutOpen ? "−" : "+"}
                    </span>
                  </button>

                  {isAboutOpen && (
                    <div className="skyhub-mobile-courses__list">
                      {aboutItems.map((about) => (
                        <a
                          key={about.href}
                          href={about.href}
                          className={`skyhub-mobile-courses__item ${
                            isAboutActive(about.href)
                              ? "is-active"
                              : ""
                          }`}
                          aria-current={
                            isAboutActive(about.href)
                              ? "page"
                              : undefined
                          }
                          onClick={closeMenu}
                          tabIndex={isMenuOpen ? 0 : -1}
                        >
                          {about.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            {/* OTHER MOBILE LINKS */}
            return (
              <a
                key={item.label}
                href={item.href}
                className={`skyhub-mobile-menu__link ${
                  isActive ? "is-active" : ""
                }`}
                aria-current={isActive ? "page" : undefined}
                onClick={closeMenu}
                tabIndex={isMenuOpen ? 0 : -1}
              >
                {item.label}
              </a>
            );
          })}
          <a
            href="/admin/login"
            className="skyhub-mobile-menu__link skyhub-mobile-menu__link--login"
            onClick={closeMenu}
            tabIndex={isMenuOpen ? 0 : -1}
          >
            Login
          </a>
        </nav>
      </div>
    </header>
  );
}