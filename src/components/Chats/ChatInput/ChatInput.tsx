import React, { useRef, useState, useEffect, useCallback } from "react";
import styles from "./ChatInput.module.css";
import { ClipSvg } from "@/shared/icons/ClipSvg";
import { ArrowRightSvg } from "@/shared/icons/ArrowRightSvg";
import { useAppSelector } from "@/store/store";
import {
  useUploadFileUploadPostMutation,
  useSendMessageSendMessagePostMutation,
} from "@/store/api/chat-api";
import socketInstance from "@/services/socketService";

export const ChatInput = () => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const initialHeightRef = useRef<number | null>(null);
  const chatId = useAppSelector((state) => state.chatSetter.selectedChatId) || 1;
  const [messageText, setMessageText] = useState("");
  const [sendingMessage, setSendingMessage] = useState<boolean>(false);
  const [uploadedFiles, setUploadedFiles] = useState<
    { id: number; filename: string; file_url: string }[]
  >([]);

  const [uploadFile] = useUploadFileUploadPostMutation();
  const [sendMessage] = useSendMessageSendMessagePostMutation();

  useEffect(() => {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken || !chatId) return;

    socketInstance.connect(accessToken);
    socketInstance.joinChat(chatId);

    const handleWsMessage = (message: any) => {
      console.log("WS message in ChatInput:", message);
    };

    socketInstance.subscribe(handleWsMessage);

    return () => {
      socketInstance.unsubscribe(handleWsMessage);
    };
  }, [chatId]);

  const handleSendMessage = async () => {
    if (sendingMessage) return;

    const trimmed = messageText.trim();
    if (!trimmed && uploadedFiles.length === 0) return;
    if (!chatId) return;

    try {
      setSendingMessage(true);

      await sendMessage({
        messageIn: {
          chat_id: chatId,
          content: trimmed || undefined,
          file_ids: uploadedFiles.length > 0 ? uploadedFiles.map((f) => f.id) : undefined,
        },
      }).unwrap();

      setMessageText("");
      setUploadedFiles([]);
      if (textareaRef.current) {
        textareaRef.current.style.height = `${initialHeightRef.current}px`;
        setIsExpanded(false);
      }
    } catch (err) {
      console.error("Ошибка при отправке:", err);
    } finally {
      setSendingMessage(false);
    }
  };

  const resizeTextarea = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    const newHeight = textarea.scrollHeight;
    textarea.style.height = `${newHeight}px`;

    if (initialHeightRef.current === null) {
      initialHeightRef.current = newHeight;
    }

    setIsExpanded(newHeight > (initialHeightRef.current || 0));
  }, []);

  const handleTextChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setMessageText(e.target.value);
      setTimeout(resizeTextarea, 0);
    },
    [resizeTextarea]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
      }
    },
    [handleSendMessage]
  );

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      initialHeightRef.current = textarea.scrollHeight;
      textarea.style.height = `${initialHeightRef.current}px`;
    }
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await uploadFile({ bodyUploadFileUploadPost: formData }).unwrap();

        setUploadedFiles((prev) => [
          ...prev,
          {
            id: response.file_id,
            filename: file.name,
            file_url: response.file_url,
          },
        ]);
      } catch (error) {
        console.error("Ошибка при загрузке файлов:", error);
      }
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeFile = (id: number) => {
    setUploadedFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const isImage = (filename: string) => {
    return /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(filename);
  };

  return (
    <div className={styles.chatContainer}>
      {uploadedFiles.length > 0 && (
        <div className={styles.uploadedFilesContainer}>
          {uploadedFiles.map((file) => (
            <div key={file.id} className={styles.uploadedFileItem}>
              {isImage(file.filename) ? (
                <img
                  src={file.file_url}
                  alt={file.filename}
                  className={styles.uploadedFileImage}
                />
              ) : (
                <div className={styles.uploadedFilePlaceholder}>
                  <span className={styles.fileIcon}>📄</span>
                  <span className={styles.fileName} title={file.filename}>
                    {file.filename.length > 15
                      ? file.filename.slice(0, 12) + "..."
                      : file.filename}
                  </span>
                </div>
              )}
              <button
                onClick={() => removeFile(file.id)}
                className={styles.removeFileButton}
                aria-label="Удалить файл"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div
        className={`${styles.inputArea} ${isExpanded ? styles.inputAreaExpanded : ""
          }`}
      >
        <div className={styles.attachIcon} onClick={triggerFileInput}>
          <ClipSvg />
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,image/*"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </div>
        <div className={styles.messageBox}>
          <textarea
            ref={textareaRef}
            placeholder="Ваше сообщение"
            className={styles.textEntry}
            onInput={resizeTextarea}
            rows={1}
            value={messageText}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
          />
        </div>
        <div className={styles.sendIcon} onClick={handleSendMessage}>
          <ArrowRightSvg />
        </div>
      </div>
    </div>
  );
};
