export type Mode = "conversation" | "learning";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}
