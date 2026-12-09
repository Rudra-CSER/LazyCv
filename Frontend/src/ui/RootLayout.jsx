import { Outlet, ScrollRestoration } from "react-router";
import TopProgress from "./TopProgress";

/** Wraps every page: the loading bar and scroll restoration between pages. */
const RootLayout = () => (
  <>
    <TopProgress />
    <Outlet />
    <ScrollRestoration />
  </>
);
export default RootLayout;
