import { Link } from "react-router";
import { Star, ShoppingCart, Heart } from "lucide-react";
import { Product } from "../data/products";
import { useCart } from "../context/CartContext";
import { formatINR } from "../utils/currency";
import { useState } from "react";

interface ProductCardProps {
  product: Product;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-3.5 w-3.5 ${
            star <= Math.floor(rating)
              ? "fill-[#FF9900] text-[#FF9900]"
              : star <= rating
              ? "fill-[#FF9900]/50 text-[#FF9900]"
              : "fill-gray-200 text-gray-200"
          }`}
        />
      ))}
    </div>
  );
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [wishlisted, setWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1500);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow group flex flex-col">
      <Link to={`/products/${product.id}`} className="relative block overflow-hidden bg-gray-50">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.badge && (
          <span className={`absolute top-2 left-2 text-white text-[10px] font-bold px-1.5 py-0.5 rounded ${
            product.badge === "Best Seller" ? "bg-[#FF9900] text-black" :
            product.badge === "Hot Deal" ? "bg-red-500" :
            product.badge === "New" ? "bg-green-500" :
            product.badge === "Sale" ? "bg-red-600" :
            product.badge === "Premium" ? "bg-purple-600" :
            "bg-blue-600"
          }`}>
            {product.badge}
          </span>
        )}
        {discount > 0 && (
          <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
            -{discount}%
          </span>
        )}
        <button
          onClick={(e) => { e.preventDefault(); setWishlisted(!wishlisted); }}
          className="absolute bottom-2 right-2 p-1.5 bg-white rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
        </button>
      </Link>

      <div className="p-3 flex flex-col flex-1">
        <Link to={`/products/${product.id}`}>
          <h3 className="text-gray-900 text-sm hover:text-[#C7511F] line-clamp-2 mb-1">{product.name}</h3>
        </Link>

        <div className="flex items-center gap-1.5 mb-1">
          <StarRating rating={product.rating} />
          <span className="text-[#007185] text-xs">({product.reviews.toLocaleString("en-IN")})</span>
        </div>

        <div className="mt-auto">
          <div className="flex items-baseline gap-1.5 flex-wrap mb-1">
            <span className="text-gray-900 text-lg font-medium">{formatINR(product.price)}</span>
            {product.originalPrice && (
              <span className="text-gray-400 text-xs line-through">{formatINR(product.originalPrice)}</span>
            )}
            {discount > 0 && (
              <span className="text-green-600 text-xs font-medium">{discount}% off</span>
            )}
          </div>
          <p className="text-green-700 text-xs mb-0.5">Incl. of all taxes</p>
          <p className="text-[#007185] text-xs mb-2">Free delivery</p>

          <button
            onClick={handleAddToCart}
            className={`w-full py-1.5 rounded-full text-sm font-medium transition-colors flex items-center justify-center gap-1.5 ${
              addedToCart
                ? "bg-green-500 text-white"
                : "bg-[#FF9900] hover:bg-[#e88b00] text-[#131921]"
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {addedToCart ? "Added!" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
