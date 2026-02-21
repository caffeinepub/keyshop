import { useEffect } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function OrderConfirmation() {
  const { orderId } = useParams({ from: '/order-confirmation/$orderId' });
  const navigate = useNavigate();
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <div className="container py-16">
      <Card className="max-w-2xl mx-auto text-center p-8">
        <CardContent className="pt-6">
          <CheckCircle className="h-20 w-20 mx-auto mb-6 text-green-600" />
          
          <h1 className="text-3xl font-serif font-bold mb-4">Order Confirmed!</h1>
          
          <p className="text-lg text-muted-foreground mb-2">
            Thank you for your purchase.
          </p>
          
          <p className="text-muted-foreground mb-8">
            Your order ID is: <span className="font-mono font-semibold">{orderId}</span>
          </p>

          <div className="bg-muted/50 rounded-lg p-6 mb-8">
            <p className="text-sm text-muted-foreground">
              We've received your order and will process it shortly. You'll receive a confirmation email with tracking details once your order ships.
            </p>
          </div>

          <Button onClick={() => navigate({ to: '/' })} size="lg">
            Continue Shopping
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
