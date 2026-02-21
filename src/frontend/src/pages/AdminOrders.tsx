import { useGetAllOrders, useGetProduct } from '../hooks/useQueries';
import AdminGuard from '../components/AdminGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Package, User, DollarSign } from 'lucide-react';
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

export default function AdminOrders() {
  const { data: orders, isLoading } = useGetAllOrders();
  const navigate = useNavigate();

  const sortedOrders = orders ? [...orders].sort((a, b) => Number(b.orderId) - Number(a.orderId)) : [];

  return (
    <AdminGuard>
      <div className="container py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" onClick={() => navigate({ to: '/admin' })}>
            ← Back to Admin
          </Button>
          <h1 className="text-3xl font-serif font-bold">All Orders</h1>
        </div>

        {isLoading ? (
          <p className="text-center text-muted-foreground py-8">Loading orders...</p>
        ) : !sortedOrders || sortedOrders.length === 0 ? (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="py-12 text-center">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
              <p className="text-muted-foreground">
                Orders will appear here once customers start placing them.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6 max-w-4xl mx-auto">
            {sortedOrders.map((order) => (
              <Card key={order.orderId.toString()}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl">Order #{order.orderId.toString()}</CardTitle>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <User className="h-4 w-4" />
                        <span>{order.customerName}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <DollarSign className="h-4 w-4" />
                        <span className="font-semibold text-foreground text-lg">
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
                    <p className="font-medium mb-1">Shipping Information:</p>
                    <p className="whitespace-pre-wrap">{order.address}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminGuard>
  );
}
