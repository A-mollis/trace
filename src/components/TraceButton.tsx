import { useState, useCallback } from 'react';

interface TraceButtonProps {
  id: string;
  label: string;
  onPress: (id: string) => void;
  disabled?: boolean;
}

export function TraceButton({ id, label, onPress, disabled }: TraceButtonProps) {
  const [isPressed, setIsPressed] = useState(false);

  const handlePress = useCallback(() => {
    if (disabled) return;
    
    setIsPressed(true);
    onPress(id);
    
    setTimeout(() => {
      setIsPressed(false);
    }, 150);
  }, [id, onPress, disabled]);

  return (
    <button
      type="button"
      className={`trace-button ${isPressed ? 'trace-button--pressed' : ''}`}
      onClick={handlePress}
      disabled={disabled}
      aria-label={label}
    >
      {label}
    </button>
  );
}
