import Head from "next/head";
import styles from "@/styles/Home.module.css";
import { ChatList } from "@/components/Chats/ChatList/ChatList";
import { ChatSearch } from "@/components/Chats/ChatSearch/ChatSearch";
import { Dialog } from "@/components/Messages/Dialog/Dialog";
import { ChatInput } from "@/components/Chats/ChatInput/ChatInput";
import { useAppSelector } from "@/store/store";
import { currentChatUsername } from "@/store/slices/chatSlice";


export default function Home() {
  const chatId = useAppSelector((state) => state.chatSetter.selectedChatId);
  const chatTitle = useAppSelector(currentChatUsername);

  return (
    <>
      <Head>
        <title>Chat Manager</title>
        <meta name="description" content="Админ-панель для использования" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <div className={styles.container}>
        <div className={styles.chatList}>
          <div className={styles.title}>Список чатов</div>
          <div className={styles.content}>
            <ChatSearch />
            <ChatList />
          </div>
        </div>
        <div className={styles.messages}>
          <div className={styles.title}>{chatTitle}</div>
          {chatId !== null ? (
            <>
              <Dialog chatId={chatId} />
              <ChatInput />
            </>
          ) : (
            <div></div>
          )}
        </div>
      </div>
    </>
  );
}
