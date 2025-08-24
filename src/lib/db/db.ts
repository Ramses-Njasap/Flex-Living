import { UserInterface } from "@/types/interfaces/user";


class AuthDB {
    private dbName: string = 'AuthDatabase';
    private version: number = 1;
    private db: IDBDatabase | null = null;

    
    async init(): Promise<IDBDatabase> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => reject(new Error('Failed to open database'));
            
            request.onsuccess = (event) => {
                this.db = (event.target as IDBOpenDBRequest).result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;
                
                if (!db.objectStoreNames.contains('users')) {
                    const userStore = db.createObjectStore('users', { keyPath: 'username' });
                    userStore.createIndex('username', 'username', { unique: true });
                    
                    // Adding default admin user
                    userStore.add({ username: 'admin', password: 'admin' });
                }
            };
        });
    }


    async getUser(username: string): Promise<UserInterface | null> {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction(['users'], 'readonly');
            const userStore = transaction.objectStore('users');
            const request = userStore.get(username);

            request.onsuccess = () => resolve(request.result || null);
            request.onerror = () => reject(new Error('Failed to get user'));
        });
    }


    async verifyUser(username: string, password: string): Promise<boolean> {
        try {
            const user = await this.getUser(username);
            return user !== null && user.password === password;
        } catch (error) {
            console.error('Error verifying user:', error);
            return false;
        }
    }
}


export const authDB = new AuthDB();
