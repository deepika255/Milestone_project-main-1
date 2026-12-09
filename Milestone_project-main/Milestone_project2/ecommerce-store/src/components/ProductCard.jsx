
import { Link } from "react-router-dom";

function ProductCard({ product, addToCart }) {
  return (
    <div className="product-card">
      <img
        src={product.image}
        alt={product.title}
        className="product-image"
      />

      <h3>{product.title}</h3>

      <p className="price">
        ${product.price}
      </p>

      <p>
        ⭐ {product.rating?.rate || "No rating"}
      </p>

      <Link to={`/product/${product.id}`}>
        View Details
      </Link>

      <button onClick={() => addToCart(product)}>
        Add to Cart
      </button>
    </div>
  );
}

export default ProductCard;
