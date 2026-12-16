import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  subscribeAllChatRooms,
  subscribeChatMessages,
  sendAdminChatMessage,
  markChatAsReadByAdmin,
} from '../../services/chatService';
import { subscribeAllRents } from '../../services/rentService';
import { subscribeRooms } from '../../services/roomService';
import ChatThreadList from '../../components/admin/ChatThreadList';
import ChatConversationPane from '../../components/admin/ChatConversationPane';

export default function AdminChatPage() {
  const { adminProfile } = useOutletContext() || {};
  const [chatRooms, setChatRooms] = useState([]);
  const [rents, setRents] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [selectedChatId, setSelectedChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState('all');

  useEffect(() => {
    const unsubChats = subscribeAllChatRooms(setChatRooms);
    const unsubRents = subscribeAllRents(setRents);
    const unsubRooms = subscribeRooms(setRooms);
    return () => {
      unsubChats();
      unsubRents();
      unsubRooms();
    };
  }, []);

  // Gabungkan status penyewa aktif & info kamar ke setiap thread chat
  const enrichedThreads = useMemo(() => {
    return chatRooms.map((chat) => {
      const uid = chat.userId || chat.id;
      const userRent = rents.find((r) => r.userId === uid);
      const isActiveTenant = userRent?.status === 'active';
      return {
        ...chat,
        isActiveTenant,
        room_number: chat.room_number || userRent?.room_number || '',
        roomId: chat.roomId || userRent?.roomId || '',
      };
    });
  }, [chatRooms, rents]);

  // Derived state: otomatis pakai chat pertama jika admin belum klik chat mana pun
  const activeChatId = selectedChatId || enrichedThreads[0]?.id || null;

  // Subscribe pesan pada percakapan yang sedang aktif
  useEffect(() => {
    if (!activeChatId) return;
    const unsubMsg = subscribeChatMessages(activeChatId, setMessages);
    return () => {
      unsubMsg();
      setMessages([]);
    };
  }, [activeChatId]);

  const filteredThreads = useMemo(() => {
    return enrichedThreads.filter((t) => {
      if (filterTab === 'unread' && !t.unreadByAdmin) return false;
      if (filterTab === 'active' && !t.isActiveTenant) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        (t.userName || t.guestName || '').toLowerCase().includes(q) ||
        (t.lastMessage || '').toLowerCase().includes(q)
      );
    });
  }, [enrichedThreads, filterTab, search]);

  const selectedChat = useMemo(
    () => enrichedThreads.find((t) => t.id === activeChatId) || null,
    [enrichedThreads, activeChatId]
  );

  const relatedRoom = useMemo(() => {
    if (!selectedChat) return null;
    if (selectedChat.roomId) {
      return rooms.find((r) => r.id === selectedChat.roomId) || null;
    }
    return rooms[0] || null;
  }, [selectedChat, rooms]);

  const handleSelectChat = async (chat) => {
    setSelectedChatId(chat.id);
    if (chat.unreadByAdmin) {
      await markChatAsReadByAdmin(chat.id);
    }
  };

  const handleMarkAllRead = async () => {
    const unread = chatRooms.filter((c) => c.unreadByAdmin);
    await Promise.all(unread.map((c) => markChatAsReadByAdmin(c.id)));
  };

  const handleSendMessage = async (text) => {
    if (!selectedChat) return;
    await sendAdminChatMessage({
      chatId: selectedChat.id,
      adminId: adminProfile?.uid || 'admin',
      adminName: adminProfile?.name || 'Ibu Tuti',
      text,
    });
  };

  return (
    <div className="space-y-4">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-400">
        <span>Panel Admin</span>
        <span>/</span>
        <span className="text-primary font-semibold">Pusat Obrolan (Inbox)</span>
      </nav>

      {/* Split-Pane Inbox */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col lg:flex-row min-h-[540px]">
        <ChatThreadList
          threads={filteredThreads}
          selectedChatId={activeChatId}
          onSelectChat={handleSelectChat}
          search={search}
          onSearchChange={setSearch}
          filterTab={filterTab}
          onFilterTabChange={setFilterTab}
          onMarkAllRead={handleMarkAllRead}
        />

        <ChatConversationPane
          selectedChat={selectedChat}
          messages={messages}
          relatedRoom={relatedRoom}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  );
}