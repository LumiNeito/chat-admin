import React, { useState, useEffect } from "react";
import styles from "./ChatSearch.module.css";
import { SearchSvg } from "@/shared/icons/SearchSvg";
import { ArrowRightSvg } from "@/shared/icons/ArrowRightSvg";
import {
  useGetMyChatsMyChatsGetQuery,
  GetMyChatsMyChatsGetApiArg,
  ChatItem,
} from "@/store/api/chat-api";
import { useAppDispatch } from "@/store/store";
import { setSelectedChat } from "@/store/slices/chatSlice";

export const ChatSearch = () => {
  const [userName, setUserName] = useState("");
  const [debouncedName, setDebouncedName] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const dispatch = useAppDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedName(userName);
    }, 500);

    return () => clearTimeout(timer);
  }, [userName]);

  useEffect(() => {
    setIsOpen(false);
  }, [userName]);

  const queryArg: GetMyChatsMyChatsGetApiArg = {
    userName: debouncedName || undefined,
    offset: 0,
    limit: 10,
  };

  const { data, isLoading } = useGetMyChatsMyChatsGetQuery(queryArg, {
    skip: debouncedName === "",
  });

  const handleSearchButtonClick = () => {
    if (debouncedName) {
      setIsOpen((prev) => !prev);
    }
  };

  const handleUserClick = (chat: ChatItem) => {
    dispatch(setSelectedChat(chat.id));
    setIsOpen(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.inputBlock}>
        <SearchSvg />
        <input
          placeholder="Имя пользователя"
          className={styles.input}
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
        />
        {isOpen && debouncedName && (
          <div className={styles.resultsContainer}>
            {isLoading ? (
              <div className={styles.loading}>Загрузка...</div>
            ) : data?.results && data.results.length > 0 ? (
              <ul className={styles.resultsList}>
                {data.results.map((chat: ChatItem) => (
                  <li
                    key={chat.id}
                    className={styles.resultItem}
                    onClick={() => handleUserClick(chat)}
                  >
                    {chat.user_name}
                  </li>
                ))}
              </ul>
            ) : (
              <div className={styles.noResults}>Нет результатов</div>
            )}
          </div>
        )}
      </div>
      <div
        className={styles.searchButton}
        onClick={handleSearchButtonClick}
        role="button"
        tabIndex={0}
        aria-label="Поиск"
      >
        <ArrowRightSvg />
      </div>
    </div>
  );
};
