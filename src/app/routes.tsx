import { createBrowserRouter } from "react-router";
import { ContextProviders } from "./ContextProviders";
import { Root } from "./pages/Root";
import { Home } from "./pages/Home";
import { Products } from "./pages/Products";
import { ProductDetail } from "./pages/ProductDetail";
import { Cart } from "./pages/Cart";
import { Checkout } from "./pages/Checkout";
import { OrderSuccess } from "./pages/OrderSuccess";
import { SignIn } from "./pages/SignIn";
import { Register } from "./pages/Register";
import { MyOrders } from "./pages/MyOrders";
import { Invoice } from "./pages/Invoice";
import { AdminRoot } from "./pages/admin/AdminRoot";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminOrders } from "./pages/admin/AdminOrders";
import { AdminProducts } from "./pages/admin/AdminProducts";
import { AdminOfferings } from "./pages/admin/AdminOfferings";
import { AdminUsers } from "./pages/admin/AdminUsers";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: ContextProviders,
    children: [
      {
        path: "/",
        Component: Root,
        children: [
          { index: true, Component: Home },
          { path: "products", Component: Products },
          { path: "products/:id", Component: ProductDetail },
          { path: "cart", Component: Cart },
          { path: "checkout", Component: Checkout },
          { path: "order-success", Component: OrderSuccess },
          { path: "signin", Component: SignIn },
          { path: "register", Component: Register },
          { path: "my-orders", Component: MyOrders },
          { path: "invoice/:orderId", Component: Invoice },
        ],
      },
      {
        path: "/admin",
        Component: AdminRoot,
        children: [
          { index: true, Component: AdminDashboard },
          { path: "orders", Component: AdminOrders },
          { path: "products", Component: AdminProducts },
          { path: "offerings", Component: AdminOfferings },
          { path: "users", Component: AdminUsers },
        ],
      },
    ],
  },
]);
