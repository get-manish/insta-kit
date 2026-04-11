export type ThreadUser = { 
  pk: string; 
  username: string; 
  full_name: string; 
  profile_pic_url: string; 
};

export type Thread = { 
  thread_id: string; 
  is_pin: boolean; 
  thread_title: string; 
  users: ThreadUser[]; 
};

export type ExtractedMedia = { 
  type: 'media' | 'reel' | 'url'; 
  content_type: 'photo' | 'video' | 'audio' | 'url'; 
  url: string; 
  preview?: string; 
  text?: string; 
  id: string; 
  sender_pk: string; 
  is_video?: boolean; 
  is_sent: boolean; 
  timestamp: number; 
};
