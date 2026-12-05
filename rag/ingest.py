import os
from langchain_chroma import Chroma
from langchain_openai import OpenAIEmbeddings
from dotenv import load_dotenv
from text_splitter import chunks

load_dotenv()

embeddings = OpenAIEmbeddings(
    model="text-embedding-3-small",
    base_url="https://mychatbot2.services.ai.azure.com/openai/v1/",
    api_key=os.getenv("OPENAI_API_KEY"),
    check_embedding_ctx_length=False,
)

vector_store = Chroma(
    collection_name="hogwarts",
    embedding_function=embeddings,
    persist_directory="./chroma_db",
)

batch_size = 100
for i in range(0, len(chunks), batch_size):
    batch = chunks[i : i + batch_size]
    vector_store.add_documents(batch)
    print(f"Added {i + len(batch)}/{len(chunks)}")
