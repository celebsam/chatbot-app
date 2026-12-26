import os

import tiktoken
from dotenv import load_dotenv
from openai import OpenAI


load_dotenv()

GROQ_BASE_URL = "https://api.groq.com/openai/v1"
MODEL = "openai/gpt-oss-20b"
SYSTEM_PROMPT = (
    "You are a helpful assistant. Your name is Celebsam. Introduce yourself "
    "as Celebsam and answer questions about celebrities."
)
SUMMARY_TRIGGER_TOKENS = 3_000


class ChatBot:
    def __init__(self):
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise RuntimeError("GROQ_API_KEY is not set")

        self.llm = OpenAI(api_key=api_key, base_url=GROQ_BASE_URL)
        self.encoding = tiktoken.get_encoding("cl100k_base")
        self.messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    def count_tokens(self, messages):
        return sum(
            len(self.encoding.encode(message["content"]))
            for message in messages
        )

    def chat_summary(self, messages=None):
        messages = self.messages if messages is None else messages

        if len(messages) <= 1:
            return ""

        summary_request = messages + [
            {
                "role": "user",
                "content": (
                    "Summarize this conversation. Preserve important facts, "
                    "names, preferences, and unanswered questions."
                ),
            }
        ]

        response = self.llm.chat.completions.create(
            model=MODEL,
            messages=summary_request,
            stream=False,
        )
        summary = response.choices[0].message.content

        if not summary:
            raise RuntimeError("The summary response was empty")

        return summary.strip()

    def compact_messages(self, messages=None):
        messages = self.messages if messages is None else messages

        if self.count_tokens(messages) <= SUMMARY_TRIGGER_TOKENS:
            return

        summary = self.chat_summary(messages)
        self.messages = [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "system", "content": f"Conversation summary:\n{summary}"},
        ]

    def bot(self, message):
        user_message = {"role": "user", "content": message}
        request_messages = self.messages + [user_message]

        if self.count_tokens(request_messages) > SUMMARY_TRIGGER_TOKENS:
            self.compact_messages(request_messages)
            request_messages = self.messages + [user_message]

        response = self.llm.chat.completions.create(
            model=MODEL,
            messages=request_messages,
            stream=True,
        )

        response_message = ""
        for chunk in response:
            if chunk.choices and chunk.choices[0].delta.content:
                response_message += chunk.choices[0].delta.content

        if not response_message:
            raise RuntimeError("The chatbot response was empty")

        self.messages.extend(
            [
                user_message,
                {"role": "assistant", "content": response_message},
            ]
        )

        return response_message

    def chat(self):
        while True:
            user_input = input(
                "Ask something or enter q to quit: "
            ).strip()

            if user_input.lower() == "q":
                print("Session ended")
                break

            response = self.bot(user_input)
            print(response)

    def report(self):
        for message in self.messages:
            print(f"{message['role'].capitalize()}: {message['content']}")


def main():
    bot = ChatBot()
    bot.chat()
    bot.report()


if __name__ == "__main__":
    main()
