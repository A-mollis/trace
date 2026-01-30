import { useCallback, useEffect, useState } from 'react';
import { TraceButton } from '@/components/TraceButton';
import { recordTap, getUserId } from '@/lib/storage';

const BUTTONS = [
  { id: 'relieved', label: '少し安心した' },
  { id: 'confused', label: 'まだ迷っている' },
  { id: 'understand', label: 'これ、わかる' },
  { id: 'cleared', label: '頭が整った' },
  { id: 'here', label: 'ここにいる' },
] as const;

export default function Index() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    getUserId();
    setIsReady(true);
  }, []);

  const handlePress = useCallback(async (buttonId: string) => {
    await recordTap(buttonId);
  }, []);

  if (!isReady) {
    return (
      <div className="min-h-dvh bg-white" />
    );
  }

  return (
    <main className="min-h-dvh bg-white flex flex-col justify-center px-6 py-12">
      <div className="w-full max-w-sm mx-auto space-y-4">
        <h1 className="text-xl font-medium text-center text-gray-900 mb-10">
          ご気分はいかがですか？
        </h1>
        {BUTTONS.map((button) => (
          <TraceButton
            key={button.id}
            id={button.id}
            label={button.label}
            onPress={handlePress}
          />
        ))}
      </div>
    </main>
  );
}
