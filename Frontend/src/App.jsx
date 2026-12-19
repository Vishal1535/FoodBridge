import { RouterProvider } from "react-router/dom";
import { Toaster } from "react-hot-toast";
import "./App.css";
import { Router } from "./Route/Router";
import { ThemeProvider } from "./Context/ThemeContext";

function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-base-100 text-base-content transition-colors duration-300">
        <RouterProvider router={Router} />
        <Toaster position="top-center" reverseOrder={false} />
      </div>
    </ThemeProvider>
  );
}

export default App;
