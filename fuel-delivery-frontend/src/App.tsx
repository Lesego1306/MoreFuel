import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routing/Routes";

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
