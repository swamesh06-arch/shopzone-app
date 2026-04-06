import { Outlet } from "react-router";
import { Toaster } from "sonner";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { OrdersProvider } from "./context/OrdersContext";
import { ProductsProvider } from "./context/ProductsContext";
import { OfferingsProvider } from "./context/OfferingsContext";

export function ContextProviders() {
  return (
    <AuthProvider>
      <ProductsProvider>
        <OrdersProvider>
          <OfferingsProvider>
            <CartProvider>
              <Outlet />
              <Toaster position="top-right" richColors />
            </CartProvider>
          </OfferingsProvider>
        </OrdersProvider>
      </ProductsProvider>
    </AuthProvider>
  );
}
