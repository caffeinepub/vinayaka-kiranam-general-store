import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import StarRating from './StarRating';
import { CheckCircle2 } from 'lucide-react';

interface ReviewPromptProps {
  open: boolean;
  orderId: string;
  onClose: () => void;
}

export default function ReviewPrompt({ open, orderId, onClose }: ReviewPromptProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (rating === 0) return;
    // Store review locally (backend doesn't have review endpoint yet)
    const reviews = JSON.parse(localStorage.getItem('vk_reviews') || '[]');
    reviews.push({ orderId, rating, comment, date: new Date().toISOString() });
    localStorage.setItem('vk_reviews', JSON.stringify(reviews));
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setRating(0);
      setComment('');
      onClose();
    }, 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        {submitted ? (
          <div className="text-center py-6">
            <CheckCircle2 className="w-12 h-12 text-deep-green mx-auto mb-3" />
            <h3 className="text-lg font-bold text-foreground">Thank you!</h3>
            <p className="text-muted-foreground text-sm mt-1">Your review has been submitted</p>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Rate Your Order</DialogTitle>
              <DialogDescription>Order #{orderId} — How was your experience?</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="flex flex-col items-center gap-2">
                <StarRating value={rating} onChange={setRating} size="lg" />
                <p className="text-sm text-muted-foreground">
                  {rating === 0 ? 'Tap to rate' : rating === 5 ? 'Excellent!' : rating >= 4 ? 'Very Good!' : rating >= 3 ? 'Good' : rating >= 2 ? 'Fair' : 'Poor'}
                </p>
              </div>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience (optional)..."
                rows={3}
              />
              <div className="flex gap-2">
                <Button variant="outline" onClick={onClose} className="flex-1">
                  Skip
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={rating === 0}
                  className="flex-1 bg-saffron hover:bg-saffron-dark text-white"
                >
                  Submit Review
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
