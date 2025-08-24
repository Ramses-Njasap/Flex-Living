export interface TokenData {
    username: string;
    exp: number;
}

export const generateToken = (username: string): string => {
    const tokenData: TokenData = {
        username,
        exp: Math.floor(Date.now() / 1000) + (3 * 24 * 60 * 60), // 3 days
    };
    return btoa(JSON.stringify(tokenData));
};

export const validateToken = (token: string): boolean => {
    try {
        const tokenData: TokenData = JSON.parse(atob(token));
        return tokenData.exp > Math.floor(Date.now() / 1000);
    } catch {
        return false;
    }
};

export const getTokenData = (token: string): TokenData | null => {
    try {
        const tokenData: TokenData = JSON.parse(atob(token));
        return validateToken(token) ? tokenData : null;
    } catch {
        return null;
    }
};
