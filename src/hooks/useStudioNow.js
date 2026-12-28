// İstanbul saatini gün başından itibaren dakika olarak verir ve düzenli yeniler.
import { useEffect, useState } from 'react';

export function studioMinutes() {
  const [hour, minute] = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(new Date()).split(':').map(Number);
  return hour * 60 + minute;
}

export default function useStudioNow() {
  const [now, setNow] = useState(studioMinutes);
  useEffect(() => {
    const timer = setInterval(() => setNow(studioMinutes()), 20000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
