import React, { useState } from 'react';
import { useCart } from '../../contexts/CartContext';
import { useGetCallerUserProfile, useSaveCallerUserProfile, useCreateOrder } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Loader2, MapPin, Clock, CreditCard, CheckCircle2 } from 'lucide-react';

interface CheckoutProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

export default function Checkout({ onNavigate }: CheckoutProps) {
  const { items, subtotal, deliveryFee, grandTotal, clearCart } = useCart();
  const { data: profile } = useGetCallerUserProfile();
  const saveProfile = useSaveCallerUserProfile();
  const createOrder = useCreateOrder();

  const [selectedAddress, setSelectedAddress] = useState(profile?.savedAddresses?.[0] || '');
  const [newAddress, setNewAddress] = useState('');
  const [addingNew, setAddingNew] = useState(!profile?.savedAddresses?.length);
  const [deliveryType, setDeliveryType] = useState<'now' | 'scheduled'>('now');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [orderId, setOrderId] = useState<string | null>(null);

  const formatPrice = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

  const handlePlaceOrder = async () => {
    const address = addingNew ? newAddress : selectedAddress;
    if (!address.trim()) return;

    try {
      // Save new address to profile if needed
      if (addingNew && newAddress.trim() && profile) {
        const updatedAddresses = [...(profile.savedAddresses || []), newAddress.trim()];
        await saveProfile.mutateAsync({
          ...profile,
          savedAddresses: updatedAddresses,
        });
      }

      const id = await createOrder.mutateAsync({
        deliveryPartnerId: '',
        amount: BigInt(grandTotal),
      });

      setOrderId(id);
      clearCart();
    } catch (err) {
      console.error('Order creation failed:', err);
    }
  };

  if (orderId) {
    return (
      <div className="max-w-md mx-auto text-center py-12 animate-fade-in">
        <div className="w-20 h-20 rounded-full bg-deep-green-light flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10 text-deep-green" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Order Placed! 🎉</h2>
        <p className="text-muted-foreground mb-1">Your order has been confirmed</p>
        <p className="text-sm font-semibold text-saffron mb-6">Order ID: #{orderId}</p>
        <div className="bg-card rounded-xl border border-border p-4 mb-6 text-left space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Total Amount</span>
            <span className="font-bold text-saffron">{formatPrice(grandTotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Payment</span>
            <span className="font-medium">Cash on Delivery</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Delivery</span>
            <span className="font-medium">
              {deliveryType === 'now' ? '30-60 minutes' : `${scheduledDate} at ${scheduledTime}`}
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => onNavigate('track-order', { orderId })}
            className="flex-1 bg-saffron hover:bg-saffron-dark text-white"
          >
            Track Order
          </Button>
          <Button
            onClick={() => onNavigate('home')}
            variant="outline"
            className="flex-1"
          >
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    onNavigate('home');
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <h1 className="text-xl font-bold text-foreground">Checkout</h1>

      {/* Delivery Address */}
      <div className="bg-card rounded-xl border border-border p-4 space-y-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-saffron" />
          <h3 className="font-semibold text-foreground">Delivery Address</h3>
        </div>

        {profile?.savedAddresses && profile.savedAddresses.length > 0 && !addingNew && (
          <RadioGroup value={selectedAddress} onValueChange={setSelectedAddress}>
            {profile.savedAddresses.map((addr, i) => (
              <div key={i} className="flex items-start gap-2">
                <RadioGroupItem value={addr} id={`addr-${i}`} className="mt-0.5" />
                <Label htmlFor={`addr-${i}`} className="text-sm cursor-pointer">{addr}</Label>
              </div>
            ))}
          </RadioGroup>
        )}

        {addingNew ? (
          <div className="space-y-2">
            <Input
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="House no, Street, Area, City, Pincode"
              className="text-sm"
            />
            {profile?.savedAddresses && profile.savedAddresses.length > 0 && (
              <button
                onClick={() => setAddingNew(false)}
                className="text-xs text-saffron hover:underline"
              >
                Use saved address
              </button>
            )}
          </div>
        ) : (
          <button
            onClick={() => setAddingNew(true)}
            className="text-xs text-saffron hover:underline font-medium"
          >
            + Add new address
          </button>
        )}
      </div>

      {/* Delivery Time */}
      <div className="bg-card rounded-xl border border-border p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-saffron" />
          <h3 className="font-semibold text-foreground">Delivery Time</h3>
        </div>
        <RadioGroup value={deliveryType} onValueChange={(v) => setDeliveryType(v as 'now' | 'scheduled')}>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="now" id="now" />
            <Label htmlFor="now" className="text-sm cursor-pointer">
              Deliver Now <span className="text-muted-foreground">(30-60 minutes)</span>
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="scheduled" id="scheduled" />
            <Label htmlFor="scheduled" className="text-sm cursor-pointer">Schedule for later</Label>
          </div>
        </RadioGroup>
        {deliveryType === 'scheduled' && (
          <div className="flex gap-2 mt-2">
            <Input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="flex-1 text-sm"
            />
            <Input
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="flex-1 text-sm"
            />
          </div>
        )}
      </div>

      {/* Payment */}
      <div className="bg-card rounded-xl border border-border p-4">
        <div className="flex items-center gap-2 mb-2">
          <CreditCard className="w-4 h-4 text-saffron" />
          <h3 className="font-semibold text-foreground">Payment Method</h3>
        </div>
        <div className="flex items-center gap-2 bg-deep-green-light rounded-lg p-3">
          <span className="text-lg">💵</span>
          <div>
            <p className="text-sm font-semibold text-deep-green">Cash on Delivery (COD)</p>
            <p className="text-xs text-muted-foreground">Pay when your order arrives</p>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-card rounded-xl border border-border p-4 space-y-2">
        <h3 className="font-semibold text-foreground mb-3">Order Summary</h3>
        {items.map((item) => (
          <div key={item.product.id} className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              {item.product.name} × {item.quantity}
            </span>
            <span>₹{(Number(item.product.priceAmount) * item.quantity).toLocaleString('en-IN')}</span>
          </div>
        ))}
        <Separator />
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Delivery Fee</span>
          <span>{formatPrice(deliveryFee)}</span>
        </div>
        <div className="flex justify-between font-bold text-base">
          <span>Total</span>
          <span className="text-saffron">{formatPrice(grandTotal)}</span>
        </div>
      </div>

      <Button
        onClick={handlePlaceOrder}
        disabled={createOrder.isPending || (!selectedAddress && !newAddress.trim())}
        className="w-full bg-saffron hover:bg-saffron-dark text-white font-semibold py-3 rounded-xl text-base"
      >
        {createOrder.isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Placing Order...
          </>
        ) : (
          `Place Order • ${formatPrice(grandTotal)}`
        )}
      </Button>

      {createOrder.isError && (
        <p className="text-destructive text-sm text-center">
          Failed to place order. Please try again.
        </p>
      )}
    </div>
  );
}
