import { Outlet, useLocation } from "react-router";
import { useLayoutEffect } from "react";
import Footer from "./Footer";
import TopNav from "./TopNav";

export default function Layout() {
  const location = useLocation();
  const { pathname } = location;
  const homePage = pathname === "/";
  const requestRide = /^\/request-ride\/?$/.test(pathname);
  const standalonePublicPage =
    requestRide || /^\/(?:contact|view-rides|terms|privacy|save-card\/[^/]+)\/?$/.test(pathname);
  const adminLayout = pathname === "/login" || /^\/admin(?:\/|$)/.test(pathname);
  const responsiveLayout = adminLayout || standalonePublicPage;

  useLayoutEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    if (target) {
      target.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [location]);

  useLayoutEffect(() => {
    if (!responsiveLayout) return;
    const viewport = document.querySelector('meta[name="viewport"]');
    const original = viewport.content;
    viewport.content = "width=device-width, initial-scale=1";
    return () => { viewport.content = original; };
  }, [responsiveLayout]);
  return (
    <>
      {(homePage || standalonePublicPage) && (
        <TopNav overlay={homePage} requestRide={requestRide} />
      )}
      <main className={adminLayout ? "admin-workspace responsive-page" : responsiveLayout ? "responsive-page" : homePage ? "home-page" : undefined}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
