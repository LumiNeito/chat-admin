import React, { useState } from 'react';
import classNames from 'classnames';
import Image from 'next/image';
import styles from './DialogItem.module.css';
import { MessageFileResponse } from '@/store/api/chat-api';
import { ImageWithFallback } from './hooks/ImageFallback';

interface DialogItemProps {
  text?: string | null;
  files?: MessageFileResponse[];
  type: 'right' | 'left';
}

const formatFileSize = (bytes?: number): string => {
  if (!bytes) return 'Unknown size';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileIcon = (filename: string): string => {
  if (/\.pdf$/i.test(filename)) return '📜';
  if (/\.(doc|docx)$/i.test(filename)) return '📝';
  return '📄';
};

export const DialogItem = React.memo(({ text, files, type }: DialogItemProps) => {
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  return (
    <>
      <div
        className={classNames(styles.message, type === 'left' ? styles.left : styles.right)}
        role="listitem"
        aria-label={type === 'left' ? 'Received message' : 'Sent message'}
      >
        {text && <div className={styles.textContent}>{text}</div>}

        {files && files.length > 0 && (
          <div className={styles.filesContainer}>
            {files.map(file => {
              const isImage = /\.(jpeg|jpg|png|gif|webp|avif)$/i.test(file.filename);

              return (
                <div key={file.id} className={styles.fileWrapper}>
                  {isImage ? (
                    <ImageWithFallback
                      src={file.file_url}
                      alt={`Attached image: ${file.filename}`}
                      onClick={() => setPreviewImage(file.file_url)}
                    />
                  ) : file.file_url ? (
                    <a href={file.file_url} download className={styles.fileLink}>
                      {getFileIcon(file.filename)} {file.filename} ({formatFileSize(file.file_size ?? undefined)})
                    </a>
                  ) : (
                    <span className={styles.fileError}>File unavailable</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {previewImage && (
        <div className={styles.modalOverlay} onClick={() => setPreviewImage(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Image
              src={previewImage}
              alt="Preview"
              width={800}
              height={600}
              className={styles.modalImage}
              objectFit="contain"
            />
            <button className={styles.closeButton} onClick={() => setPreviewImage(null)}>
              ✖
            </button>
          </div>
        </div>
      )}
    </>
  );
});

DialogItem.displayName = 'DialogItem';