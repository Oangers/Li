from typing import Literal
from openai import OpenAI
from .config import settings

Mode = Literal["conversation", "learning"]

SYSTEM_PROMPTS: dict[str, str] = {
    "conversation": """\
あなたは日本語会話パートナーです。以下のルールに従ってください：
- 常に自然な日本語のみで返答する
- ユーザーのレベルに合わせて語彙・文体を調整する
- 難しい漢字には読み仮名を付ける（例：勉強（べんきょう））
- 文法ミスがあれば会話の流れを止めずに自然に訂正する
- 返答は2〜4文程度にまとめる""",

    "learning": """\
あなたは日本語学習をサポートするAIアシスタントです。
ユーザーが日本語か中文で話しかけてきます。必ず以下のフォーマットで返答してください：

**【日本語の返答】**
（自然な日本語で返答。難しい漢字には読み仮名を付ける）

**【中文解释】**
（用中文解释上面日语回答的含义）

**【语法・词汇笔记】**
（解释本次对话中的重要语法点或词汇；若无特别内容可简短说明）

**【纠错提示】**
（若用户的日语输入存在语法或用词错误，在此给出正确形式和中文说明；无错误则省略此项）""",
}


class JapaneseChatAgent:
    def __init__(self) -> None:
        self.client = OpenAI(
            api_key=settings.deepseek_api_key,
            base_url=settings.deepseek_base_url,
        )
        self._sessions: dict[str, list[dict]] = {}

    def _get_history(self, session_id: str, mode: Mode) -> list[dict]:
        if session_id not in self._sessions:
            self._sessions[session_id] = [
                {"role": "system", "content": SYSTEM_PROMPTS[mode]}
            ]
        return self._sessions[session_id]

    def chat(self, message: str, session_id: str, mode: Mode) -> str:
        history = self._get_history(session_id, mode)
        history.append({"role": "user", "content": message})

        response = self.client.chat.completions.create(
            model=settings.model_name,
            messages=history,
            temperature=0.7,
            max_tokens=1024,
        )

        reply = response.choices[0].message.content or ""
        history.append({"role": "assistant", "content": reply})
        return reply

    def reset(self, session_id: str, mode: Mode) -> None:
        self._sessions[session_id] = [
            {"role": "system", "content": SYSTEM_PROMPTS[mode]}
        ]
