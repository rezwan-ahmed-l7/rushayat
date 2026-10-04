import type { Metadata } from "next";
import ChatPageContent from "@/components/chat/ChatPageContent";

export const metadata: Metadata = {
  title: "Chat with Rushayat",
  description:
    "Chat with Rushayat about availability, bargain and order confirmation before payment.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ChatPage() {
  return <ChatPageContent />;
}