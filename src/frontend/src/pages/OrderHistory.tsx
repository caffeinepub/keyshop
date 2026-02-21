import { useGetUserOrders, useGetProduct } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Package, Calendar, DollarSign } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useNavigate } from '@tanstack/react-router';

function OrderItem({ productId, quantity }: { productId: bigint; quantity: bigint }) {
  const { data: product } = useGetProduct(productId);

  if (!product) return null;

  const price = Number(product.price) / 100;
  const subtotal = price * Number(quantity);

  return (
    <div className="flex justify-between py-2">
      <div className="flex gap-3">
        <span className="text-muted-foreground">{quantity.toString()}x</span>
        <span>{product.name}</span>
      </div>
      <span className="font-medium">${subtotal.toFixed(2)}</span>
    </div>
  );
}

export default function OrderHistory() {
  const { identity } = useInternetIdentity();
  const { data: orders, isLoading } = useGetUserOrders();
  const navigate = useNavigate();

  if (!identity) {
    return (
      <div className="container py-16">
        <Alert className="max-w-2xl mx-auto">
          <Package className="h-4 w-4" />
          <AlertTitle>Login Required</AlertTitle>
          <AlertDescription>
            Please log in to view your order history.
          </AlertDescription>
        </Alert>
        <div className="flex justify-center mt-6">
          <Button onClick={() => navigate({ to: '/' })}>Go to Home</Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container py-16 text-center">
        <p className="text-muted-foreground">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-serif font-bold mb-8">Order History</h1>

      {!orders || orders.length === 0 ? (
        <Card className="max-w-2xl mx-auto">
          <CardContent className="py-12 text-center">
            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
            <p className="text-muted-foreground mb-6">
              Start shopping to see your orders here!
            </p>
            <Button onClick={() => navigate({ to: '/' })}>Browse Products</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6 max-w-4xl mx-auto">
          {orders.map((order) => (
            <Card key={order.orderId.toString()}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">Order #{order.orderId.toString()}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {order.customerName}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <DollarSign className="h-4 w-4" />
                      <span className="font-semibold text-foreground">
                        ${(Number(order.totalAmount) / 100).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {order.products.map((item, index) => (
                    <OrderItem
                      key={index}
                      productId={item.productId}
                      quantity={item.quantity}
                    />
                  ))}
                </div>

                <Separator className="my-4" />

                <div className="text-sm text-muted-foreground">
                  <p className="line-clamp-1">{order.address}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
