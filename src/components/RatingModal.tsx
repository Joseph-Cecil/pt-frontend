import { useState } from "react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Star, StarOff } from "lucide-react";
import { toast } from "sonner";

type RatingModalProps = {
  orderId: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rating: { score: number; comment?: string }) => void;
};

const RatingModal = ({ orderId, isOpen, onClose, onSubmit }: RatingModalProps) => {
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (score === 0) {
      toast.error("Please select a rating");
      return;
    }
    setLoading(true);
    try {
      await onSubmit({ score, comment });
      toast.success("Rating submitted successfully!");
      onClose();
    } catch (error) {
      toast.error("Failed to submit rating");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold mb-4">Rate your delivery</h3>
        
        <div className="flex justify-center mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setScore(star)}
              className="p-1"
            >
              {star <= score ? (
                <Star className="w-8 h-8 fill-yellow-400 text-yellow-400" />
              ) : (
                <StarOff className="w-8 h-8 text-gray-300" />
              )}
            </button>
          ))}
        </div>

        <Textarea
          placeholder="Add a comment (optional)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="mb-4"
        />

        <div className="flex gap-2">
          <Button onClick={onClose} variant="outline" className="flex-1">
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={loading || score === 0}
            className="flex-1 bg-orange-500"
          >
            {loading ? "Submitting..." : "Submit Rating"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RatingModal; 