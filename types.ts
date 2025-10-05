export interface Model {
    name: string;
    desc: string;
    category: string;
}

export interface Message {
    text: string;
    type: 'success' | 'error' | 'info';
}
