import { RouterProvider } from "react-router";
import { router } from "./app.routes.jsx";
import { AuthProvider } from "./features/auth/aut.context.jsx";
import { InterviewProvider } from "./features/interview/interview.context.jsx";
import FeedbackProvider from "./ui/FeedbackProvider";

const App = () => (
  <FeedbackProvider>
    <AuthProvider>
      <InterviewProvider>
        <RouterProvider router={router} />
      </InterviewProvider>
    </AuthProvider>
  </FeedbackProvider>
);

export default App;
