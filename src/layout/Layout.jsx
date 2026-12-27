import { Outlet, useLocation } from "react-router";
import { useLayoutEffect } from "react";
import Footer from "./Footer";
import TopNav from "./TopNav";

const stagingCardDocument = window.location.origin === "https://marte-luxury-frontend-staging.vercel.app" &&
  window.location.pathname === "/save-card";

export default function Layout() {
  const location = useLocation();
  const { pathname } = location;
  const homePage = pathname === "/";
  const requestRide = /^\/request-ride\/?$/.test(pathname);
  const hourly = /^\/hourly-chauffeur-services\/?$/.test(pathname);
  const security = /^\/security-services\/?$/.test(pathname);
  const airport = /^\/airport-transportation\/?$/.test(pathname);
  const rideLink = hourly ? "/request-ride?service=hourly"
    : airport ? "/request-ride?service=airport-transfer"
    : security ? "#security-booking" : "/request-ride";
  const standalonePublicPage =
    requestRide || hourly || security || /^\/(?:accessibility|airport-transportation|booking-and-payment|contact|executive-business-travel|our-drivers|our-vehicles|personalized-services|view-rides|terms|privacy|save-card(?:\/[^/]+)?)\/?$/.test(pathname);
  const adminLayout = pathname === "/login" || /^\/admin(?:\/|$)/.test(pathname);
  const responsiveLayout = adminLayout || standalonePublicPage;

  useLayoutEffect(() => {
    // The card document's CSP must not follow SPA navigation to Google Maps pages.
    if (stagingCardDocument && location.pathname !== "/save-card") {
      window.location.reload();
      return;
    }
    const target = document.getElementById(location.hash.slice(1));
    if (target) {
      target.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [location]);

  useLayoutEffect(() => {
    if (!homePage && !responsiveLayout) return;
    const viewport = document.querySelector('meta[name="viewport"]');
    const original = viewport.content;
    viewport.content = "width=device-width, initial-scale=1";
    return () => { viewport.content = original; };
  }, [homePage, responsiveLayout]);
  return (
    <>
      {(homePage || standalonePublicPage) && (
        <TopNav overlay={homePage} requestRide={requestRide} rideLink={rideLink} />
      )}
      <main className={adminLayout ? "admin-workspace responsive-page" : responsiveLayout ? "responsive-page" : homePage ? "home-page" : undefined}>
        <Outlet />
      </main>
      <Footer rideLink={rideLink} />
    </>
  );
}
