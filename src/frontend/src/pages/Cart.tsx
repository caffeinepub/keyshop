import { useNavigate } from '@tanstack/react-router';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useGetProduct } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

function CartItemRow({ productId, quantity }: { productId: bigint; quantity: number }) {
  const { data: product } = useGetProduct(productId);
  const { updateQuantity, removeFromCart } = useCart();

  if (!product) return null;

  const price = Number(product.price) / 100;
  const subtotal = price * quantity;

  return (
    <div className="flex gap-4 py-4">
      <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted shrink-0">
        <img
          src={`/assets/generated/${product.imageUrl}`}
          alt={product.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-semibold mb-1 truncate">{product.name}</h3>
        <p className="text-sm text-muted-foreground mb-2">${price.toFixed(2)}</p>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => updateQuantity(productId, quantity - 1)}
          >
            <Minus className="h-3 w-3" />
          </Button>
          <span className="w-12 text-center font-medium">{quantity}</span>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => updateQuantity(productId, quantity + 1)}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div className="flex flex-col items-end justify-between">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => removeFromCart(productId)}
          className="text-destructive hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
        <p className="font-bold">${subtotal.toFixed(2)}</p>
      </div>
    </div>
  );
}

export default function Cart() {
  const navigate = useNavigate();
  const { items } = useCart();

  const total = items.reduce((sum, item) => {
    return sum + item.quantity;
  }, 0);

  const calculateTotal = () => {
    // This will be calculated properly when products are loaded
    return 0;
  };

  if (items.length === 0) {
    return (
      <div className="container py-16">
        <Card className="max-w-md mx-auto text-center p-8">
          <ShoppingBag className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-2xl font-semibold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">
            Add some products to get started!
          </p>
          <Button onClick={() => navigate({ to: '/' })}>Continue Shopping</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-serif font-bold mb-8">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <div className="divide-y">
                {items.map((item) => (
                  <CartItemRow
                    key={item.productId.toString()}
                    productId={item.productId}
                    quantity={item.quantity}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="sticky top-20">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Items ({total})</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>

              <Separator className="my-4" />

              <Button
                onClick={() => navigate({ to: '/checkout' })}
                className="w-full"
                size="lg"
              >
                Proceed to Checkout
              </Button>

              <Button
                variant="ghost"
                onClick={() => navigate({ to: '/' })}
                className="w-full mt-2"
              >
                Continue Shopping
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
