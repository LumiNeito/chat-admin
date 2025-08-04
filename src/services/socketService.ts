class SocketService {
    private socket: WebSocket | null = null;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private messageHandlers: Set<(message: any) => void> = new Set();
    private token: string | null = null;
    private url: string;

    constructor(url: string) {
        this.url = url;
    }

    connect(token: string) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) return;

        this.token = token;
        const fullUrl = `${this.url}?token=${token}`;
        this.socket = new WebSocket(fullUrl);

        this.socket.onopen = () => {
            console.log("WebSocket открыт");
            this.reconnectAttempts = 0;
        };

        this.socket.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data);
                this.messageHandlers.forEach(handler => handler(message));
            } catch (err) {
                console.error("Ошибка при обработке WS-сообщения:", err);
            }
        };

        this.socket.onclose = (event) => {
            console.warn(`WebSocket закрыт: ${event.code} ${event.reason}`);
            this.handleReconnect();
        };

        this.socket.onerror = (error) => {
            console.error("WebSocket ошибка:", error);
            this.socket?.close();
        };
    }

    private handleReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts && this.token) {
            setTimeout(() => {
                this.reconnectAttempts++;
                this.connect(this.token!);
            }, 3000);
        }
    }

    sendMessage(message: any) {
        if (this.socket?.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify(message));
        } else {
            console.warn("Сообщение не отправлено: соединение не установлено");
        }
    }

    disconnect() {
        this.socket?.close();
        this.socket = null;
        this.messageHandlers.clear();
    }

    joinAllChats() {
        this.sendMessage({ type: "join_all_chats" });
    }

    joinChat(chatId: number) {
        this.sendMessage({ type: "join_chat", chat_id: chatId });
    }

    subscribe(handler: (message: any) => void) {
        this.messageHandlers.add(handler);
    }

    unsubscribe(handler: (message: any) => void) {
        this.messageHandlers.delete(handler);
    }
}

const socketInstance = new SocketService("wss://rm-hotline.ru/ws/chat");

export default socketInstance;
