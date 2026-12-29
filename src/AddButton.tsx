import { useEffect, useRef, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';

/** Adds on click, then a bag travels across the pill and lands on a tick. */
export function AddButton({ onAdd, className = '' }: { onAdd: () => void; className?: string }) {
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const click = () => {
    onAdd(); // the cart updates at once; the animation is only feedback
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1800);
  };

  return (
    <button type="button" className={`bag-button ${added ? 'added' : ''} ${className}`} onClick={click}>
      <span className="bag-knob" aria-hidden="true"><ShoppingBag /><Check /></span>
      <span className="bag-label" aria-live="polite">{added ? 'Added' : 'Add to Cart'}</span>
    </button>
  );
}
