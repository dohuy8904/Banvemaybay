import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Send, Bot, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { cn } from '../lib/utils';

interface Flight {
  _id: string;
  airline_name: string;
  flight_number: string;
  origin_code: string;
  destination_code: string;
  price_economy: number;
}

interface Message {
  role: 'user' | 'model';
  content: string;
  flights?: Flight[];
}

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content:
        '👋 Xin chào! Tôi là trợ lý AirPass ✈️\n\nBạn muốn:\n- Đặt vé\n- Tìm chuyến bay\n- Xem giá rẻ\n👉 Hãy nhập điểm đến nhé!',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // =========================
  // NORMALIZE TEXT
  // =========================
  const normalize = (text: string) =>
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '');

  // =========================
  // SMART DETECT CITY
  // =========================
  const detectCity = (text: string) => {
    const t = normalize(text);

    if (t.includes('ha noi')) return 'Hà Nội';
    if (t.includes('da nang')) return 'Đà Nẵng';
    if (t.includes('sai gon') || t.includes('ho chi minh'))
      return 'Hồ Chí Minh';

    return null;
  };

  // =========================
  // LOCAL BOT (GIỐNG NHÂN VIÊN)
  // =========================
  const localReply = (text: string): Message | null => {
    const t = normalize(text);

    if (/(xin chao|hello|hi)/.test(t)) {
      return {
        role: 'model',
        content: '👋 Xin chào! Bạn muốn đi đâu hôm nay? ✈️',
      };
    }

    if (/(dat ve|book|mua ve|bay|di)/.test(t)) {
      return {
        role: 'model',
        content:
          '✈️ Bạn muốn đặt vé đi đâu?\nVí dụ: Hà Nội, Đà Nẵng, Sài Gòn',
      };
    }

    if (/(gia|re|bao nhieu|khuyen mai)/.test(t)) {
      return {
        role: 'model',
        content:
          '💰 Giá vé tùy tuyến bay.\n👉 Bạn muốn mình tìm vé rẻ tuyến nào?',
      };
    }

    const city = detectCity(t);
    if (city) {
      return {
        role: 'model',
        content: `✈️ Mình hiểu bạn muốn đi ${city}.\nĐang tìm chuyến bay tốt nhất cho bạn...`,
      };
    }

    return null;
  };

  // =========================
  // SEND MESSAGE (FIXED PRO FLOW)
  // =========================
  const handleSend = async (text?: string) => {
    const msg = text || input;
    if (!msg.trim() || isLoading) return;

    setMessages((prev) => [...prev, { role: 'user', content: msg }]);
    setInput('');

    // =========================
    // 1. LOCAL BOT FIRST
    // =========================
    const local = localReply(msg);

    if (local) {
      setMessages((prev) => [...prev, local]);

      // ❗ IMPORTANT: nếu chỉ là hỏi cơ bản → KHÔNG gọi API
      if (!detectCity(msg)) return;
    }

    // =========================
    // 2. CALL API
    // =========================
    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:3000/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message: msg }),
});

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          content:
            data.answer ||
            '🤖 Đây là các chuyến bay phù hợp:',
          flights: data.flights || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          content: '❌ Server đang bận, vui lòng thử lại.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // =========================
  // UI (GIỮ NGUYÊN 100%)
  // =========================
  return (
    <div className="fixed bottom-4 right-4 z-[9999]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="w-[360px] h-[560px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* HEADER */}
            <div className="bg-blue-600 text-white p-3 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Bot />
                <b>AirPass AI Pro</b>
              </div>
              <button onClick={() => setIsOpen(false)}>
                <X />
              </button>
            </div>

            {/* CHAT */}
            <div className="flex-1 p-3 overflow-y-auto bg-gray-50">
              {messages.map((m, i) => (
                <div key={i} className="mb-3">
                  <div
                    className={cn(
                      'p-3 rounded-xl text-sm max-w-[85%]',
                      m.role === 'user'
                        ? 'ml-auto bg-blue-600 text-white'
                        : 'bg-white border'
                    )}
                  >
                    <Markdown>{m.content}</Markdown>
                  </div>

                  {/* FLIGHTS */}
                  {m.flights?.map((f) => (
                    <Link
                      key={f._id}
                      to={`/booking/${f._id}`}
                      className="block mt-2 p-3 bg-white border rounded-xl"
                    >
                      ✈️ {f.airline_name} | {f.origin_code} →{' '}
                      {f.destination_code}
                      <div className="text-blue-600 font-bold">
                        {f.price_economy.toLocaleString()}₫
                      </div>
                    </Link>
                  ))}
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-2 text-gray-500">
                  <Loader2 className="animate-spin" />
                  Đang tìm chuyến bay...
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* INPUT */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 border-t flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 border rounded-xl px-3 text-sm"
                placeholder="Ví dụ: tôi muốn đi Hà Nội"
              />
              <button className="bg-blue-600 text-white px-3 rounded-xl">
                <Send />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BUTTON */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-blue-600 text-white rounded-full shadow-xl"
      >
        {isOpen ? <X /> : <Sparkles />}
      </button>
    </div>
  );
};

export default Chatbot;