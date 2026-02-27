import { useState } from "react";
import { Loader2, AlertCircle, MapPin, Navigation } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { CartItem } from "../../context/CartContext";
import { usePlaceOrder } from "../../hooks/useQueries";
import { useActor } from "../../hooks/useActor";
import BackButton from "../common/BackButton";

const SERVICE_FEE = 20;

// Default delivery partner ID to use when no specific partner is assigned.
const DEFAULT_DELIVERY_PARTNER_ID = "0";

interface CheckoutProps {
  onOrderConfirmed: (orderId: string, items: CartItem[]) => void;
  onBack: () => void;
}

export default function Checkout({ onOrderConfirmed, onBack }: CheckoutProps) {
  const { items, subtotal, clearCart } = useCart();
  const { actor } = useActor();
  const placeOrderMutation = usePlaceOrder();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string; address?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const grandTotal = subtotal + SERVICE_FEE;

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("GPS is not supported on your device.");
      return;
    }
    setLocationLoading(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Use reverse geocoding via open-source Nominatim API
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await response.json();
          if (data && data.display_name) {
            // Build a readable address from components
            const addr = data.address || {};
            const parts = [
              addr.house_number,
              addr.road || addr.pedestrian,
              addr.neighbourhood || addr.suburb,
              addr.city || addr.town || addr.village,
              addr.state_district,
              addr.state,
              addr.postcode,
            ].filter(Boolean);
            setAddress(parts.length > 0 ? parts.join(", ") : data.display_name);
          } else {
            setAddress(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
          }
        } catch {
          // Fallback: show raw coordinates if reverse geocoding fails
          setAddress(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        }
        setLocationLoading(false);
      },
      (error) => {
        setLocationLoading(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError("Location permission denied. Please allow location access and try again.");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setLocationError("Location unavailable. Please enter your address manually.");
        } else {
          setLocationError("Could not get your location. Please enter address manually.");
        }
      },
      { timeout: 10000 }
    );
  };

  const validate = () => {
    const newErrors: { name?: string; phone?: string; address?: string } = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!phone.trim()) newErrors.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(phone.trim()))
      newErrors.phone = "Enter a valid 10-digit phone number";
    if (!address.trim()) newErrors.address = "Delivery address is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (!actor) {
      setSubmitError("Unable to connect to the store. Please try again.");
      return;
    }

    setSubmitError(null);

    try {
      let deliveryPartnerId = DEFAULT_DELIVERY_PARTNER_ID;
      try {
        const partners = await actor.getDeliveryPartners();
        const available = partners.filter((p) => p.available);
        if (available.length > 0) {
          deliveryPartnerId = available[0].id;
        } else if (partners.length > 0) {
          deliveryPartnerId = partners[0].id;
        }
      } catch {
        // If fetching partners fails, use default ID
      }

      const itemsSnapshot = [...items];
      const orderId = await placeOrderMutation.mutateAsync({
        deliveryPartnerId,
        amount: BigInt(grandTotal),
      });

      clearCart();
      onOrderConfirmed(orderId, itemsSnapshot);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to place order. Please try again.";
      if (message.includes("Unauthorized") || message.includes("Only registered")) {
        setSubmitError(
          "Order placement requires store authentication. Please contact the store manager."
        );
      } else if (message.includes("Invalid delivery partner")) {
        setSubmitError(
          "No delivery partner is available right now. Please try again later."
        );
      } else {
        setSubmitError(message);
      }
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="mb-4">
          <BackButton onClick={onBack} />
        </div>
        <p className="text-gray-500 mb-4">Your cart is empty.</p>
        <button
          type="button"
          onClick={onBack}
          className="bg-saffron-500 text-white px-6 py-2 rounded-full"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="mb-4">
        <BackButton onClick={onBack} />
      </div>
      <h2 className="font-poppins font-bold text-xl text-deep-green mb-6">
        Checkout
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer Details */}
        <div className="bg-white rounded-xl border-2 border-cream-200 p-4 shadow-sm">
          <h3 className="font-poppins font-semibold text-deep-green mb-4">
            Your Details
          </h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="checkout-name" className="block text-sm font-medium text-gray-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                id="checkout-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className={`w-full px-4 py-2.5 rounded-lg border-2 ${
                  errors.name ? "border-red-400" : "border-cream-300"
                } focus:outline-none focus:border-saffron-400 font-inter text-deep-green`}
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
              )}
            </div>
            <div>
              <label htmlFor="checkout-phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                id="checkout-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className={`w-full px-4 py-2.5 rounded-lg border-2 ${
                  errors.phone ? "border-red-400" : "border-cream-300"
                } focus:outline-none focus:border-saffron-400 font-inter text-deep-green`}
              />
              {errors.phone && (
                <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
              )}
            </div>

            {/* Delivery Address with GPS */}
            <div>
              <label htmlFor="checkout-address" className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <textarea
                  id="checkout-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your full delivery address (house no., street, area, landmark)"
                  rows={3}
                  className={`w-full px-4 py-2.5 rounded-lg border-2 ${
                    errors.address ? "border-red-400" : "border-cream-300"
                  } focus:outline-none focus:border-saffron-400 font-inter text-deep-green resize-none pr-4`}
                />
              </div>
              {errors.address && (
                <p className="text-red-500 text-xs mt-1">{errors.address}</p>
              )}
              {/* Use My Location Button */}
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={locationLoading}
                className="mt-2 flex items-center gap-2 text-sm font-medium text-saffron-600 hover:text-saffron-700 disabled:opacity-60 transition-colors bg-saffron-50 hover:bg-saffron-100 border border-saffron-200 rounded-lg px-3 py-2 w-full justify-center"
              >
                {locationLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Detecting your location...
                  </>
                ) : (
                  <>
                    <Navigation className="w-4 h-4" />
                    Use My Current Location (GPS)
                  </>
                )}
              </button>
              {locationError && (
                <div className="flex items-start gap-2 mt-2 bg-red-50 border border-red-200 rounded-lg p-2">
                  <MapPin className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-red-600">{locationError}</p>
                </div>
              )}
              {address && !locationLoading && (
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-green-500" />
                  You can edit the address above if needed
                </p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-note" className="block text-sm font-medium text-gray-700 mb-1">
                Note (optional)
              </label>
              <textarea
                id="checkout-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Any special instructions..."
                rows={2}
                className="w-full px-4 py-2.5 rounded-lg border-2 border-cream-300 focus:outline-none focus:border-saffron-400 font-inter text-deep-green resize-none"
              />
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-xl border-2 border-cream-200 p-4 shadow-sm">
          <h3 className="font-poppins font-semibold text-deep-green mb-3">
            Order Summary
          </h3>
          <div className="space-y-2 mb-3">
            {items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex justify-between text-sm text-gray-600"
              >
                <span>
                  {product.name} × {quantity}
                </span>
                <span>₹{Number(product.priceAmount) * quantity}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-cream-200 pt-2 space-y-1 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Service Fee</span>
              <span>₹{SERVICE_FEE}</span>
            </div>
            <div className="flex justify-between font-bold text-deep-green text-base pt-1">
              <span>Total</span>
              <span>₹{grandTotal}</span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {submitError && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
            <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
            <p className="text-sm text-red-600">{submitError}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={placeOrderMutation.isPending}
          className="w-full bg-saffron-500 hover:bg-saffron-600 disabled:opacity-60 text-white font-bold py-4 rounded-full transition-colors shadow-md text-lg flex items-center justify-center gap-2"
        >
          {placeOrderMutation.isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Placing Order...
            </>
          ) : (
            `Place Order — ₹${grandTotal}`
          )}
        </button>
      </form>
    </div>
  );
}
