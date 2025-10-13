let ioInstance = null;
export function setIO(instance) {
    ioInstance = instance;
}
export function getIO() {
    if (!ioInstance) {
        throw new Error('Socket.IO instance not initialized');
    }
    return ioInstance;
}
