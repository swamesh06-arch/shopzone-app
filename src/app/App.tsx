import { RouterProvider } from "react-router";
import { router } from "./routes";
import { InstallPWA } from "./components/InstallPWA";

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <InstallPWA />
    </>
  );
}