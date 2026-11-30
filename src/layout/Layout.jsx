import { Outlet, useLocation } from "react-router";
import { useLayoutEffect } from "react";
import Footer from "./Footer";
import TopNav from "./TopNav";

export default function Layout() {
  const { pathname } = useLocation();
  const adminLayout = pathname === "/login" || /^\/admin(?:\/|$)/.test(pathname);
  const responsiveLayout = adminLayout || /^\/view-rides\/?$/.test(pathname);
  useLayoutEffect(() => {
    if (!responsiveLayout) return;
    const viewport = document.querySelector('meta[name="viewport"]');
    const original = viewport.content;
    viewport.content = "width=device-width, initial-scale=1";
    return () => { viewport.content = original; };
  }, [responsiveLayout]);
  return (
    <>
      {pathname === "/" && <TopNav />}
      <main className={adminLayout ? "admin-workspace responsive-page" : responsiveLayout ? "responsive-page" : undefined}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
