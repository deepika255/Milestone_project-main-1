
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(
          `https://fakestoreapi.com/products/${id}`
        );

        if (!response.ok) {
          throw new Error("Product not found");
        }

        const data = await response.json();
        setProduct(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return <h2 className="message">Loading product...</h2>;
  }

  if (error || !product) {
    return <h2 className="message">Product not found!</h2>;
  }

  return (
    <div className="product-details">
      <img src={product.image} alt={product.title} />

      <div className="details-info">
        <h1>{product.title}</h1>

        <h2>${product.price}</h2>

        <p>Category: {product.category}</p>

        <p>⭐ {product.rating?.rate}</p>

        <h3>Description</h3>
        <p>{product.description}</p>

        <button onClick={() => addToCart(product)}>
          Add to Cart
        </button>
      </div>
    </div>
  );
}

export default ProductDetails;
