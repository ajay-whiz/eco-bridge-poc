export const StorageService = {
    getStorage(key: string) {
        let data = localStorage.getItem(key)
        if (data) {
            return data
        }
        else {
            return null
        }
    },
    saveStorage(key: string, value: any) {
        localStorage.setItem(key, value)
    }
};