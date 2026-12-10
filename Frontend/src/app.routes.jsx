import { createBrowserRouter, Navigate } from "react-router";
import RootLayout from "./ui/RootLayout";
import Protected from "./features/auth/components/protected";
import AppShell from "./components/AppShell";
import LandingPage from "./features/landing/pages/LandingPage";
import Spinner from "./components/Spinner";

/** Each page's code loads only when it is first opened. */
const page = (load) => async () => ({ Component: (await load()).default });

export const routes = [
  {
    element: <RootLayout />,
    hydrateFallbackElement: <Spinner screen label="Loading LazyCv" />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/login", lazy: page(() => import("./features/auth/pages/login")) },
      { path: "/register", lazy: page(() => import("./features/auth/pages/register")) },
      {
        // Signed-in pages share the top bar, which stays put while the page below changes.
        element: (
          <Protected>
            <AppShell />
          </Protected>
        ),
        children: [
          { path: "/app", lazy: page(() => import("./features/interview/pages/home")) },
          { path: "/interview/:interviewId", lazy: page(() => import("./features/interview/pages/interview")) },
          { path: "/stories", lazy: page(() => import("./features/stories/pages/StoryBank")) },
        ],
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
