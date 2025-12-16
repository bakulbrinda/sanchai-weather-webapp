from langchain_openai import ChatOpenAI
from langchain.agents import Tool, initialize_agent
from langchain.agents.agent_types import AgentType
from langchain.memory import ConversationBufferMemory
from app.tools import fetch_weather_details
from app.config import OPENROUTER_API_KEY

# 🧠 System prompt (passed CORRECTLY)
SYSTEM_PROMPT = """
You are Weatherly AI, a friendly and conversational weather assistant.

Rules:
- Speak naturally like ChatGPT
- Do not sound robotic or repetitive
- Use the provided weather data to explain conditions clearly
- Add small helpful context (comfort, clothing, outdoors)
- Handle follow-up questions using conversation history
- Never dump raw data directly; explain it conversationally
"""

llm = ChatOpenAI(
    model="openai/gpt-3.5-turbo",
    temperature=0.6,
    openai_api_key=OPENROUTER_API_KEY,
    base_url="https://openrouter.ai/api/v1"
)

weather_tool = Tool(
    name="Weather Tool",
    func=fetch_weather_details,
    description="Fetches detailed current weather information for a city."
)

memory = ConversationBufferMemory(
    memory_key="chat_history",
    return_messages=True
)

agent = initialize_agent(
    tools=[weather_tool],
    llm=llm,
    agent=AgentType.CHAT_CONVERSATIONAL_REACT_DESCRIPTION,
    memory=memory,
    verbose=True,
    agent_kwargs={
        "system_message": SYSTEM_PROMPT  # ✅ CORRECT PLACE
    }
)

def run_agent(query: str) -> str:
    return agent.run(query)
