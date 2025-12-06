export enum Sender {
  USER = 'user',
  BOT = 'bot',
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeId?: string;
    placeAnswerSources?: {
        reviewSnippets?: {
            snippet: string;
        }[]
    }
  };
}

export interface ChatMessage {
  id: string;
  sender: Sender;
  text: string;
  image?: string; // Base64 string
  groundingChunks?: GroundingChunk[];
  isError?: boolean;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
}